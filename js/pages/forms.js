// Formulaires partagés (accueil + réglages).
import { formSheet, toast } from '../ui.js';
import { t } from '../i18n.js';
import { store, refresh, labelOf } from '../store.js';
import { saveReason, deleteReason, saveChild, deleteChild, updateMyProfile } from '../api.js';
import { confirmSheet } from '../ui.js';

const guard = (fn) => async (...a) => { const r = await fn(...a); await refresh(); return r; };

export function reasonForm(reason, kind = reason?.kind || 'abuse') {
  const abuse = kind === 'abuse';
  formSheet({
    title: reason ? t('common.edit') : abuse ? t('forms.newAbuse') : t('forms.newReward'),
    fields: [
      { name: 'label_fr', label: '🇫🇷 ' + t('forms.nameFr'), value: reason?.label_fr || '', maxLength: 40 },
      { name: 'label_en', label: '🇬🇧 ' + t('forms.nameEn'), value: reason?.label_en || '', maxLength: 40, hint: t('forms.nameHint') },
      { name: 'emoji', label: t('common.emoji'), type: 'emoji', value: reason?.emoji || '' },
      { name: 'amount', label: abuse ? t('forms.amountAbuse') : t('forms.amountReward'), type: 'number', value: reason?.amount ?? 1, step: '0.10', min: '0', required: true },
    ],
    onSubmit: guard(async (v) => {
      const fr = (v.label_fr || '').trim() || null, en = (v.label_en || '').trim() || null;
      if (!fr && !en) throw new Error(t('forms.needName'));
      const same = (a, b) => a && b && a.toLowerCase() === b.toLowerCase();
      const clash = store.reasons.some((r) => r.id !== reason?.id && (same(r.label_fr, fr) || same(r.label_en, en)));
      if (clash) throw new Error(t('forms.duplicate'));
      if (!(v.amount >= 0)) throw new Error(t('forms.badAmount'));
      await saveReason({ id: reason?.id, kind, label_fr: fr, label_en: en, emoji: v.emoji, amount: v.amount });
    }),
    danger: reason ? {
      label: t('common.delete'),
      onClick: async (close) => {
        if (await confirmSheet(t('forms.delReason', { label: labelOf(reason) }), { confirmLabel: t('common.delete'), danger: true })) {
          try { await deleteReason(reason.id); if (store.reasonId === reason.id) store.reasonId = null; await refresh(); close(); }
          catch (e) { toast(t('common.error', { msg: e.message })); }
        }
      },
    } : null,
  });
}

export function childForm(child) {
  formSheet({
    title: child ? t('forms.editTitle', { name: child.name }) : t('forms.newChild'),
    fields: [
      { name: 'name', label: t('common.firstName'), value: child?.name || '', required: true, maxLength: 30 },
      { name: 'avatar', label: t('common.avatar'), type: 'emoji', value: child?.avatar || '🧒' },
      { name: 'color', label: t('common.color'), type: 'color', value: child?.color },
      { name: 'pocket_money', label: t('forms.pocket'), type: 'number', value: child?.pocket_money ?? 0, step: '0.50', min: '0',
        hint: t('forms.pocketHint') },
    ],
    onSubmit: guard(async (v) => {
      if (!v.name) throw new Error(t('forms.needFirst'));
      await saveChild({
        id: child?.id, name: v.name, avatar: v.avatar || '🧒', color: v.color,
        pocket_money: v.pocket_money || 0, position: child?.position ?? store.children.length,
      });
    }),
    danger: child ? {
      label: t('common.delete'),
      onClick: async (close) => {
        if (await confirmSheet(t('forms.delChild', { name: child.name }), { confirmLabel: t('forms.delAll'), danger: true })) {
          try { await deleteChild(child.id); await refresh(); close(); } catch (e) { toast(t('common.error', { msg: e.message })); }
        }
      },
    } : null,
  });
}

export function profileForm() {
  formSheet({
    title: t('forms.profile'),
    fields: [
      { name: 'name', label: t('common.firstName'), value: store.me.name, required: true, maxLength: 30 },
      { name: 'avatar', label: t('common.avatar'), type: 'emoji', value: store.me.avatar },
    ],
    onSubmit: async (v) => {
      if (!v.name) throw new Error(t('forms.needFirst'));
      await updateMyProfile(store.me.user_id, { name: v.name, avatar: v.avatar || '🙂' });
      store.me = { ...store.me, name: v.name, avatar: v.avatar || '🙂' };
      await refresh();
    },
  });
}
