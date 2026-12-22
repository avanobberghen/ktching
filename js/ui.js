// Petits utilitaires d'interface (DOM sans innerHTML pour éviter toute injection).
import { t, locale, getLang } from './i18n.js';

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [p, val] of Object.entries(v)) (p.startsWith('--') ? el.style.setProperty(p, val) : (el.style[p] = val));
    }
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'for') el.setAttribute('for', v);
    else if (k in el && !k.startsWith('aria') && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

export function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function clear(el) { while (el.firstChild) el.firstChild.remove(); return el; }

// ---------- Formats ----------
const eurCache = {};
const eur = () => (eurCache[locale()] ||= new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR' }));
export const money = (n) => eur().format(Number(n) || 0).replace('-', '−');
export const moneySigned = (n) => (n > 0 ? '+' : '') + money(n);
export function amountShort(n) {
  n = Number(n) || 0;
  const s = Number.isInteger(n) ? String(n) : n.toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return getLang() === 'fr' ? s + '€' : '€' + s;
}
export function timeAgo(iso) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return t('time.now');
  if (diff < 3600) return t('time.minAgo', { n: Math.floor(diff / 60) });
  const sameDay = d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return t('time.today', { time });
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return t('time.yesterday', { time });
  return d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) + ' ' + time;
}

// ---------- Toast ----------
export function toast(message, { actionLabel, onAction, ms = 5000 } = {}) {
  const layer = document.getElementById('layer');
  layer.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = h('div', { class: 'toast', role: 'status' }, h('span', {}, message));
  if (actionLabel) {
    t.append(h('button', { onclick: () => { t.remove(); onAction && onAction(); } }, actionLabel));
  }
  layer.append(t);
  setTimeout(() => t.remove(), ms);
}

// ---------- Feuille modale (bottom sheet) ----------
export function sheet(title, body, { onClose } = {}) {
  const layer = document.getElementById('layer');
  const close = () => { backdrop.remove(); onClose && onClose(); };
  const backdrop = h('div', { class: 'backdrop', onclick: (e) => { if (e.target === backdrop) close(); } },
    h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'sheet-head' },
        h('h2', {}, title),
        h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕')),
      body));
  layer.append(backdrop);
  const first = backdrop.querySelector('input,select,button.primary');
  if (first && first.tagName === 'INPUT' && first.type !== 'checkbox') setTimeout(() => first.focus(), 50);
  return close;
}

export function confirmSheet(message, { confirmLabel = t('common.confirm'), danger = false } = {}) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (!done) { done = true; close(); resolve(v); } };
    const body = h('div', { class: 'stack' },
      h('p', {}, message),
      h('div', { class: 'row end' },
        h('button', { class: 'btn', onclick: () => finish(false) }, t('common.cancel')),
        h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), onclick: () => finish(true) }, confirmLabel)));
    const close = sheet(t('common.confirmation'), body, { onClose: () => { if (!done) { done = true; resolve(false); } } });
  });
}

// ---------- Formulaires ----------
const EMOJIS = ['🙂', '😎', '🦸', '🦊', '🐯', '🐼', '🦁', '🐸', '🐵', '🦄', '🐶', '🐱', '🚀', '⚽', '🎮', '🚴',
  '👧', '👦', '👩', '👨', '🧑', '⭐', '🌈', '🔥'];
const REASON_EMOJIS = ['🤬', '😡', '👊', '🙄', '🙉', '😤', '🗣️', '🚫', '🧹', '🌟', '👍', '📚', '🍽️', '🛏️', '🤝', '💪'];
const COLORS = ['#4f46e5', '#e11d48', '#16a34a', '#f59e0b', '#0891b2', '#9333ea', '#ea580c', '#475569'];

// fields: [{name,label,type:'text'|'number'|'email'|'emoji'|'color'|'select',value,options,required,step,min,hint,emojis}]
export function formSheet({ title, fields, submitLabel = t('common.save'), onSubmit, danger }) {
  const getters = {};
  const rows = fields.map((f) => {
    let control;
    if (f.type === 'emoji') {
      const input = h('input', { type: 'text', value: f.value ?? '', maxLength: 8, class: 'emoji-input', 'aria-label': f.label });
      const grid = h('div', { class: 'swatches' }, (f.emojis || (f.name === 'emoji' ? REASON_EMOJIS : EMOJIS)).map((e) =>
        h('button', { type: 'button', class: 'swatch emoji', onclick: () => { input.value = e; } }, e)));
      getters[f.name] = () => input.value.trim();
      control = h('div', { class: 'stack sm' }, input, grid);
    } else if (f.type === 'color') {
      let current = f.value || COLORS[0];
      const btns = COLORS.map((c) => h('button', {
        type: 'button', class: 'swatch' + (c === current ? ' on' : ''), style: { background: c }, 'aria-label': c,
        onclick: () => { current = c; btns.forEach((b) => b.classList.toggle('on', b === btn(c))); },
      }));
      const btn = (c) => btns[COLORS.indexOf(c)];
      getters[f.name] = () => current;
      control = h('div', { class: 'swatches' }, btns);
    } else if (f.type === 'select') {
      const sel = h('select', {}, f.options.map((o) => h('option', { value: o.value, selected: o.value === f.value }, o.label)));
      getters[f.name] = () => sel.value;
      control = sel;
    } else {
      const input = h('input', {
        type: f.type || 'text', value: f.value ?? '', required: !!f.required, step: f.step, min: f.min,
        inputMode: f.type === 'number' ? 'decimal' : undefined, autocomplete: 'off', maxLength: f.maxLength,
      });
      getters[f.name] = () => (f.type === 'number' ? Number(String(input.value).replace(',', '.')) : input.value.trim());
      control = input;
    }
    return h('label', { class: 'field' }, h('span', {}, f.label), control, f.hint ? h('small', { class: 'muted' }, f.hint) : null);
  });

  const errorBox = h('p', { class: 'error', hidden: true });
  const submitBtn = h('button', { class: 'btn primary', type: 'submit' }, submitLabel);
  const form = h('form', { class: 'stack' }, rows, errorBox,
    h('div', { class: 'row end' },
      danger ? h('button', { type: 'button', class: 'btn danger-ghost', onclick: async () => { await danger.onClick(close); } }, danger.label) : null,
      submitBtn));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const values = {};
    for (const f of fields) values[f.name] = getters[f.name]();
    submitBtn.disabled = true;
    errorBox.hidden = true;
    try {
      const res = await onSubmit(values);
      if (res !== false) close();
    } catch (err) {
      errorBox.textContent = err.message || String(err);
      errorBox.hidden = false;
    } finally { submitBtn.disabled = false; }
  });
  const close = sheet(title, form);
  return close;
}

// Avatar rond (emoji)
export function avatarEl(emoji, { size = 'md', color } = {}) {
  return h('span', { class: `avatar ${size}`, style: color ? { background: color + '22', borderColor: color } : {} }, emoji || '🙂');
}
