-- K-Fisc Conseil : script unique à exécuter dans Supabase > SQL Editor

-- K-Fisc Conseil — schéma Supabase sécurisé
-- À exécuter dans Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists (select 1 from public.site_admins where user_id = auth.uid()); $$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to authenticated;

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'Droit des affaires',
  excerpt text not null default '',
  content text not null,
  cover_image text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Accompagnement',
  description text not null,
  details text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Document',
  description text not null default '',
  file_url text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists articles_published_idx on public.articles(published_at desc) where status='published';
create index if not exists services_order_idx on public.services(display_order);
create index if not exists resources_created_idx on public.resources(created_at desc);
create index if not exists messages_created_idx on public.contact_messages(created_at desc);

alter table public.site_admins enable row level security;
alter table public.articles enable row level security;
alter table public.services enable row level security;
alter table public.resources enable row level security;
alter table public.contact_messages enable row level security;

-- Nettoyage des anciennes politiques de la version initiale et des politiques de cette version.
drop policy if exists "Authenticated users can insert articles" on public.articles;
drop policy if exists "Authenticated users can update articles" on public.articles;
drop policy if exists "Authenticated users can delete articles" on public.articles;
drop policy if exists "Public can read published articles" on public.articles;
drop policy if exists "Public reads published articles" on public.articles;
drop policy if exists "Admins insert articles" on public.articles;
drop policy if exists "Admins update articles" on public.articles;
drop policy if exists "Admins delete articles" on public.articles;
drop policy if exists "Admins can read admin list" on public.site_admins;
drop policy if exists "Public reads active services" on public.services;
drop policy if exists "Admins manage services" on public.services;
drop policy if exists "Public reads public resources" on public.resources;
drop policy if exists "Admins manage resources" on public.resources;
drop policy if exists "Anyone can send contact message" on public.contact_messages;
drop policy if exists "Admins read messages" on public.contact_messages;
drop policy if exists "Admins update messages" on public.contact_messages;
drop policy if exists "Admins delete messages" on public.contact_messages;

-- Les administrateurs sont ajoutés manuellement dans site_admins par le SQL Editor.
create policy "Admins can read admin list" on public.site_admins for select to authenticated using (user_id = auth.uid());

-- Articles : lecture publique des seuls articles publiés ; écriture réservée aux administrateurs autorisés.
create policy "Public reads published articles" on public.articles for select using (status='published' or public.is_site_admin());
create policy "Admins insert articles" on public.articles for insert to authenticated with check (public.is_site_admin());
create policy "Admins update articles" on public.articles for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Admins delete articles" on public.articles for delete to authenticated using (public.is_site_admin());

-- Services : seuls les services actifs sont publics.
create policy "Public reads active services" on public.services for select using (is_active or public.is_site_admin());
create policy "Admins manage services" on public.services for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

-- Ressources : seuls les documents publics sont visibles sans connexion.
create policy "Public reads public resources" on public.resources for select using (is_public or public.is_site_admin());
create policy "Admins manage resources" on public.resources for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

-- Contact : envoi public, consultation et gestion réservées à l'administrateur.
create policy "Anyone can send contact message" on public.contact_messages for insert with check (length(name) between 2 and 120 and length(email) between 5 and 254 and length(subject) between 2 and 180 and length(message) between 10 and 5000);
create policy "Admins read messages" on public.contact_messages for select to authenticated using (public.is_site_admin());
create policy "Admins update messages" on public.contact_messages for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Admins delete messages" on public.contact_messages for delete to authenticated using (public.is_site_admin());

-- Après création de ton compte dans Authentication > Users, ajoute son UUID :
-- insert into public.site_admins (user_id) values ('UUID-DE-TON-COMPTE');
-- Désactive les inscriptions publiques dans Authentication > Settings.


-- ===== Anti-spam et garde-fous =====
-- 1) Anti-spam : max 3 messages par adresse e-mail et par heure
create or replace function public.limit_contact_messages() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.contact_messages
      where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Trop de messages envoyés. Merci de réessayer plus tard.';
  end if;
  return new;
end $$;
drop trigger if exists trg_limit_contact on public.contact_messages;
create trigger trg_limit_contact before insert on public.contact_messages
  for each row execute function public.limit_contact_messages();


-- 3) Garde-fous supplémentaires côté base (n'affectent pas les lignes déjà présentes)
alter table public.articles drop constraint if exists articles_slug_format;
alter table public.articles add constraint articles_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$') not valid;
alter table public.resources drop constraint if exists resources_url_format;
alter table public.resources add constraint resources_url_format check (file_url ~* '^https?://') not valid;
alter table public.articles drop constraint if exists articles_cover_format;
alter table public.articles add constraint articles_cover_format check (cover_image is null or cover_image ~* '^https?://') not valid;

-- ===== Protections supplémentaires =====
-- À exécuter dans Supabase > SQL Editor, APRÈS schema.sql et migration_v3.sql

-- 1) Anti-spam global : 20 messages par heure au maximum, quelles que soient les adresses
create or replace function public.limit_contact_messages_global() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.contact_messages where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Trop de messages envoyés. Merci de réessayer plus tard.';
  end if;
  return new;
end $$;
drop trigger if exists trg_limit_contact_global on public.contact_messages;
create trigger trg_limit_contact_global before insert on public.contact_messages
  for each row execute function public.limit_contact_messages_global();

-- 2) Format minimal de l'adresse e-mail
alter table public.contact_messages drop constraint if exists contact_email_format;
alter table public.contact_messages add constraint contact_email_format
  check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$') not valid;

-- 3) Les visiteurs non connectés doivent pouvoir évaluer les politiques de lecture
grant execute on function public.is_site_admin() to anon;

-- Services de départ (modifiables depuis l'administration)
insert into public.services (title, category, description, details, display_order, is_active)
select * from (values
('Conseil fiscal','Principal','Analyse de votre situation fiscale, compréhension de vos obligations, choix des régimes et préparation aux contrôles.','Un conseil clair, dans le cadre de la loi, adapté à la taille et à l’activité de votre entreprise.',1,true),
('Propriété intellectuelle','Principal','Protection de vos marques, créations et savoir-faire, contrats de cession et de licence, et fiscalité des droits de propriété intellectuelle.','Nous vous aidons à protéger et à valoriser vos actifs immatériels.',2,true),
('Droit des affaires et contrats','Principal','Rédaction et analyse de contrats, structuration juridique de votre activité et conformité courante de l’entreprise.','Sans représentation en justice : nous vous orientons vers un avocat si votre dossier l’exige.',3,true),
('Conseil douanier','Principal','Droits de douane, classification des marchandises, régimes douaniers et conformité de vos opérations d’import-export.','Un appui pour comprendre et anticiper le coût douanier de vos opérations.',4,true),
('Création d’entreprise','Principal','Choix de la forme juridique, formalités de démarrage et premiers réflexes fiscaux pour lancer votre activité sur de bonnes bases.','',5,true),
('Gestion budgétaire','Principal','Budgets prévisionnels, suivi de trésorerie et tableaux de bord pour piloter votre activité.','Conseil uniquement : nous ne manions jamais les fonds de nos clients.',6,true),
('Communication et marketing','Complémentaire','Stratégie de communication, identité de marque, marketing et gestion de vos réseaux sociaux.','Réalisé avec nos partenaires spécialisés.',7,true),
('Création de sites web','Complémentaire','Sites vitrines et boutiques en ligne, conçus avec des développeurs partenaires.','Réalisé avec nos partenaires spécialisés.',8,true),
('Développement d’applications','Complémentaire','Applications web et mobiles sur mesure pour vos besoins métiers.','Réalisé avec nos partenaires spécialisés.',9,true),
('Cybersécurité','Complémentaire','Audit de vos usages numériques, bonnes pratiques et protection de vos données.','Réalisé avec nos partenaires spécialisés.',10,true),
('Comptabilité et certification','Complémentaire','Tenue de comptabilité, états financiers et certification.','Assurés par des experts-comptables partenaires.',11,true),
('Dédouanement','Complémentaire','Mise en relation avec des transitaires et commissionnaires en douane agréés pour vos opérations.','Nous ne réalisons pas nous-mêmes les formalités de dédouanement.',12,true)
) as v(title,category,description,details,display_order,is_active)
where not exists (select 1 from public.services);
