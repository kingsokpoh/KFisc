import { getSupabase } from './supabase.js';
const list = document.querySelector('#articles-list'), search = document.querySelector('#search'), category = document.querySelector('#category');
let articles = [];
const esc = (v = '') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render() {
  const q = (search?.value || '').trim().toLowerCase(), cat = category?.value || '';
  const out = articles.filter(a => (!cat || a.category === cat) && (!q || `${a.title} ${a.excerpt || ''} ${a.category || ''}`.toLowerCase().includes(q)));
  list.innerHTML = out.length ? out.map(a => `<article class="feature-card"><span class="card-index">${esc(a.category || 'Publication')}</span><h3>${esc(a.title)}</h3><p>${esc(a.excerpt || '')}</p><p class="muted">${a.published_at ? new Date(a.published_at).toLocaleDateString('fr-FR') : ''}</p><a href="article.html?slug=${encodeURIComponent(a.slug)}">Lire l’article <span>→</span></a></article>`).join('')
    : `<p class="muted">${articles.length ? 'Aucun article ne correspond à cette recherche.' : 'Les premières analyses seront publiées prochainement.'}</p>`;
}
try {
  const db = await getSupabase();
  const { data, error } = await db.from('articles').select('title,slug,excerpt,category,published_at').eq('status', 'published').order('published_at', { ascending: false });
  if (error) throw error;
  articles = data || [];
  // les catégories viennent des articles : plus rien d'écrit en dur
  const known = new Set([...category.options].map(o => o.value));
  [...new Set(articles.map(a => a.category).filter(Boolean))].sort().filter(c => !known.has(c)).forEach(c => category.insertAdjacentHTML('beforeend', `<option>${esc(c)}</option>`));
  render();
} catch { list.innerHTML = '<p class="muted">Les publications sont momentanément indisponibles. Merci de réessayer plus tard.</p>'; }
search?.addEventListener('input', render); category?.addEventListener('change', render);
