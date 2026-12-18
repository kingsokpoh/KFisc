import {getSupabase} from './supabase.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const card=s=>`<article class="feature-card"><span class="card-index">${esc(s.category)}</span><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p>${s.details?`<p class="muted">${esc(s.details)}</p>`:''}</article>`;
try{
  const db=await getSupabase();
  const {data,error}=await db.from('services').select('title,category,description,details').eq('is_active',true).order('display_order');
  if(error)throw error;
  const extra=(data||[]).filter(s=>/compl/i.test(s.category)), main=(data||[]).filter(s=>!/compl/i.test(s.category));
  if(main.length)document.querySelector('#services-main').innerHTML=main.map(card).join('');
  if(extra.length)document.querySelector('#services-extra').innerHTML=extra.map(card).join('');
}catch{/* le contenu statique de la page reste affiché */}
