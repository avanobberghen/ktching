// Page principale : choisir l'enfant, la raison, puis −1€ / +1€.
import { t, quip } from '../i18n.js';
import { burst } from '../fx.js';
import { play, unlockAudio } from '../sound.js';
import { h, clear, money, moneySigned, amountShort, timeAgo, toast, confirmSheet, avatarEl } from '../ui.js';
import { store, selectedIds, toggleChild, selectAll, sortedByUsage, monthNet, refresh, parentName, labelOf, canonicalLabel, entryLabel } from '../store.js';
import { addEntries, deleteEntries } from '../api.js';
import { reasonForm } from './forms.js';

export function childPicker(which) {
  const kids = store.children;
  const sel = new Set(selectedIds(which));
  const cards = kids.map((c) => {
    const net = monthNet(c.id);
    const left = c.pocket_money + net;
    return h('button', {
      class: 'child' + (sel.has(c.id) ? ' on' : ''), type: 'button', 'aria-pressed': sel.has(c.id),
      style: { '--c': c.color },
      onclick: () => { toggleChild(which, c.id); store.rerender(); },
    },
      avatarEl(c.avatar, { size: 'lg', color: c.color }),
      h('strong', {}, c.name),
      h('small', { class: net < 0 ? 'neg' : net > 0 ? 'pos' : 'muted' },
        c.pocket_money > 0 ? t('home.left', { amt: money(left) }) : t('home.month', { amt: moneySigned(net) })));
  });
  const all = kids.length > 1
    ? h('button', { class: 'link', type: 'button', onclick: () => { selectAll(which); store.rerender(); } },
      sel.size === kids.length ? t('home.selNone') : t('home.selAll'))
    : null;
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h2', {}, kids.length > 1 ? t('home.who') : t('home.child')), all),
    kids.length ? h('div', { class: 'children' }, cards)
      : h('p', { class: 'muted' }, t('home.noChildren')));
}

function reasonChips(kind, title) {
  const list = sortedByUsage(kind);
  return h('section', { class: 'card' },
    h('h2', {}, title),
    h('div', { class: 'chips' },
      list.map((r) => h('button', {
        class: `chip ${kind}` + (store.reasonId === r.id ? ' on' : ''), type: 'button', 'aria-pressed': store.reasonId === r.id,
        onclick: () => { store.reasonId = store.reasonId === r.id ? null : r.id; store.rerender(); },
      }, r.emoji ? h('span', {}, r.emoji) : null, ' ', labelOf(r), h('small', {}, amountShort(r.amount)))),
      h('button', { class: 'chip add', type: 'button', 'aria-label': t(kind === 'abuse' ? 'home.addAbuse' : 'home.addReward'),
        onclick: () => reasonForm(null, kind) }, '+')));
}

async function apply(sign) {
  const ids = selectedIds('home');
  if (!ids.length) return toast(t('home.pickChild'));
  const reason = store.reasons.find((r) => r.id === store.reasonId);
  if (sign < 0 && !reason) return toast(t('home.pickReason'));
  const amount = reason ? reason.amount : 1;
  unlockAudio(); // l'audio doit être débloqué pendant le tap
  const rows = ids.map((child_id) => ({
    child_id, reason_id: reason ? reason.id : null, reason_label: reason ? canonicalLabel(reason) : 'Bonus', amount: sign * amount,
  }));
  try {
    const newIds = await addEntries(rows);
    navigator.vibrate && navigator.vibrate(sign < 0 ? [60, 40, 60] : 40);
    burst(sign < 0 ? 'minus' : 'plus');
    play(sign < 0 ? 'ktching' : 'chime');
    store.reasonId = null;
    const names = ids.map((id) => store.children.find((c) => c.id === id)?.name).join(' + ');
    toast(t('home.toast', { amt: `${sign < 0 ? '−' : '+'}${amountShort(amount)}`, names, quip: quip(sign < 0 ? 'minus' : 'plus') }), {
      actionLabel: t('common.cancel'),
      onAction: async () => { await deleteEntries(newIds); await refresh(); },
    });
    await refresh();
  } catch (e) { toast(t('common.error', { msg: e.message })); }
}

function history() {
  const rows = store.entries.slice(0, 8);
  return h('section', { class: 'card' },
    h('h2', {}, t('home.history')),
    rows.length ? h('ul', { class: 'list' }, rows.map((e) => {
      const c = store.children.find((k) => k.id === e.child_id);
      return h('li', {},
        avatarEl(c?.avatar, { size: 'sm', color: c?.color }),
        h('div', { class: 'grow' }, h('strong', {}, entryLabel(e)),
          h('small', { class: 'muted' }, `${c?.name || '—'} · ${parentName(e.created_by)} · ${timeAgo(e.created_at)}`)),
        h('b', { class: e.amount < 0 ? 'neg' : 'pos' }, moneySigned(e.amount)),
        h('button', { class: 'icon-btn', 'aria-label': t('home.delAria'), onclick: async () => {
          if (await confirmSheet(t('home.delAsk', { label: entryLabel(e), amt: moneySigned(e.amount) }), { confirmLabel: t('common.delete'), danger: true })) {
            try { await deleteEntries([e.id]); await refresh(); } catch (err) { toast(t('common.error', { msg: err.message })); }
          }
        } }, '🗑️'));
    })) : h('p', { class: 'muted' }, t('home.empty')));
}

export function renderHome(root) {
  clear(root);
  const reason = store.reasons.find((r) => r.id === store.reasonId);
  const amt = amountShort(reason ? reason.amount : 1);
  root.append(
    childPicker('home'),
    reasonChips('abuse', t('home.abuseQ')),
    reasonChips('reward', t('home.reward')),
    h('div', { class: 'actionbar' },
      h('button', { class: 'big minus', type: 'button', onclick: () => apply(-1) }, `−${amt}`),
      h('button', { class: 'big plus', type: 'button', onclick: () => apply(+1) }, `+${amt}`)),
    history());
}
