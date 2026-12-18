// URL et clé publique (publishable) du projet Supabase K-Fisc.
// Ne jamais mettre la clé service_role dans ce fichier.
export const SUPABASE_URL = 'https://jvzohhsjwqoiurbaewrn.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_40Z6_a585HyaOPNgMRemNQ_IEf0mBf0';
let client = null;
export async function getSupabase() {
  if (client) return client;
  if (!SUPABASE_URL.startsWith('https://')) throw new Error('Supabase pas encore configuré');
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}
