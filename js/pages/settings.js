// Réglages : enfants, parents, abus, récompenses, sécurité.
import { h, clear, avatarEl, toast, confirmSheet, formSheet, amountShort, money } from '../ui.js';
import { store, refresh, labelOf } from '../store.js';
import { t, LANGS, getLang, setLang, locale } from '../i18n.js';
import { play, unlockAudio, soundEnabled, setSoundEnabled } from '../sound.js';
import { invite, removeInvite, removeParent } from '../api.js';
import { childForm, reasonForm, profileForm } from './forms.js';
import { VERSION, BUILD_DATE } from '../version.js';
import { hasPin, biometricEnabled, biometricSupported, enableBiometric, disableBiometric, unlockFlow, setupFlow, offerBiometric } from '../lock.js';

const section = (title, ...body) => h('section', { class: 'card' }, h('h2', {}, title), ...body);
const addBtn = (label, fn) => h('button', { class: 'btn primary block', type: 'button', onclick: fn }, label);

function childrenSection() {
  return section(t('set.children'),
    store.children.length ? h('ul', { class: 'list' }, store.children.map((c) =>
      h('li', {}, avatarEl(c.avatar, { color: c.color }),
        h('div', { class: 'grow' }, h('strong', {}, c.name),
          h('small', { class: 'muted' }, c.pocket_money > 0 ? t('set.pocketLine', { amt: money(c.pocket_money) }) : t('set.noPocket'))),
        h('button', { class: 'btn', onclick: () => childForm(c) }, t('common.edit'))))) : h('p', { class: 'muted' }, t('set.noChild')),
    addBtn(t('set.addChild'), () => childForm(null)));
}

function reasonsSection(kind, title, emptyMsg) {
  const list = store.reasons.filter((r) => r.kind === kind).sort((a, b) => labelOf(a).localeCompare(labelOf(b), locale()));
  return section(title,
    list.length ? h('ul', { class: 'list' }, list.map((r) =>
      h('li', {}, h('span', { class: 'emoji-lg' }, r.emoji || '•'),
        h('div', { class: 'grow' }, h('strong', {}, labelOf(r)),
          h('small', { class: kind === 'abuse' ? 'neg' : 'pos' }, (kind === 'abuse' ? '−' : '+') + amountShort(r.amount))),
        h('button', { class: 'btn', onclick: () => reasonForm(r) }, t('common.edit'))))) : h('p', { class: 'muted' }, emptyMsg),
    addBtn(kind === 'abuse' ? t('set.addAbuse') : t('set.addReward'), () => reasonForm(null, kind)));
}

function parentsSection() {
  const addInvite = () => formSheet({
    title: t('set.inviteTitle'),
    fields: [{ name: 'email', label: t('set.inviteEmail'), type: 'email', required: true,
      hint: t('set.inviteHint') }],
    submitLabel: t('set.invite'),
    onSubmit: async (v) => {
      if (!/^\S+@\S+\.\S+$/.test(v.email)) throw new Error(t('set.badEmail'));
      await invite(v.email); await refresh();
    },
  });
  return section(t('set.parents'),
    h('ul', { class: 'list' }, store.parents.map((p) => {
      const mine = p.user_id === store.me.user_id;
      return h('li', {}, avatarEl(p.avatar),
        h('div', { class: 'grow' }, h('strong', {}, p.name, mine ? h('span', { class: 'tag' }, t('set.me')) : null), h('small', { class: 'muted' }, p.email)),
        mine ? h('button', { class: 'btn', onclick: profileForm }, t('common.edit'))
          : h('button', { class: 'btn danger-ghost', onclick: async () => {
            if (await confirmSheet(t('set.removeAsk', { name: p.name }), { confirmLabel: t('set.remove'), danger: true })) {
              try { await removeParent(p.user_id); await refresh(); } catch (e) { toast(t('common.error', { msg: e.message })); }
            }
          } }, t('set.remove')));
    })),
    store.invites.length ? h('div', { class: 'stack sm' }, h('h3', {}, t('set.pending')),
      h('ul', { class: 'list' }, store.invites.map((i) => h('li', {}, h('div', { class: 'grow' }, i.email),
        h('button', { class: 'btn danger-ghost', onclick: async () => { await removeInvite(i.email); await refresh(); } }, t('common.cancel')))))) : null,
    addBtn(t('set.inviteBtn'), addInvite));
}

function securitySection(app) {
  const bio = h('div', { class: 'row' });
  (async () => {
    clear(bio);
    if (!(await biometricSupported())) { bio.append(h('small', { class: 'muted' }, t('set.noBio'))); return; }
    const on = biometricEnabled();
    bio.append(h('button', { class: 'btn', onclick: async () => {
      try {
        if (on) disableBiometric(); else await enableBiometric(store.me.name);
        store.rerender();
      } catch { toast(t('set.bioCancel')); }
    } }, on ? t('set.bioOff') : t('set.bioOn')));
  })();
  return section(t('set.security'),
    h('div', { class: 'stack sm' },
      h('button', { class: 'btn', onclick: async () => {
        if (hasPin()) { const ok = await unlockFlow({ allowBiometric: false, cancellable: true }); if (ok !== true) { if (ok === false) app.logout({ resetLock: true }); return; } }
        if (await setupFlow({ cancellable: true, title: t('lock.newPin') })) { toast(t('set.pinChanged')); await offerBiometric(store.me.name); store.rerender(); }
      } }, t('set.changePin')),
      bio,
      h('button', { class: 'btn', onclick: () => app.lock() }, t('set.lockNow')),
      h('button', { class: 'btn danger-ghost', onclick: () => app.logout() }, t('common.logout'))));
}

function languageSection(app) {
  return section(t('set.language'), h('div', { class: 'segmented' }, LANGS.map(([code, label]) =>
    h('button', { type: 'button', class: getLang() === code ? 'on' : '', 'aria-pressed': getLang() === code,
      onclick: () => { setLang(code); app.applyLang(); } }, label))));
}

function soundSection() {
  const on = soundEnabled();
  const seg = h('div', { class: 'segmented' }, [[true, t('set.soundOn')], [false, t('set.soundOff')]].map(([v, label]) =>
    h('button', { type: 'button', class: on === v ? 'on' : '', 'aria-pressed': on === v,
      onclick: () => { setSoundEnabled(v); unlockAudio(); store.rerender(); } }, label)));
  return section(t('set.sound'), seg,
    on ? h('div', { class: 'row' }, h('small', { class: 'muted' }, t('set.soundTest')),
      h('button', { class: 'btn', type: 'button', onclick: () => play('ktching', { force: true }) }, '💸 ktching'),
      h('button', { class: 'btn', type: 'button', onclick: () => play('chime', { force: true }) }, '🔔 chime')) : null,
    h('small', { class: 'muted' }, t('set.soundHint')));
}

export function renderSettings(root, app) {
  clear(root);
  root.append(
    languageSection(app),
    soundSection(),
    childrenSection(),
    reasonsSection('abuse', t('set.abuses'), t('set.noAbuse')),
    reasonsSection('reward', t('set.rewards'), t('set.noReward')),
    parentsSection(),
    securitySection(app),
    h('p', { class: 'muted small version', style: 'text-align:center;margin:14px 0 4px' },
      `Vano K'tching! v${VERSION} · ${new Date(BUILD_DATE).toLocaleDateString(locale())}`));
}
