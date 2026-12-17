# K-Fisc Conseil — guide de mise en ligne

Même méthode que ton premier site, avec un NOUVEAU projet Supabase, un NOUVEAU dépôt GitHub et un NOUVEAU site Netlify.

## 1. Supabase
1. supabase.com > New project (nom : `kfisc`). Garde le mot de passe de la base.
2. SQL Editor > New query : colle tout `database/setup.sql`, puis Run (confirme l'avertissement s'il apparaît).
3. Authentication > Users > Add user : crée ton compte administrateur (Auto Confirm User). Copie son UID.
4. SQL Editor : `insert into public.site_admins (user_id) values ('TON-UID');`
5. Authentication > Sign In / Providers : désactive les inscriptions publiques. Active aussi la double authentification (MFA) pour ton compte.
6. Project Settings > API (ou Data API) : copie l'URL du projet et la clé "publishable". Colle-les dans `assets/js/supabase.js` (en haut du fichier). Jamais la clé `service_role`.

## 2. GitHub
Crée un dépôt privé `kfisc-site`, puis envoie-y tout le contenu de ce dossier.

## 3. Netlify
Add new project > Import an existing project > GitHub > `kfisc-site`. Build command vide, Publish directory `.`
Puis Make public si le projet est privé. Renomme-le (ex. `kfisc`).

## 4. Relier Supabase à l'adresse du site
Supabase > Authentication > URL Configuration :
- Site URL : `https://TON-SITE.netlify.app`
- Redirect URLs : `https://TON-SITE.netlify.app/admin/reset-password.html`

## 5. Finitions
- Remplace `VOTRE-SITE.netlify.app` dans `robots.txt` et `sitemap.xml`.
- `mentions-legales.html` : complète les champs entre crochets ([Prénom NOM], RCCM/NIF…).
- Remplace `kingsokpoh@gmail.com` par une adresse professionnelle neutre quand tu l'auras (dans `contact.html`, `mentions-legales.html` et `assets/js/contact.js`).
- Anti-pause Supabase : GitHub > Settings > Secrets and variables > Actions > Variables : crée `SUPABASE_URL` et `SUPABASE_KEY` (clé publishable).
- Administration : `https://TON-SITE.netlify.app/admin/`. Services, articles, ressources et messages s'y gèrent. Pour les services, la catégorie `Principal` ou `Complémentaire` décide de la section où ils s'affichent.

## 6. Tests
Navigation privée : pages, menu mobile, services. Envoi d'un message de test (visible dans l'administration). Connexion admin et « Mot de passe oublié ».
