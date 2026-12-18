import { getSupabase } from './supabase.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Mise en forme sûre : on échappe TOUT le HTML d'abord, puis on ajoute un Markdown minimal.
function inline(t) {
  return t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}
function render(src) {
  return esc(src).split(/\n{2,}/).map(b => {
    b = b.trim(); if (!b) return '';
    if (/^### /.test(b)) return `<h3>${inline(b.slice(4))}</h3>`;
    if (/^## /.test(b)) return `<h2>${inline(b.slice(3))}</h2>`;
    if (/^&gt; /.test(b)) return `<blockquote>${inline(b.slice(5))}</blockquote>`;
    if (/^- /m.test(b) && b.split('\n').every(l => /^- /.test(l))) return `<ul>${b.split('\n').map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`;
  }).join('');
}
const slug = new URLSearchParams(location.search).get('slug');
const $ = s => document.querySelector(s);
try {
  if (!slug) throw new Error('Aucun article n’a été précisé.');
  const db = await getSupabase();
  const { data, error } = await db.from('articles').select('title,category,excerpt,published_at,content,cover_image').eq('slug', slug).eq('status', 'published').maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('Cet article n’existe pas ou n’est plus disponible.');
  const minutes = Math.max(1, Math.round((data.content || '').split(/\s+/).length / 200));
  document.title = `${data.title} | K-Fisc Conseil`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', data.excerpt || data.title);
  $('#article-title').textContent = data.title;
  $('#article-category').textContent = data.category || 'Publication';
  $('#article-date').textContent = `${data.published_at ? new Date(data.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''} · ${minutes} min de lecture`;
  const cover = /^https?:\/\//i.test(data.cover_image || '') ? `<img class="article-cover" src="${esc(data.cover_image)}" alt="">` : '';
  $('#article-content').innerHTML = cover + `<div class="prose">${render(data.content)}</div><p class="article-note">Cet article propose une analyse générale à visée informative. Il ne constitue pas une consultation juridique ni fiscale.</p>`;
} catch (e) {
  $('#article-title').textContent = 'Article indisponible';
  $('#article-content').textContent = e.message;
}
