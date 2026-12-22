// Statistiques : totaux par jour / mois / année + répartition par catégorie.
import { h, clear, append, money, moneySigned } from '../ui.js';
import { t } from '../i18n.js';
import { store, selectedIds, entriesFor, buckets, bucketKey, r2, entryLabel } from '../store.js';
import { childPicker } from './home.js';

const view = { period: 'day', range: 'month' };

function chart(list) {
  const W = 340, H = 170, top = 10, bottom = 26, plotH = H - top - bottom;
  const maxPos = Math.max(0, ...list.map((b) => b.net));
  const maxNeg = Math.max(0, ...list.map((b) => -b.net));
  const total = maxPos + maxNeg || 1;
  const zeroY = top + plotH * (maxPos / total);
  const slot = W / list.length, bw = Math.max(3, slot * 0.62);
  const every = Math.ceil(list.length / 6);
  let svg = `<line class="axis" x1="0" x2="${W}" y1="${zeroY}" y2="${zeroY}"/>`;
  list.forEach((b, i) => {
    const x = i * slot + (slot - bw) / 2;
    const hgt = Math.abs(b.net) / total * plotH;
    if (b.net !== 0) {
      const y = b.net > 0 ? zeroY - hgt : zeroY;
      svg += `<rect class="${b.net > 0 ? 'bar-pos' : 'bar-neg'}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(hgt, 1.5).toFixed(1)}" rx="2"><title>${b.label} : ${moneySigned(b.net)}</title></rect>`;
    }
    if ((list.length - 1 - i) % every === 0) {
      svg += `<text class="tick" x="${(i * slot + slot / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${b.label}</text>`;
    }
  });
  const wrap = h('div', { class: 'chart' });
  wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('stats.chartAria')}">${svg}</svg>`;
  return wrap;
}

function tiles(entries) {
  const now = new Date();
  const sum = (period) => r2(entries.filter((e) => bucketKey(new Date(e.created_at), period) === bucketKey(now, period))
    .reduce((s, e) => s + e.amount, 0));
  const all = r2(entries.reduce((s, e) => s + e.amount, 0));
  const tile = (label, v) => h('div', { class: 'tile' }, h('small', { class: 'muted' }, label),
    h('b', { class: v < 0 ? 'neg' : v > 0 ? 'pos' : '' }, moneySigned(v)));
  return h('div', { class: 'tiles' }, tile(t('stats.today'), sum('day')), tile(t('stats.thisMonth'), sum('month')),
    tile(t('stats.thisYear'), sum('year')), tile(t('common.total'), all));
}

function categories(entries) {
  const now = new Date();
  const start = view.range === 'week' ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
    : view.range === 'month' ? new Date(now.getFullYear(), now.getMonth(), 1)
      : view.range === 'year' ? new Date(now.getFullYear(), 0, 1) : new Date(0);
  const map = new Map();
  for (const e of entries) {
    if (new Date(e.created_at) < start) continue;
    const key = e.reason_id || 'snap:' + e.reason_label.toLowerCase(); // une raison = un groupe, quelle que soit la langue
    const g = map.get(key) || { label: entryLabel(e), count: 0, sum: 0 };
    g.count++; g.sum += e.amount; map.set(key, g);
  }
  const groups = [...map.values()].map((g) => ({ ...g, sum: r2(g.sum) }));
  const max = Math.max(1, ...groups.map((g) => Math.abs(g.sum)));
  const part = (title, list) => list.length ? h('div', { class: 'stack sm' }, h('h3', {}, title),
    list.sort((a, b) => Math.abs(b.sum) - Math.abs(a.sum)).map((g) =>
      h('div', { class: 'cat' },
        h('div', { class: 'cat-top' }, h('span', {}, g.label, h('small', { class: 'muted' }, ` ×${g.count}`)),
          h('b', { class: g.sum < 0 ? 'neg' : 'pos' }, moneySigned(g.sum))),
        h('div', { class: 'meter' }, h('i', { class: g.sum < 0 ? 'neg-bg' : 'pos-bg', style: { width: `${Math.abs(g.sum) / max * 100}%` } }))))) : null;

  const sel = h('select', { 'aria-label': t('stats.periodAria'), onchange: (e) => { view.range = e.target.value; store.rerender(); } },
    [['week', t('stats.last7')], ['month', t('stats.thisMonth')], ['year', t('stats.thisYear')], ['all', t('stats.all')]]
      .map(([v, l]) => h('option', { value: v, selected: v === view.range }, l)));
  return h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('h2', {}, t('stats.byCat')), sel),
    groups.length ? [part(t('stats.abuses'), groups.filter((g) => g.sum < 0)), part(t('stats.bonuses'), groups.filter((g) => g.sum >= 0))]
      : h('p', { class: 'muted' }, t('stats.noData')));
}

export function renderStats(root) {
  clear(root);
  const ids = selectedIds('stats');
  const entries = entriesFor(ids);
  const list = buckets(entries, view.period);
  const rows = list.filter((b) => b.count > 0).reverse();

  const seg = h('div', { class: 'segmented', role: 'tablist' },
    [['day', t('stats.days')], ['month', t('stats.months')], ['year', t('stats.years')]].map(([v, l]) =>
      h('button', { type: 'button', role: 'tab', 'aria-selected': view.period === v, class: view.period === v ? 'on' : '',
        onclick: () => { view.period = v; store.rerender(); } }, l)));

  append(root, [
    childPicker('stats'),
    ids.length ? [
      tiles(entries),
      h('section', { class: 'card' },
        h('div', { class: 'card-head' }, h('h2', {}, t('stats.trend')), seg),
        chart(list),
        rows.length ? h('table', { class: 'table' },
          h('thead', {}, h('tr', {}, h('th', {}, t('common.period')), h('th', {}, t('stats.penalties')), h('th', {}, t('common.bonus')), h('th', {}, t('common.net')))),
          h('tbody', {}, rows.map((b) => h('tr', {},
            h('td', {}, b.label), h('td', { class: 'neg' }, b.neg ? money(b.neg) : '—'),
            h('td', { class: 'pos' }, b.pos ? money(b.pos) : '—'),
            h('td', {}, h('b', { class: b.net < 0 ? 'neg' : b.net > 0 ? 'pos' : '' }, moneySigned(b.net))))))) :
          h('p', { class: 'muted' }, t('stats.noEvents'))),
      categories(entries),
    ] : h('p', { class: 'muted center' }, t('stats.pickOne'))]);
}
