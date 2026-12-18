// ===== Configuration du site : modifier ICI pour ajouter une rubrique =====
const SITE = {
  name: 'K-Fisc',
  tagline: 'Conseil fiscal, juridique et accompagnement des entreprises',
  fullName: 'K-Fisc Conseil',
  nav: [
    ['index.html', 'Accueil'], ['services.html', 'Services'], ['approche.html', 'Notre approche'],
    ['publications.html', 'Publications'], ['ressources.html', 'Ressources']
  ],
  cta: ['contact.html', 'Contact'],
  footer: [['services.html', 'Services'], ['publications.html', 'Publications'], ['ressources.html', 'Ressources'], ['contact.html', 'Contact'], ['mentions-legales.html', 'Mentions légales']]
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let page = location.pathname.split('/').pop() || 'index.html';
if (!page.includes('.')) page += '.html';
if (page === 'article.html') page = 'publications.html';
const link = ([href, label], cls = '') => `<a href="${href}" class="${cls}"${href === page ? ' aria-current="page"' : ''}>${label}</a>`;

const h = document.getElementById('site-header');
if (h) {
  h.outerHTML = `<a class="skip-link" href="#contenu">Aller au contenu</a>
  <header class="site-header"><div class="container nav-wrap">
    <a class="brand" href="index.html">${SITE.name}<span> Conseil</span></a>
    <button class="menu-toggle" aria-label="Ouvrir le menu" aria-expanded="false">☰</button>
    <nav class="main-nav" aria-label="Navigation principale">${SITE.nav.map(n => link(n)).join('')}${link(SITE.cta, 'nav-contact')}</nav>
  </div></header>`;
}
const f = document.getElementById('site-footer');
if (f) {
  f.outerHTML = `<footer class="site-footer"><div class="container footer-inner">
    <div><a class="brand brand-light" href="index.html">${SITE.name}<span> Conseil</span></a><p>${SITE.tagline}</p></div>
    <div class="footer-links">${SITE.footer.map(n => link(n)).join('')}</div>
    <small>© ${new Date().getFullYear()} ${SITE.fullName}. Tous droits réservés.</small></div></footer>`;
}
const toggle = document.querySelector('.menu-toggle'), nav = document.querySelector('.main-nav');
if (toggle && nav) {
  const close = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = '☰'; };
  toggle.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(o)); toggle.textContent = o ? '✕' : '☰';
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
// Derniers articles sur l'accueil (la section disparaît s'il n'y en a pas)
const home = document.getElementById('home-articles');
if (home) {
  try {
    const { getSupabase } = await import('./supabase.js');
    const db = await getSupabase();
    const { data, error } = await db.from('articles').select('title,slug,excerpt,category,published_at').eq('status', 'published').order('published_at', { ascending: false }).limit(3);
    if (error) throw error;
    if (!data?.length) throw new Error('vide');
    home.className = 'container card-grid';
    home.innerHTML = data.map(a => `<article class="feature-card"><span class="card-index">${esc(a.category || 'Publication')}</span><h3>${esc(a.title)}</h3><p>${esc(a.excerpt || '')}</p><a href="article.html?slug=${encodeURIComponent(a.slug)}">Lire l’article <span>→</span></a></article>`).join('');
  } catch { home.closest('section')?.remove(); }
}
