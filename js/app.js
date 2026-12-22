// Point d'entrée : connexion, verrou, routeur, en-tête avec avatar parent.
import { h, clear, append, sheet, toast, avatarEl } from './ui.js';
import { configured, sb, signIn, signUp, signOut, ensureParent, subscribe } from './api.js';
import { store, refresh } from './store.js';
import { hasPin, unlockFlow, setupFlow, offerBiometric, clearLock } from './lock.js';
import { renderHome } from './pages/home.js';
import { renderStats } from './pages/stats.js';
import { renderSettings } from './pages/settings.js';
import { profileForm } from './pages/forms.js';
import { t, LANGS, getLang, setLang } from './i18n.js';

const view = document.getElementById('view');
const tabs = document.getElementById('tabs');
const avatarBtn = document.getElementById('avatar');
let unsubscribe = null;
let ready = false;

// ---------- Verrou ----------
async function requireUnlock() {
  if (!hasPin()) {
    await setupFlow({ cancellable: false });
    await offerBiometric(store.me?.name || 'Parent');
    return;
  }
  const ok = await unlockFlow();
  if (ok === false) { toast(t('app.tooMany')); await logout({ resetLock: true }); }
}
async function lock() { if (ready) await requireUnlock(); }

async function logout({ resetLock = false } = {}) {
  if (unsubscribe) unsubscribe();
  try { await signOut(); } catch { /* hors ligne : on efface quand même localement */ }
  // Le code et l'empreinte sont un verrou de l'appareil : on les garde à la déconnexion,
  // sauf après trop d'essais ratés.
  if (resetLock) clearLock();
  location.hash = '';
  location.reload();
}
const appApi = { lock, logout, applyLang: () => applyLang() };

let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (ready && hiddenAt && Date.now() - hiddenAt > 60_000) lock();
});

// ---------- Écrans hors session ----------
function langSwitch() {
  return h('div', { class: 'row end' }, h('div', { class: 'segmented' }, LANGS.map(([code, label]) =>
    h('button', { type: 'button', class: getLang() === code ? 'on' : '', 'aria-pressed': getLang() === code,
      onclick: () => { setLang(code); applyLang(); } }, label))));
}

let redraw = () => {};
function showAuth(notice) {
  ready = false; tabs.hidden = true; avatarBtn.hidden = true;
  let mode = 'in';
  const draw = () => {
    clear(view);
    const err = h('p', { class: 'error', hidden: true });
    const name = h('input', { type: 'text', autocomplete: 'given-name', placeholder: t('app.firstNamePh'), maxLength: 30 });
    const email = h('input', { type: 'email', required: true, autocomplete: 'email', placeholder: 'email@exemple.fr' });
    const pass = h('input', { type: 'password', required: true, minLength: 6, autocomplete: mode === 'in' ? 'current-password' : 'new-password', placeholder: t('app.password') });
    const btn = h('button', { class: 'btn primary block', type: 'submit' }, mode === 'in' ? t('app.login') : t('app.register'));
    const form = h('form', { class: 'card stack auth', onsubmit: async (e) => {
      e.preventDefault(); err.hidden = true; btn.disabled = true;
      try {
        if (mode === 'in') {
          const session = await signIn(email.value.trim(), pass.value);
          await start(session);
        } else {
          const res = await signUp(email.value.trim(), pass.value, name.value.trim());
          if (res.session) await start(res.session);
          else { mode = 'in'; showAuth(t('app.created')); }
        }
      } catch (ex) { err.textContent = ex.message; err.hidden = false; }
      finally { btn.disabled = false; }
    } },
      h('div', { class: 'segmented' },
        h('button', { type: 'button', class: mode === 'in' ? 'on' : '', onclick: () => { mode = 'in'; draw(); } }, t('app.tabIn')),
        h('button', { type: 'button', class: mode === 'up' ? 'on' : '', onclick: () => { mode = 'up'; draw(); } }, t('app.tabUp'))),
      mode === 'up' ? h('label', { class: 'field' }, h('span', {}, t('common.firstName')), name) : null,
      h('label', { class: 'field' }, h('span', {}, t('app.email')), email),
      h('label', { class: 'field' }, h('span', {}, t('app.password')), pass),
      err, btn,
      mode === 'up' ? h('small', { class: 'muted' }, t('app.firstAccount')) : null);
    append(view, [
      langSwitch(),
      h('div', { class: 'hero' }, h('div', { class: 'hero-emoji' }, '🤑'), h('p', { class: 'muted' }, t('app.tagline'))),
      notice ? h('p', { class: 'notice' }, notice) : null,
      !configured ? h('p', { class: 'error' }, t('app.notConfigured')) : null,
      form]);
  };
  redraw = draw;
  draw();
}

function showBlocked() {
  ready = false; tabs.hidden = true; avatarBtn.hidden = true;
  clear(view).append(h('section', { class: 'card stack' },
    h('h2', {}, t('app.blockedTitle')),
    h('p', {}, t('app.blockedText')),
    h('button', { class: 'btn primary', onclick: logout }, t('common.logout'))));
}

// ---------- Session ----------
async function start(session) {
  store.session = session;
  try {
    store.me = await ensureParent(session.user);
  } catch (e) {
    if (e.message === 'not_invited') return showBlocked();
    throw e;
  }
  await requireUnlock();
  await refresh();
  if (unsubscribe) unsubscribe();
  unsubscribe = subscribe(() => refresh().catch(() => {}));
  ready = true;
  tabs.hidden = false;
  route();
}

// ---------- En-tête : avatar parent ----------
function drawAvatar() {
  if (!store.me) { avatarBtn.hidden = true; return; }
  avatarBtn.hidden = false;
  clear(avatarBtn).append(avatarEl(store.me.avatar, { size: 'sm' }));
  avatarBtn.setAttribute('aria-label', t('app.profileOf', { name: store.me.name }));
}
avatarBtn.addEventListener('click', () => {
  const close = sheet(store.me.name, h('div', { class: 'stack' },
    h('div', { class: 'row' }, avatarEl(store.me.avatar, { size: 'lg' }), h('div', {}, h('strong', {}, store.me.name), h('br'), h('small', { class: 'muted' }, store.me.email))),
    h('button', { class: 'btn', onclick: () => { close(); profileForm(); } }, t('app.editProfile')),
    h('button', { class: 'btn', onclick: () => { close(); lock(); } }, t('app.lock')),
    h('button', { class: 'btn danger-ghost', onclick: logout }, t('common.logout'))));
});

// ---------- Navigation + langue ----------
const NAV = [['#/', '🏠', 'nav.home'], ['#/stats', '📊', 'nav.stats'], ['#/settings', '⚙️', 'nav.settings']];
function drawNav() {
  tabs.setAttribute('aria-label', t('nav.aria'));
  for (const [href, icon, key] of NAV) {
    const a = tabs.querySelector(`a[href="${href}"]`);
    clear(a).append(h('span', { 'aria-hidden': 'true' }, icon), t(key));
  }
}
function applyLang() {
  drawNav();
  if (ready) route(); else redraw();
}

// ---------- Routeur ----------
const routes = { '/': renderHome, '/stats': renderStats, '/settings': (el) => renderSettings(el, appApi) };
function currentPath() { const p = location.hash.replace(/^#/, ''); return routes[p] ? p : '/'; }
function route() {
  if (!ready) return;
  const path = currentPath();
  tabs.querySelectorAll('a').forEach((a) => {
    const on = a.getAttribute('href') === '#' + path;
    a.classList.toggle('on', on);
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  drawAvatar();
  const scroll = window.scrollY;
  routes[path](view);
  window.scrollTo(0, scroll);
}
store.rerender = route;
window.addEventListener('hashchange', () => { window.scrollTo(0, 0); route(); });

// ---------- Démarrage ----------
(async function boot() {
  drawNav();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!configured) return showAuth();
  const { data } = await sb.auth.getSession();
  if (data.session) {
    try { await start(data.session); } catch (e) { showAuth(t('app.connFail', { msg: e.message })); }
  } else showAuth();
})();
