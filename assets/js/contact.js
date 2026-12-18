import { getSupabase } from './supabase.js';
const form = document.querySelector('#contact-form'), status = document.querySelector('#contact-status');
form?.addEventListener('submit', async e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form).entries());
  if (f.website) { form.reset(); status.textContent = 'Votre message a bien été transmis.'; return; } // champ piège rempli par un robot
  const d = { name: f.name.trim(), email: f.email.trim(), subject: f.subject.trim(), message: f.message.trim() }; // on n'envoie que les champs attendus
  const btn = form.querySelector('button[type=submit]'); btn.disabled = true; status.textContent = 'Envoi en cours…';
  try {
    const db = await getSupabase();
    const { error } = await db.from('contact_messages').insert(d);
    if (error) throw error;
    form.reset(); status.textContent = 'Votre message a bien été transmis. Merci, je vous répondrai dans les meilleurs délais.';
  } catch (err) {
    status.textContent = /Trop de messages/.test(err.message) ? err.message : 'L’envoi a échoué. Vous pouvez écrire directement à kingsokpoh@gmail.com.';
  } finally { btn.disabled = false; }
});
