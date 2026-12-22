// Verrou local : code PIN (4 chiffres) + empreinte digitale / Face ID via WebAuthn.
// C'est une barrière de confort sur CET appareil ; la vraie sécurité des données
// repose sur la connexion Supabase + les règles RLS.
import { h, clear, sheet } from './ui.js';
import { t } from './i18n.js';

const K = { pin: 'vk_pin', salt: 'vk_salt', cred: 'vk_cred', tries: 'vk_tries' };
export const PIN_LENGTH = 4;
export const MAX_TRIES = 5;

const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function hashPin(pin, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
  return b64(bits);
}

export const hasPin = () => !!localStorage.getItem(K.pin);
export async function setPin(pin) {
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  localStorage.setItem(K.salt, salt);
  localStorage.setItem(K.pin, await hashPin(pin, salt));
  localStorage.setItem(K.tries, '0');
}
export async function checkPin(pin) {
  const salt = localStorage.getItem(K.salt), stored = localStorage.getItem(K.pin);
  if (!salt || !stored) return false;
  return (await hashPin(pin, salt)) === stored;
}
export function clearLock() { Object.values(K).forEach((k) => localStorage.removeItem(k)); }

// ---------- Biométrie (WebAuthn, authentificateur de l'appareil) ----------
export const biometricEnabled = () => !!localStorage.getItem(K.cred);
export async function biometricSupported() {
  try {
    return !!(window.PublicKeyCredential && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()));
  } catch { return false; }
}
export async function enableBiometric(userName) {
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: "Vano K'tching!" },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: userName, displayName: userName },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000,
    },
  });
  localStorage.setItem(K.cred, b64(cred.rawId));
}
export function disableBiometric() { localStorage.removeItem(K.cred); }
export async function biometricUnlock() {
  const id = localStorage.getItem(K.cred);
  if (!id) return false;
  try {
    const res = await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ type: 'public-key', id: unb64(id), transports: ['internal'] }],
        userVerification: 'required',
        timeout: 60000,
      },
    });
    return !!res;
  } catch { return false; }
}

// ---------- Écran de verrouillage ----------
const overlay = () => document.getElementById('lock');

function pad({ title, subtitle, onPin, extraButtons = [], cancel }) {
  let value = '';
  const dots = h('div', { class: 'dots', 'aria-hidden': 'true' }, Array.from({ length: PIN_LENGTH }, () => h('span', { class: 'dot' })));
  const msg = h('p', { class: 'lock-msg' }, subtitle || '');
  const refresh = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i < value.length));
  const press = async (d) => {
    if (value.length >= PIN_LENGTH) return;
    value += d; refresh();
    if (value.length === PIN_LENGTH) {
      const v = value;
      const ok = await onPin(v);
      if (ok === false) { dots.classList.add('shake'); setTimeout(() => dots.classList.remove('shake'), 400); }
      value = ''; refresh();
    }
  };
  const key = (label, fn, cls = '') => h('button', { class: 'key ' + cls, type: 'button', onclick: fn, 'aria-label': label }, label);
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n), () => press(String(n))));
  const extra = extraButtons[0] || h('span', {});
  const back = key('⌫', () => { value = value.slice(0, -1); refresh(); }, 'ghost');
  const el = h('div', { class: 'lock-box' },
    h('div', { class: 'lock-logo' }, '🔒'),
    h('h2', {}, title), msg, dots,
    h('div', { class: 'keypad' }, keys, extra, key('0', () => press('0')), back),
    cancel ? h('button', { class: 'btn', type: 'button', onclick: cancel }, t('common.cancel')) : null);
  return { el, setMsg: (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); } };
}

function show(node) { const o = overlay(); clear(o).append(node); o.hidden = false; }
export function hideLock() { const o = overlay(); o.hidden = true; clear(o); }

// Déverrouillage ; résout true si OK, false si trop d'échecs (=> déconnexion à faire).
export function unlockFlow({ allowBiometric = true, cancellable = false } = {}) {
  return new Promise((resolve) => {
    const bioBtn = allowBiometric && biometricEnabled()
      ? h('button', { class: 'key ghost', type: 'button', 'aria-label': t('lock.bioAria'), onclick: tryBio }, '🫆') : null;
    const p = pad({
      title: t('lock.title'), subtitle: t('lock.enter'),
      extraButtons: bioBtn ? [bioBtn] : [],
      cancel: cancellable ? () => { hideLock(); resolve(null); } : null,
      onPin: async (pin) => {
        if (await checkPin(pin)) { localStorage.setItem(K.tries, '0'); hideLock(); resolve(true); return true; }
        const tries = Number(localStorage.getItem(K.tries) || 0) + 1;
        localStorage.setItem(K.tries, String(tries));
        if (tries >= MAX_TRIES) { hideLock(); resolve(false); return false; }
        p.setMsg(t('lock.wrong', { n: MAX_TRIES - tries }), true);
        return false;
      },
    });
    async function tryBio() {
      if (await biometricUnlock()) { localStorage.setItem(K.tries, '0'); hideLock(); resolve(true); }
      else p.setMsg(t('lock.bioFail'), true);
    }
    show(p.el);
    if (bioBtn) setTimeout(tryBio, 300);
  });
}

// Création / changement de code ; résout true quand enregistré, null si annulé.
export function setupFlow({ cancellable = false, title = t('lock.create') } = {}) {
  return new Promise((resolve) => {
    let first = null;
    const cancel = cancellable ? () => { hideLock(); resolve(null); } : null;
    const p = pad({
      title, subtitle: t('lock.choose', { n: PIN_LENGTH }), cancel,
      onPin: async (pin) => {
        if (!first) { first = pin; p.setMsg(t('lock.confirmAgain')); return true; }
        if (pin !== first) { first = null; p.setMsg(t('lock.mismatch'), true); return false; }
        await setPin(pin);
        hideLock();
        resolve(true);
        return true;
      },
    });
    show(p.el);
  });
}

// Propose l'empreinte digitale après la création du code.
export async function offerBiometric(userName) {
  if (biometricEnabled() || !(await biometricSupported())) return;
  await new Promise((resolve) => {
    let closeSheet;
    const body = h('div', { class: 'stack' },
      h('p', {}, t('lock.bioAsk')),
      h('div', { class: 'row end' },
        h('button', { class: 'btn', onclick: () => closeSheet() }, t('lock.later')),
        h('button', { class: 'btn primary', onclick: async () => {
          try { await enableBiometric(userName); } catch { /* refusé ou annulé */ }
          closeSheet();
        } }, t('lock.enable'))));
    closeSheet = sheet(t('lock.bioTitle'), body, { onClose: resolve });
  });
}
