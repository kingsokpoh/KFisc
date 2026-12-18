
import { getSupabase } from './supabase.js';

const form = document.querySelector('#reset-form');
const status = document.querySelector('#status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const password = form.password.value;
  const confirmPassword = form.confirmPassword.value;

  if (password.length < 8) {
    status.textContent = 'Le mot de passe doit contenir au moins 8 caractères.';
    return;
  }

  if (password !== confirmPassword) {
    status.textContent = 'Les deux mots de passe ne correspondent pas.';
    return;
  }

  status.textContent = 'Enregistrement en cours…';

  try {
    const db = await getSupabase();

    const { data: { session } } = await db.auth.getSession();

    if (!session) {
      throw new Error('Le lien de réinitialisation est invalide ou a expiré. Demandez un nouveau lien.');
    }

    const { error } = await db.auth.updateUser({
      password: password
    });

    if (error) throw error;

    status.textContent = 'Mot de passe modifié avec succès. Redirection vers la connexion…';

    await db.auth.signOut();

    setTimeout(() => {
      window.location.href = 'index.html';
    }, 2000);

  } catch (error) {
    status.textContent = error.message;
  }
});
