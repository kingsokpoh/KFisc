// https://jvzohhsjwqoiurbaewrn.supabase.co/rest/v1/ sb_publishable_40Z6_a585HyaOPNgMRemNQ_IEf0mBf0
// Ne jamais mettre la clé service_role dans ce fichier.
export const SUPABASE_URL = 'COLLER-ICI-L-URL-DU-PROJET';
export const SUPABASE_ANON_KEY = 'COLLER-ICI-LA-CLE-PUBLISHABLE';
let client = null;
export async function getSupabase() {
  if (client) return client;
  if (!SUPABASE_URL.startsWith('https://')) throw new Error('Supabase pas encore configuré');
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}
