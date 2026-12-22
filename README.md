# Vano K'tching! 🪙

Web app familiale : on compte les abus (gros mots, insultes, violence…) et les bonus, avec déduction automatique sur l'argent de poche. Données partagées entre les deux parents via Supabase, hébergement sur GitHub Pages. Aucun outil de build.

## Mise en route (≈ 10 min)

### 1. Base de données (Supabase)
1. Ouvre ton projet Supabase existant → **SQL Editor** → colle le contenu de `supabase/schema.sql` → **Run**.
   Les tables sont préfixées `vk_` : elles n'interfèrent pas avec l'autre app.
2. **Project Settings > API** : copie l'*URL* et la clé *anon public* dans `js/config.js`.
3. **Authentication > URL Configuration** : mets en *Site URL* l'adresse GitHub Pages (étape 2), par ex. `https://TON-PSEUDO.github.io/vano-ktching/`.
   Ajoute-la aussi dans *Redirect URLs*.
4. (Optionnel) **Authentication > Providers > Email** : désactive « Confirm email » si tu veux te connecter tout de suite après la création du compte.

### 2. Hébergement (GitHub Pages)
1. Crée un dépôt `vano-ktching`, envoie tous ces fichiers à la racine.
2. **Settings > Pages** → *Deploy from a branch* → `main` / `/ (root)`.
3. Ouvre l'adresse indiquée.

### 3. Premiers pas
1. **Créer un compte** : le premier compte devient parent automatiquement.
2. Choisis ton **code secret** à 4 chiffres (et active l'empreinte si proposée).
3. **Réglages** : ajoute les enfants, ajuste abus et récompenses (montants), puis **Inviter l'autre parent** (son email).
4. L'autre parent crée son compte avec **cet email** depuis l'écran de connexion : il est admis automatiquement.
5. Sur téléphone : menu du navigateur → *Ajouter à l'écran d'accueil* pour l'installer comme une app.

## Fonctionnement
- **Accueil** : enfant(s) → abus (les plus utilisés en premier) ou récompense → **−X€** / **+X€**. Un toast permet d'annuler ; les 8 derniers événements sont listés (suppression possible). Sans raison choisie, **+1€** ajoute un bonus libre.
- **Statistiques** : totaux aujourd'hui / mois / année / total, graphique et tableau par jour, mois, année, répartition par catégorie.
- **Look** : thème cartoon (contours épais, ombres décalées), fond de symboles monétaires (€ $ £ ¥ ₿…) qui défile doucement, pluie de pièces à chaque +, billets qui s'envolent à chaque −, petites phrases rigolotes. **Sons** (synthétisés, aucun fichier audio) : « ktching » de tiroir-caisse sur chaque −, carillon « chime » sur chaque +, activables/coupables dans Réglages > Sons (réglage par appareil). Les animations se coupent si l'appareil est réglé sur « réduire les animations ».
- **Réglages** : enfants (avec argent de poche mensuel facultatif), parents et invitations, abus, récompenses, sécurité de l'appareil.
- Les deux parents voient les changements en direct (Supabase Realtime).
- **Français / English** : la langue suit celle du navigateur par défaut, et se change dans Réglages > Langue (ou sur l'écran de connexion). Le choix est mémorisé sur chaque appareil. **Chaque abus/récompense est un seul enregistrement avec un nom français et un nom anglais** (au moins un des deux ; si l'un est vide, l'autre est utilisé). Pas de doublons : les stats regroupent par raison, quelle que soit la langue, et un même nom ne peut pas exister deux fois dans une langue.

## Sécurité
- Les données sont protégées côté serveur par les règles RLS : seuls les comptes présents dans `vk_parents` peuvent lire ou écrire. La clé *anon* dans `config.js` est publique par conception, ce n'est pas un secret.
- Le code PIN et l'empreinte sont un **verrou local à l'appareil** (l'app se reverrouille après 1 min en arrière-plan, 5 mauvais codes = déconnexion). Ils empêchent un enfant d'utiliser un téléphone déjà connecté.
- Le PIN est stocké haché (PBKDF2) dans le navigateur ; l'empreinte utilise WebAuthn (nécessite HTTPS, donc GitHub Pages).

## Fichiers
`index.html` · `css/style.css` · `js/app.js` (routeur, connexion) · `js/api.js` (Supabase) · `js/lock.js` (PIN + empreinte) · `js/store.js` (état, calculs) · `js/pages/*` · `sw.js` + `manifest.webmanifest` (installable) · `supabase/schema.sql`
