// Traductions FR / EN. La langue est mémorisée sur l'appareil (localStorage) ;
// par défaut : langue du navigateur (français si "fr", anglais sinon).

const D = {
  fr: {
    'common.close': 'Fermer', 'common.cancel': 'Annuler', 'common.confirm': 'Confirmer', 'common.confirmation': 'Confirmation',
    'common.save': 'Enregistrer', 'common.edit': 'Modifier', 'common.delete': 'Supprimer', 'common.error': 'Erreur : {msg}',
    'common.logout': 'Se déconnecter', 'common.firstName': 'Prénom', 'common.name': 'Nom', 'common.avatar': 'Avatar',
    'common.color': 'Couleur', 'common.emoji': 'Emoji', 'common.total': 'Total', 'common.period': 'Période', 'common.net': 'Net',
    'common.bonus': 'Bonus',

    'time.now': "à l'instant", 'time.minAgo': 'il y a {n} min', 'time.today': "aujourd'hui {time}", 'time.yesterday': 'hier {time}',

    'err.badLogin': 'Email ou mot de passe incorrect.', 'err.notConfirmed': 'Email pas encore confirmé : clique sur le lien reçu par mail.',
    'err.exists': 'Un compte existe déjà avec cet email : connecte-toi.', 'err.shortPwd': 'Mot de passe trop court (6 caractères minimum).',
    'err.rate': 'Trop de tentatives, réessaie dans quelques minutes.',

    'lock.title': 'Code secret', 'lock.enter': 'Saisis ton code pour entrer',
    'lock.wrong_one': 'Code incorrect ({n} essai restant)', 'lock.wrong_other': 'Code incorrect ({n} essais restants)',
    'lock.bioFail': 'Empreinte non reconnue — utilise ton code', 'lock.bioAria': 'Empreinte digitale',
    'lock.create': 'Crée ton code secret', 'lock.choose': 'Choisis un code à {n} chiffres',
    'lock.confirmAgain': 'Saisis-le une seconde fois pour confirmer', 'lock.mismatch': 'Les codes ne correspondent pas — recommence',
    'lock.bioAsk': "Utiliser l'empreinte digitale (ou Face ID) pour déverrouiller l'app plus vite ?",
    'lock.later': 'Plus tard', 'lock.enable': 'Activer', 'lock.bioTitle': 'Empreinte digitale', 'lock.newPin': 'Nouveau code secret',

    'home.who': 'Qui ?', 'home.child': 'Enfant', 'home.selAll': 'Tout sélectionner', 'home.selNone': 'Tout désélectionner',
    'home.left': 'Reste ce mois : {amt}', 'home.month': 'Ce mois : {amt}',
    'home.noChildren': 'Aucun enfant pour le moment. Ajoute-les dans Réglages ⚙️.',
    'home.addAbuse': 'Ajouter un abus', 'home.addReward': 'Ajouter une récompense',
    'home.pickChild': 'Choisis au moins un enfant 👆', 'home.pickReason': 'Choisis une raison 👆',
    'home.toast': '{amt} pour {names} · {quip}', 'home.history': 'Derniers événements', 'home.delAria': 'Supprimer cet événement',
    'home.delAsk': 'Supprimer « {label} » ({amt}) ?', 'home.empty': 'Rien pour le moment — les enfants sont sages ? 😇',
    'home.abuseQ': 'Quel abus ?', 'home.reward': 'Récompense',

    'forms.editTitle': 'Modifier {name}', 'forms.newAbuse': 'Nouvel abus', 'forms.newReward': 'Nouvelle récompense',
    'forms.amountAbuse': 'Montant déduit (€)', 'forms.amountReward': 'Montant gagné (€)',
    'forms.needName': 'Donne un nom (dans au moins une langue).', 'forms.badAmount': 'Montant invalide.',
    'forms.nameFr': 'Nom en français', 'forms.nameEn': 'Nom en anglais',
    'forms.nameHint': 'Une seule raison, plusieurs langues : si une langue est vide, l’autre nom est utilisé.',
    'forms.duplicate': 'Une autre raison porte déjà ce nom.',
    'forms.delReason': "Supprimer « {label} » ? L'historique est conservé.", 'forms.newChild': 'Nouvel enfant',
    'forms.pocket': 'Argent de poche mensuel (€)',
    'forms.pocketHint': 'Sert à afficher « Reste ce mois ». Laisse 0 pour ne voir que le cumul.',
    'forms.needFirst': 'Donne un prénom.', 'forms.delChild': 'Supprimer {name} ET tout son historique ? Impossible à annuler.',
    'forms.delAll': 'Tout supprimer', 'forms.profile': 'Mon profil',

    'stats.chartAria': 'Évolution du solde net', 'stats.today': "Aujourd'hui", 'stats.thisMonth': 'Ce mois', 'stats.thisYear': 'Cette année',
    'stats.last7': '7 derniers jours', 'stats.all': 'Tout', 'stats.periodAria': 'Période', 'stats.byCat': 'Par catégorie',
    'stats.abuses': 'Abus', 'stats.bonuses': 'Bonus et récompenses', 'stats.noData': 'Aucune donnée sur cette période.',
    'stats.days': 'Jours', 'stats.months': 'Mois', 'stats.years': 'Années', 'stats.trend': 'Évolution', 'stats.penalties': 'Pénalités',
    'stats.noEvents': 'Aucun événement sur cette période.', 'stats.pickOne': 'Sélectionne au moins un enfant.',

    'set.children': 'Enfants', 'set.noPocket': 'Pas d’argent de poche défini', 'set.pocketLine': 'Argent de poche : {amt} / mois',
    'set.noChild': 'Aucun enfant.', 'set.addChild': '+ Ajouter un enfant', 'set.abuses': 'Abus', 'set.rewards': 'Récompenses',
    'set.noAbuse': 'Aucun abus défini.', 'set.noReward': 'Aucune récompense définie.', 'set.addAbuse': '+ Ajouter un abus',
    'set.addReward': '+ Ajouter une récompense', 'set.inviteTitle': 'Inviter un parent', 'set.inviteEmail': 'Email de l’autre parent',
    'set.inviteHint': 'Il/elle créera ensuite son compte avec cet email depuis l’écran de connexion.', 'set.invite': 'Inviter',
    'set.badEmail': 'Email invalide.', 'set.parents': 'Comptes parents', 'set.me': 'moi', 'set.removeAsk': 'Retirer l’accès de {name} ?',
    'set.remove': 'Retirer', 'set.pending': 'Invitations en attente', 'set.inviteBtn': '+ Inviter l’autre parent',
    'set.security': 'Sécurité (cet appareil)', 'set.noBio': 'Empreinte digitale non disponible sur cet appareil.',
    'set.bioOff': 'Désactiver l’empreinte digitale', 'set.bioOn': 'Activer l’empreinte digitale', 'set.bioCancel': 'Activation annulée.',
    'set.changePin': 'Changer le code secret', 'set.pinChanged': 'Code modifié ✅', 'set.lockNow': 'Verrouiller maintenant',
    'set.language': 'Langue',
    'set.sound': 'Sons', 'set.soundOn': 'Activés', 'set.soundOff': 'Coupés', 'set.soundTest': 'Écouter :', 'set.soundHint': 'Sur iPhone, le bouton silence coupe aussi ces sons.',

    'app.tooMany': 'Trop d’essais : reconnecte-toi.', 'app.tagline': 'Les bons comptes font les bons enfants',
    'app.tabIn': 'Connexion', 'app.tabUp': 'Créer un compte', 'app.firstNamePh': 'Ton prénom', 'app.email': 'Email',
    'app.password': 'Mot de passe', 'app.login': 'Se connecter', 'app.register': 'Créer mon compte',
    'app.created': 'Compte créé ! Clique sur le lien reçu par email, puis reviens ici pour te connecter.',
    'app.firstAccount': 'Le premier compte créé devient parent. Le second doit d’abord être invité dans Réglages > Comptes parents.',
    'app.notConfigured': 'Supabase n’est pas configuré : renseigne js/config.js.',
    'app.blockedTitle': 'Accès réservé aux parents',
    'app.blockedText': 'Ce compte n’a pas été invité. Demande à l’autre parent de t’inviter (Réglages > Comptes parents > Inviter), puis reconnecte-toi avec le même email.',
    'app.profileOf': 'Profil de {name}', 'app.editProfile': 'Modifier mon profil', 'app.lock': '🔒 Verrouiller',
    'app.connFail': 'Connexion impossible : {msg}',
    'nav.aria': 'Navigation', 'nav.home': 'Accueil', 'nav.stats': 'Statistiques', 'nav.settings': 'Réglages',
  },

  en: {
    'common.close': 'Close', 'common.cancel': 'Cancel', 'common.confirm': 'Confirm', 'common.confirmation': 'Confirmation',
    'common.save': 'Save', 'common.edit': 'Edit', 'common.delete': 'Delete', 'common.error': 'Error: {msg}',
    'common.logout': 'Sign out', 'common.firstName': 'First name', 'common.name': 'Name', 'common.avatar': 'Avatar',
    'common.color': 'Color', 'common.emoji': 'Emoji', 'common.total': 'Total', 'common.period': 'Period', 'common.net': 'Net',
    'common.bonus': 'Bonus',

    'time.now': 'just now', 'time.minAgo': '{n} min ago', 'time.today': 'today {time}', 'time.yesterday': 'yesterday {time}',

    'err.badLogin': 'Wrong email or password.', 'err.notConfirmed': 'Email not confirmed yet: click the link we emailed you.',
    'err.exists': 'An account already exists with this email: sign in instead.', 'err.shortPwd': 'Password too short (6 characters minimum).',
    'err.rate': 'Too many attempts, try again in a few minutes.',

    'lock.title': 'Secret code', 'lock.enter': 'Enter your code to continue',
    'lock.wrong_one': 'Wrong code ({n} try left)', 'lock.wrong_other': 'Wrong code ({n} tries left)',
    'lock.bioFail': 'Fingerprint not recognised — use your code', 'lock.bioAria': 'Fingerprint',
    'lock.create': 'Create your secret code', 'lock.choose': 'Choose a {n}-digit code',
    'lock.confirmAgain': 'Enter it again to confirm', 'lock.mismatch': "Codes don't match — start over",
    'lock.bioAsk': 'Use your fingerprint (or Face ID) to unlock the app faster?',
    'lock.later': 'Later', 'lock.enable': 'Enable', 'lock.bioTitle': 'Fingerprint', 'lock.newPin': 'New secret code',

    'home.who': 'Who?', 'home.child': 'Child', 'home.selAll': 'Select all', 'home.selNone': 'Deselect all',
    'home.left': 'Left this month: {amt}', 'home.month': 'This month: {amt}',
    'home.noChildren': 'No children yet. Add them in Settings ⚙️.',
    'home.addAbuse': 'Add an offence', 'home.addReward': 'Add a reward',
    'home.pickChild': 'Pick at least one child 👆', 'home.pickReason': 'Pick a reason 👆',
    'home.toast': '{amt} for {names} · {quip}', 'home.history': 'Latest events', 'home.delAria': 'Delete this event',
    'home.delAsk': 'Delete "{label}" ({amt})?', 'home.empty': 'Nothing yet — are the kids behaving? 😇',
    'home.abuseQ': 'Which offence?', 'home.reward': 'Reward',

    'forms.editTitle': 'Edit {name}', 'forms.newAbuse': 'New offence', 'forms.newReward': 'New reward',
    'forms.amountAbuse': 'Amount deducted (€)', 'forms.amountReward': 'Amount earned (€)',
    'forms.needName': 'Enter a name (in at least one language).', 'forms.badAmount': 'Invalid amount.',
    'forms.nameFr': 'Name in French', 'forms.nameEn': 'Name in English',
    'forms.nameHint': 'One reason, several languages: if a language is left empty, the other name is used.',
    'forms.duplicate': 'Another reason already has this name.',
    'forms.delReason': 'Delete "{label}"? History is kept.', 'forms.newChild': 'New child',
    'forms.pocket': 'Monthly pocket money (€)',
    'forms.pocketHint': 'Used to show "Left this month". Leave 0 to see the running total only.',
    'forms.needFirst': 'Enter a first name.', 'forms.delChild': 'Delete {name} AND all their history? This cannot be undone.',
    'forms.delAll': 'Delete everything', 'forms.profile': 'My profile',

    'stats.chartAria': 'Net balance over time', 'stats.today': 'Today', 'stats.thisMonth': 'This month', 'stats.thisYear': 'This year',
    'stats.last7': 'Last 7 days', 'stats.all': 'All time', 'stats.periodAria': 'Period', 'stats.byCat': 'By category',
    'stats.abuses': 'Offences', 'stats.bonuses': 'Bonuses and rewards', 'stats.noData': 'No data for this period.',
    'stats.days': 'Days', 'stats.months': 'Months', 'stats.years': 'Years', 'stats.trend': 'Trend', 'stats.penalties': 'Penalties',
    'stats.noEvents': 'No events in this period.', 'stats.pickOne': 'Select at least one child.',

    'set.children': 'Children', 'set.noPocket': 'No pocket money set', 'set.pocketLine': 'Pocket money: {amt} / month',
    'set.noChild': 'No children.', 'set.addChild': '+ Add a child', 'set.abuses': 'Offences', 'set.rewards': 'Rewards',
    'set.noAbuse': 'No offences defined.', 'set.noReward': 'No rewards defined.', 'set.addAbuse': '+ Add an offence',
    'set.addReward': '+ Add a reward', 'set.inviteTitle': 'Invite a parent', 'set.inviteEmail': 'Other parent’s email',
    'set.inviteHint': 'They will then create their account with this email from the sign-in screen.', 'set.invite': 'Invite',
    'set.badEmail': 'Invalid email.', 'set.parents': 'Parent accounts', 'set.me': 'me', 'set.removeAsk': 'Remove {name}’s access?',
    'set.remove': 'Remove', 'set.pending': 'Pending invitations', 'set.inviteBtn': '+ Invite the other parent',
    'set.security': 'Security (this device)', 'set.noBio': 'Fingerprint not available on this device.',
    'set.bioOff': 'Disable fingerprint', 'set.bioOn': 'Enable fingerprint', 'set.bioCancel': 'Activation cancelled.',
    'set.changePin': 'Change secret code', 'set.pinChanged': 'Code changed ✅', 'set.lockNow': 'Lock now',
    'set.language': 'Language',
    'set.sound': 'Sounds', 'set.soundOn': 'On', 'set.soundOff': 'Off', 'set.soundTest': 'Listen:', 'set.soundHint': 'On iPhone, the silent switch also mutes these sounds.',

    'app.tooMany': 'Too many attempts: please sign in again.', 'app.tagline': 'Keep count, keep the peace',
    'app.tabIn': 'Sign in', 'app.tabUp': 'Create account', 'app.firstNamePh': 'Your first name', 'app.email': 'Email',
    'app.password': 'Password', 'app.login': 'Sign in', 'app.register': 'Create my account',
    'app.created': 'Account created! Click the link in the email we sent you, then come back here to sign in.',
    'app.firstAccount': 'The first account created becomes a parent. The second one must first be invited in Settings > Parent accounts.',
    'app.notConfigured': 'Supabase is not configured: fill in js/config.js.',
    'app.blockedTitle': 'Parents only',
    'app.blockedText': "This account hasn't been invited. Ask the other parent to invite you (Settings > Parent accounts > Invite), then sign in again with the same email.",
    'app.profileOf': '{name}’s profile', 'app.editProfile': 'Edit my profile', 'app.lock': '🔒 Lock',
    'app.connFail': 'Sign-in failed: {msg}',
    'nav.aria': 'Navigation', 'nav.home': 'Home', 'nav.stats': 'Statistics', 'nav.settings': 'Settings',
  },
};

function detect() {
  const saved = localStorage.getItem('vk_lang');
  if (saved === 'fr' || saved === 'en') return saved;
  return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}
let lang = detect();
document.documentElement.lang = lang;

// Petites phrases rigolotes affichées après chaque action.
const QUIPS = {
  fr: {
    minus: ['Aïe, ça pique le porte-monnaie ! 💸', 'Ça va coûter cher, tout ça…', 'Adieu, petite monnaie 👋', 'La tirelire pleure 😭', 'Cha-ching… dans le mauvais sens !', 'Même la tirelire a honte 🐷'],
    plus: ['Cha-ching ! 🤑', 'Tu deviens riche (un peu) !', 'La tirelire est contente 🐷', 'Ça, c’est du bon comportement !', 'Direct dans la tirelire 🪙', 'Bravo, champion du monde !'],
  },
  en: {
    minus: ['Ouch, right in the wallet! 💸', 'That’s gonna cost ya…', 'Bye-bye, pocket change 👋', 'The piggy bank is crying 😭', 'Cha-ching… in the wrong direction!', 'Even the piggy bank is ashamed 🐷'],
    plus: ['Cha-ching! 🤑', 'Look at you, getting rich(ish)!', 'The piggy bank is happy 🐷', 'Now THAT’S good behaviour!', 'Straight into the piggy bank 🪙', 'Champion of the world!'],
  },
};
export const quip = (kind) => { const l = QUIPS[lang][kind]; return l[Math.floor(Math.random() * l.length)]; };

export const LANGS = [['fr', 'FR'], ['en', 'EN']];
export const getLang = () => lang;
export const locale = () => (lang === 'fr' ? 'fr-FR' : 'en-GB');
export function setLang(l) {
  lang = l === 'en' ? 'en' : 'fr';
  localStorage.setItem('vk_lang', lang);
  document.documentElement.lang = lang;
}

// t('lock.wrong', { n: 2 }) : si params.n existe, cherche d'abord la clé "_one" (n = 1) ou "_other".
export function t(key, params = {}) {
  let k = key;
  if (typeof params.n === 'number') {
    const pk = key + (params.n === 1 ? '_one' : '_other');
    if (D[lang][pk]) k = pk;
  }
  const s = D[lang][k] ?? D.fr[k] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, x) => (params[x] ?? ''));
}
