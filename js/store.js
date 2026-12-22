// État partagé de l'application + calculs communs.
import { loadAll } from './api.js';
import { locale, getLang } from './i18n.js';

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const store = {
  session: null,
  me: null,            // fiche du parent connecté
  parents: [], invites: [], children: [], reasons: [], entries: [],
  reasonId: null,      // raison sélectionnée sur l'accueil
  rerender: () => {},
  // sélections d'enfants mémorisées sur l'appareil (null = jamais choisi)
  selection: { home: read('vk_sel_home', []), stats: read('vk_sel_stats', null) },
};

export function selectedIds(which) {
  const valid = new Set(store.children.map((c) => c.id));
  const raw = store.selection[which];
  if (raw === null) return store.children.map((c) => c.id); // stats : tous par défaut
  return raw.filter((id) => valid.has(id));
}
export function toggleChild(which, id) {
  const cur = new Set(selectedIds(which));
  cur.has(id) ? cur.delete(id) : cur.add(id);
  store.selection[which] = [...cur];
  write('vk_sel_' + which, store.selection[which]);
}
export function selectAll(which) {
  const all = store.children.map((c) => c.id);
  const cur = selectedIds(which);
  store.selection[which] = cur.length === all.length ? [] : all;
  write('vk_sel_' + which, store.selection[which]);
}

export async function refresh() {
  Object.assign(store, await loadAll());
  store.rerender();
}

// ---------- Calculs ----------
export const reasonsOfKind = (kind) => store.reasons.filter((r) => r.kind === kind);

// Raisons triées de la plus utilisée à la moins utilisée.
export function sortedByUsage(kind) {
  const count = new Map();
  for (const e of store.entries) if (e.reason_id) count.set(e.reason_id, (count.get(e.reason_id) || 0) + 1);
  return reasonsOfKind(kind).sort((a, b) =>
    (count.get(b.id) || 0) - (count.get(a.id) || 0) || labelOf(a).localeCompare(labelOf(b), locale()));
}

// ---------- Libellés des raisons : un enregistrement, une traduction par langue ----------
export const labelOf = (r) => (r ? r['label_' + getLang()] || r.label_fr || r.label_en || '' : '');
export const canonicalLabel = (r) => r.label_fr || r.label_en; // copie stockée dans l'historique (indépendante de la langue)
// Libellé d'un événement : traduit si la raison existe encore, sinon la copie conservée.
export function entryLabel(e) {
  const r = e.reason_id && store.reasons.find((x) => x.id === e.reason_id);
  return r ? labelOf(r) : e.reason_label;
}

const pad2 = (n) => String(n).padStart(2, '0');
export function bucketKey(date, period) {
  const y = date.getFullYear(), m = pad2(date.getMonth() + 1), d = pad2(date.getDate());
  return period === 'day' ? `${y}-${m}-${d}` : period === 'month' ? `${y}-${m}` : String(y);
}

export function entriesFor(ids) {
  const set = new Set(ids);
  return store.entries.filter((e) => set.has(e.child_id));
}

export function monthNet(childId, now = new Date()) {
  const key = bucketKey(now, 'month');
  let sum = 0;
  for (const e of store.entries) if (e.child_id === childId && bucketKey(new Date(e.created_at), 'month') === key) sum += e.amount;
  return Math.round(sum * 100) / 100;
}

export function buckets(entries, period, now = new Date()) {
  const n = period === 'day' ? 30 : period === 'month' ? 12 : 5;
  const list = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = period === 'day' ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
      : period === 'month' ? new Date(now.getFullYear(), now.getMonth() - i, 1)
        : new Date(now.getFullYear() - i, 0, 1);
    const label = period === 'day' ? d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
      : period === 'month' ? d.toLocaleDateString(locale(), { month: 'short', year: '2-digit' })
        : String(d.getFullYear());
    list.push({ key: bucketKey(d, period), label, neg: 0, pos: 0, net: 0, count: 0 });
  }
  const idx = new Map(list.map((b) => [b.key, b]));
  for (const e of entries) {
    const b = idx.get(bucketKey(new Date(e.created_at), period));
    if (!b) continue;
    if (e.amount < 0) b.neg += e.amount; else b.pos += e.amount;
    b.net += e.amount; b.count++;
  }
  for (const b of list) { b.neg = r2(b.neg); b.pos = r2(b.pos); b.net = r2(b.net); }
  return list;
}
export const r2 = (x) => Math.round(x * 100) / 100;

export const parentName = (id) => store.parents.find((p) => p.user_id === id)?.name || '—';
