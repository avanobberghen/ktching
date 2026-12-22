// Accès Supabase : authentification + données partagées entre les parents.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { t } from './i18n.js';

export const configured = !SUPABASE_URL.includes('VOTRE-PROJET') && !SUPABASE_ANON_KEY.includes('VOTRE_CLE');

export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'vk-auth', // évite les conflits avec d'autres apps hébergées sur le même domaine github.io
  },
});

const fail = (error) => { if (error) throw new Error(translate(error.message || String(error))); };
function translate(msg) {
  if (/Invalid login credentials/i.test(msg)) return t('err.badLogin');
  if (/Email not confirmed/i.test(msg)) return t('err.notConfirmed');
  if (/User already registered/i.test(msg)) return t('err.exists');
  if (/Password should be at least/i.test(msg)) return t('err.shortPwd');
  if (/duplicate key|vk_reasons_(fr|en)_uq/i.test(msg)) return t('forms.duplicate');
  if (/rate limit/i.test(msg)) return t('err.rate');
  return msg;
}

// ---------- Auth ----------
export async function signIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  fail(error);
  return data.session;
}
export async function signUp(email, password, name) {
  const { data, error } = await sb.auth.signUp({
    email, password,
    options: { data: { name }, emailRedirectTo: location.origin + location.pathname },
  });
  fail(error);
  return data; // data.session est null tant que l'email n'est pas confirmé
}
export async function signOut() { await sb.auth.signOut(); }

// Retourne la fiche parent, ou lance Error('not_invited').
export async function ensureParent(user) {
  const get = async () => {
    const { data, error } = await sb.from('vk_parents').select('*').eq('user_id', user.id).maybeSingle();
    fail(error);
    return data;
  };
  let me = await get();
  if (me) return me;
  const { error } = await sb.rpc('vk_join', { p_name: user.user_metadata?.name || null });
  if (error) {
    if (/not_invited/.test(error.message)) throw new Error('not_invited');
    fail(error);
  }
  me = await get();
  if (!me) throw new Error('not_invited');
  return me;
}

// ---------- Lecture ----------
async function fetchAll(table, orderCol, ascending = true) {
  const size = 1000; // limite par défaut de l'API : on pagine
  let from = 0; const rows = [];
  for (;;) {
    const { data, error } = await sb.from(table).select('*').order(orderCol, { ascending }).range(from, from + size - 1);
    fail(error);
    rows.push(...data);
    if (data.length < size) break;
    from += size;
  }
  return rows;
}
const num = (r, keys) => { for (const k of keys) if (k in r) r[k] = Number(r[k]); return r; };

export async function loadAll() {
  const [children, reasons, entries, parents, invites] = await Promise.all([
    fetchAll('vk_children', 'position'),
    fetchAll('vk_reasons', 'created_at'),
    fetchAll('vk_entries', 'created_at', false),
    fetchAll('vk_parents', 'created_at'),
    fetchAll('vk_invites', 'created_at'),
  ]);
  return {
    children: children.map((r) => num(r, ['pocket_money'])),
    reasons: reasons.map((r) => num(r, ['amount'])),
    entries: entries.map((r) => num(r, ['amount'])),
    parents, invites,
  };
}

// ---------- Écriture ----------
export async function addEntries(rows) {
  const { data, error } = await sb.from('vk_entries').insert(rows).select('id');
  fail(error);
  return data.map((r) => r.id);
}
export async function deleteEntries(ids) {
  const { error } = await sb.from('vk_entries').delete().in('id', ids);
  fail(error);
}
export async function saveChild(child) {
  const { id, ...fields } = child;
  const q = id ? sb.from('vk_children').update(fields).eq('id', id) : sb.from('vk_children').insert(fields);
  const { error } = await q; fail(error);
}
export async function deleteChild(id) { const { error } = await sb.from('vk_children').delete().eq('id', id); fail(error); }
export async function saveReason(reason) {
  const { id, ...fields } = reason;
  const q = id ? sb.from('vk_reasons').update(fields).eq('id', id) : sb.from('vk_reasons').insert(fields);
  const { error } = await q; fail(error);
}
export async function deleteReason(id) { const { error } = await sb.from('vk_reasons').delete().eq('id', id); fail(error); }
export async function updateMyProfile(userId, fields) {
  const { error } = await sb.from('vk_parents').update(fields).eq('user_id', userId); fail(error);
}
export async function removeParent(userId) { const { error } = await sb.from('vk_parents').delete().eq('user_id', userId); fail(error); }
export async function invite(email) {
  const { error } = await sb.from('vk_invites').upsert({ email: email.toLowerCase() }); fail(error);
}
export async function removeInvite(email) { const { error } = await sb.from('vk_invites').delete().eq('email', email); fail(error); }

// ---------- Temps réel : l'autre parent voit les changements immédiatement ----------
export function subscribe(onChange) {
  let timer;
  const bump = () => { clearTimeout(timer); timer = setTimeout(onChange, 250); };
  const ch = sb.channel('vk-changes');
  for (const table of ['vk_entries', 'vk_children', 'vk_reasons', 'vk_parents', 'vk_invites']) {
    ch.on('postgres_changes', { event: '*', schema: 'public', table }, bump);
  }
  ch.subscribe();
  return () => sb.removeChannel(ch);
}
