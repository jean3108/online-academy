# Guide de mise en ligne — Online Academy

Ce guide s'adresse à une personne qui n'a jamais déployé de site. Comptez 1 à 2 heures pour la partie obligatoire (A à C, H). Les chapitres D à G sont facultatifs et peuvent se faire plus tard.

Pourquoi ces choix, chiffres et sources : voir `docs/hosting-research.md` (état au 11 décembre 2026). Les noms d'écrans des sites tiers changent régulièrement : si un bouton n'a pas exactement le nom indiqué, cherchez le plus proche.

> **À lire avant de commencer : usage commercial.** Le plan gratuit de Vercel (« Hobby ») est réservé à un « usage personnel ou non commercial » (conditions d'utilisation de Vercel). Dès que vous vendez des formations ou en tirez un revenu, il faut passer au plan Pro (20 $ par mois) ou utiliser l'alternative du chapitre L. Pour préparer le site, le tester et montrer des cours, le plan gratuit convient.

---

## Prérequis

| Il vous faut | Pourquoi | Comment savoir que c'est prêt |
|---|---|---|
| Une adresse e-mail que vous consultez | Créer les comptes ci-dessous | — |
| Un compte **GitHub** (gratuit) avec le dépôt `jean3108/online-academy` | Vercel lit le code depuis GitHub | Vous voyez le dépôt sur https://github.com/jean3108/online-academy |
| Un compte **Vercel** (gratuit) : https://vercel.com/signup → « Continue with GitHub » | Héberger le site | Vous arrivez sur le tableau de bord Vercel |
| Un compte **Turso** (gratuit) : https://turso.tech | Base de données | Vous arrivez sur le tableau de bord Turso |
| Un gestionnaire de mots de passe (ou un carnet) | Noter les secrets (jetons, mots de passe) | — |
| Un ordinateur avec **Node.js 22 ou plus** et **git** (seulement pour les étapes B0 et A, lignes de commande) | Générer les migrations, utiliser la CLI Turso | `node -v` affiche `v22…` ou plus |

> Conseil : ne collez jamais un secret (jeton, mot de passe, clé) dans un message, un e-mail, une capture d'écran ou le code du dépôt.

---

## B0. Préparer le dépôt (une seule fois, sur votre ordinateur)

Deux éléments doivent exister dans le dépôt avant le premier déploiement. Ils ont été constatés absents le 11 décembre 2026 ; si quelqu'un les a déjà ajoutés, passez à la suite.

1. **Le script `vercel-build`.** Dans `package.json`, section `"scripts"`, il doit exister :

   ```json
   "vercel-build": "npm run db:migrate && npm run db:seed && npm run content:sync && next build"
   ```

   Il enchaîne : migrations de la base → création du compte administrateur → import du contenu (`content/`) → construction du site. S'il manque, demandez à la personne qui maintient le code de l'ajouter (une ligne).
2. **Le dossier `drizzle/`** (fichiers de migration SQL). Sans lui, l'étape « migrations » échoue. Il se génère avec `npm run db:generate` (après `npm install`) puis doit être enregistré dans git avec le reste du dépôt.

**Comment savoir que c'est bon :** `package.json` contient `vercel-build` et le dossier `drizzle/` contient un sous-dossier `meta/` et au moins un fichier `.sql`, et tout est présent sur GitHub (branche `main`).

---

## A. Créer la base de données (Turso)

Vous allez obtenir deux valeurs : **DATABASE_URL** (adresse de la base, commence par `libsql://`) et **DATABASE_AUTH_TOKEN** (jeton secret).

### Méthode CLI (la plus fiable, confirmée par la documentation Turso)

1. Installez l'outil `turso` :
   - macOS : `brew install tursodatabase/tap/turso`
   - Linux ou Windows (via WSL) : `curl -sSfL https://get.tur.so/install.sh | bash`
2. Connectez-vous : `turso auth signup` (nouveau compte) ou `turso auth login`. Un navigateur s'ouvre ; validez.
3. Créez la base **avec le moteur par défaut libSQL** (n'ajoutez pas l'option `--tursodb`) :
   `turso db create online-academy`
4. Récupérez l'adresse : `turso db show online-academy --url`
   Notez la valeur affichée, du type `libsql://online-academy-votrenom.turso.io` → c'est **DATABASE_URL**.
5. Créez le jeton : `turso db tokens create online-academy`
   La longue chaîne affichée est **DATABASE_AUTH_TOKEN** (par défaut : accès complet, sans expiration). Notez-la tout de suite : elle ne sera plus réaffichée.

**Comment savoir que ça a marché :** `turso db show online-academy` liste la base ; `turso db shell online-academy` ouvre une console (tapez `.quit` pour sortir).

### Méthode tableau de bord
Sur https://turso.tech (connexion), le tableau de bord permet aussi de créer une base et un jeton (les libellés exacts peuvent varier : cherchez « Create Database », puis, dans la base, un bouton de type « Create Token » / « Generate Token »). Si vous ne trouvez pas, utilisez la méthode CLI.

> Palier gratuit Turso (décembre 2026) : 100 bases, 5 Go, 500 millions de lignes lues et 10 millions écrites par mois. Turso a été racheté par Supabase en octobre 2026 ; le service continue pour les utilisateurs existants. Faites une sauvegarde de temps en temps (chapitre I).

---

## B. Importer le dépôt dans Vercel

### B1. Créer le projet
1. Sur https://vercel.com/dashboard, cliquez **Add New… → Project**.
2. Dans la liste **Import Git Repository**, trouvez `jean3108/online-academy`. Si le dépôt n'apparaît pas : **Adjust GitHub App Permissions** et autorisez l'accès à ce dépôt.
3. Cliquez **Import**.
4. Sur l'écran de configuration :
   - **Framework Preset** : doit afficher *Next.js* (détection automatique).
   - **Root Directory** : laissez `./`.
   - Dépliez **Build and Output Settings** → **Build Command** → activez **Override** et saisissez : `npm run vercel-build` (nécessaire si Vercel n'utilise pas automatiquement le script `vercel-build` ; sans risque s'il l'utilise déjà).
   - Dépliez **Environment Variables** et saisissez les variables du tableau ci-dessous **avant** de cliquer **Deploy** (voir B2).

### B2. Variables d'environnement

Pour chaque ligne : saisissez le **Name** et la **Value**, laissez les trois environnements cochés (Production, Preview, Development), cliquez **Add**. Vous pouvez aussi coller plusieurs lignes `NOM=valeur` d'un coup dans le champ *Key* (import de fichier `.env`).

| Nom | Obligatoire ? | Où trouver la valeur / quoi mettre |
|---|---|---|
| `DATABASE_URL` | **Oui** | Étape A.4 (`libsql://…`). |
| `DATABASE_AUTH_TOKEN` | **Oui** | Étape A.5. Marquez-la comme secrète si Vercel le propose. |
| `APP_URL` | **Oui** (fortement recommandé) | L'adresse publique **sans `/` final**, ex. `https://mon-projet.vercel.app` (ou votre domaine, chapitre G). Sert aux retours de connexion sociale et aux liens des e-mails. Si vous ne la renseignez pas, le site utilise l'adresse Vercel automatiquement, mais fixez-la pour éviter les surprises. |
| `ADMIN_EMAIL` | **Oui** (pour avoir un administrateur) | Votre adresse e-mail de connexion. |
| `ADMIN_PASSWORD` | **Oui** (idem) | Mot de passe d'au moins 8 caractères, long et unique. Vous le changerez ensuite (chapitre C). |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Non | Chapitre D.1. Les deux ensemble, sinon le bouton reste masqué. |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | Non | Chapitre D.2. |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | Non | Chapitre D.3 (ID = « ID de l'app », secret = « Clé secrète »). |
| `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | Non | Chapitre D.4. Les quatre ensemble. |
| `RESEND_API_KEY` | Non | Chapitre E. Sans elle, les e-mails ne partent pas (ils sont seulement journalisés en base). |
| `EMAIL_FROM` | Non | Chapitre E. Format : `Online Academy <contact@votre-domaine.fr>`. Par défaut : `Online Academy <onboarding@resend.dev>` (n'envoie qu'à vous). |
| `ANTHROPIC_API_KEY` | Non | Chapitre F. Sans clé : mode démonstration hors-ligne. |
| `AI_MODEL` | Non | Chapitre F. Défaut du code : `claude-opus-5-5` (le plus cher). |
| `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY` | Non | Chapitre F, uniquement pour une IA « compatible OpenAI ». |
| `SEED_DEMO` | **Non — ne pas définir** | `1` créerait les comptes de démonstration (`demo1234`) : dangereux en production. |
| `OAUTH_DEV_MOCK` | **Non — ne pas définir** | Fournisseur factice de test : ne doit jamais exister en production. |

Ne mettez **pas** `DATABASE_URL=file:./data/local.db` : le disque de Vercel n'est pas conservé.

### B3. Lancer le déploiement
1. Cliquez **Deploy**. Vercel construit le site (en général 3 à 8 minutes la première fois).
2. Cliquez sur le déploiement pour suivre les journaux (**Build Logs**).

**Comment savoir que ça a marché :** dans les journaux, vous voyez successivement `✓ Migrations appliquées…`, `+ votre-email (admin) créé` (ou `~ … mis à jour`), le récapitulatif de l'import de contenu (`Récapitulatif : … créé(s)…`), puis la fin du build de Next.js ; l'écran final affiche « Congratulations » avec une capture du site. Cliquez **Visit** : la page d'accueil s'affiche. Votre adresse est du type `https://online-academy-xxxx.vercel.app` (notez-la : mettez-la dans `APP_URL` si ce n'est pas déjà fait, puis **Redeploy**).

Si le build échoue, passez au chapitre J.

---

## C. Premier compte administrateur

Le compte est créé automatiquement pendant le build à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD`. Le script est répétable : à chaque déploiement il remet le mot de passe à la valeur de `ADMIN_PASSWORD`.

1. Ouvrez `https://<votre-site>/connexion`.
2. Saisissez `ADMIN_EMAIL` et `ADMIN_PASSWORD`, puis validez.
3. Allez sur `/admin` : le tableau de bord d'administration s'affiche.
4. **Sécurisez** : changez le mot de passe dans `/parametres`. Attention, tant que `ADMIN_PASSWORD` reste défini dans Vercel, **chaque déploiement le réécrit** : une fois votre vrai mot de passe choisi, soit gardez la même valeur dans Vercel, soit supprimez la variable `ADMIN_PASSWORD` (Settings → Environment Variables → ⋯ → Remove) avant le déploiement suivant — le compte existant est conservé.

**Comment savoir que ça a marché :** après connexion, le menu affiche l'espace administration et `/admin` ne vous renvoie pas vers `/connexion`.

Échec fréquent : « identifiants incorrects » → vérifiez dans les journaux de build que la ligne `+ … (admin)` apparaît ; sinon `ADMIN_EMAIL` ou `ADMIN_PASSWORD` manquait au moment du build (voir J).

---

## D. Connexion sociale (facultatif)

Principe commun : vous créez une « application » chez le fournisseur, il vous donne un **identifiant client** et un **secret**, et vous lui indiquez l'**URL de redirection**. Elle est toujours :

`https://<votre-domaine>/api/auth/<fournisseur>/callback`

avec `<fournisseur>` = `google`, `linkedin`, `facebook` ou `apple`. Utilisez **exactement** la même adresse que `APP_URL` (avec `https://`, sans `/` final, même orthographe). Après avoir ajouté les variables dans Vercel : **Deployments → ⋯ → Redeploy** (les variables ne s'appliquent qu'aux nouveaux déploiements).

**Comment savoir que ça a marché (tous) :** le bouton du fournisseur apparaît sur `/connexion` ; un clic vous mène chez lui, puis vous revenez connecté sur le site.

### D.1 Google (gratuit)
1. Ouvrez https://console.cloud.google.com et connectez-vous.
2. Créez un projet : sélecteur de projet en haut → **Nouveau projet** → nom « Online Academy » → **Créer**.
3. Menu **API et services → Écran de consentement OAuth** (ou **Google Auth Platform**). Choisissez le type **Externe**. Renseignez nom de l'application, e-mail d'assistance, e-mail de contact. Scopes : `openid`, `email`, `profile` (non sensibles). Ajoutez les domaines autorisés si demandé (votre domaine).
4. **Identifiants → Créer des identifiants → ID client OAuth** → type **Application Web**.
5. **URI de redirection autorisés** : ajoutez `https://<votre-domaine>/api/auth/google/callback`. **Créer**.
6. Copiez l'**ID client** → `GOOGLE_CLIENT_ID` et le **code secret** → `GOOGLE_CLIENT_SECRET`.
7. Retour à l'écran de consentement : cliquez **Publier l'application** (passer de « Test » à « En production »), sinon seuls les comptes de test pourront se connecter.

Erreur `redirect_uri_mismatch` : l'URI saisie ne correspond pas au caractère près (voir J).

### D.2 LinkedIn (gratuit)
1. Il faut une **Page LinkedIn** (entreprise ou organisation) ; créez-en une si nécessaire.
2. Allez sur https://www.linkedin.com/developers/apps → **Create app** : nom, Page LinkedIn associée, logo, acceptation des conditions.
3. Onglet **Products** : **Sign In with LinkedIn using OpenID Connect → Request access**. L'accès est généralement accordé rapidement ; vérifiez qu'il apparaît comme accordé.
4. Onglet **Auth** : copiez **Client ID** et **Primary Client Secret** (→ `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`). Sous **Authorized redirect URLs for your app**, ajoutez `https://<votre-domaine>/api/auth/linkedin/callback` puis enregistrez.

### D.3 Facebook (gratuit mais le plus contraignant)
1. https://developers.facebook.com → **Mes apps → Créer une app** (nécessite un compte Facebook, éventuellement la vérification de votre compte développeur).
2. Choisissez le cas d'usage **Authentifier les utilisateurs et demander des données avec Facebook Login** (type d'app « Consommateur » selon l'assistant).
3. **Paramètres de l'app → Général** : renseignez **URL de la politique de confidentialité** = `https://<votre-domaine>/confidentialite` (le site a cette page), **URL des conditions** = `https://<votre-domaine>/cgu`, **catégorie**, e-mail de contact et **instructions/URL de suppression des données** (ex. : vos coordonnées et la procédure de suppression de compte dans `/parametres`).
4. **Facebook Login → Paramètres** : dans **URI de redirection OAuth valides**, ajoutez `https://<votre-domaine>/api/auth/facebook/callback`.
5. Copiez **ID de l'app** → `FACEBOOK_CLIENT_ID` et **Clé secrète** → `FACEBOOK_CLIENT_SECRET`.
6. En haut du tableau de bord, basculez l'interrupteur en mode **Live**. Tant que l'app est en mode « Développement », seuls vous et les testeurs désignés peuvent se connecter. Le code demande `email` et `public_profile` ; si Meta exige une vérification ou une revue pour la mise en Live, suivez ses instructions (cela peut prendre des jours).

### D.4 Apple (payant : 99 USD par an)
1. Inscrivez-vous à l'**Apple Developer Program** (https://developer.apple.com/programs/enroll/, 99 USD/an, validation parfois lente). Sans cela, ignorez ce chapitre : le bouton Apple restera masqué.
2. Sur https://developer.apple.com/account → **Certificates, Identifiers & Profiles → Identifiers** :
   - créez un **App ID** (type App) avec la capacité **Sign in with Apple** ;
   - créez un **Services ID** (par ex. `fr.votredomaine.academy.web`), activez **Sign in with Apple → Configure** : **Primary App ID** = l'App ID précédent ; **Domains** = `votre-domaine` (sans `https://`) ; **Return URLs** = `https://<votre-domaine>/api/auth/apple/callback`. Apple exige un vrai domaine en HTTPS (pas `localhost`).
3. **Keys → +** : créez une clé avec **Sign in with Apple** (associée à l'App ID). Téléchargez le fichier `.p8` (une seule fois !). Notez le **Key ID**.
4. Variables : `APPLE_CLIENT_ID` = identifiant du **Services ID** ; `APPLE_TEAM_ID` = Team ID (en haut à droite du compte, ou *Membership*) ; `APPLE_KEY_ID` = Key ID ; `APPLE_PRIVATE_KEY` = contenu complet du `.p8` (de `-----BEGIN PRIVATE KEY-----` à `-----END PRIVATE KEY-----`). Dans Vercel, collez le texte tel quel avec ses retours à la ligne, ou remplacez-les par `\n` (le code accepte les deux).

---

## E. E-mails (Resend)

À quoi ça sert : e-mail de bienvenue, réinitialisation du mot de passe. Sans clé, le site fonctionne mais n'envoie rien.

> **Limite importante :** avec l'expéditeur de test `onboarding@resend.dev`, Resend n'envoie **qu'à l'adresse du compte Resend**. Pour écrire à vos élèves, il faut **un domaine à vous** vérifié chez Resend. Une adresse `*.vercel.app` ne peut pas être vérifiée (vous n'en contrôlez pas le DNS). Si vous n'avez pas de domaine, proposez la connexion Google (aucun e-mail nécessaire) et passez au chapitre G quand vous achetez un domaine.

### E.1 Test rapide (vos propres e-mails seulement)
1. Compte sur https://resend.com (gratuit : 3 000 e-mails/mois, 100/jour).
2. **API Keys → Create API Key** (permission *Sending access*) → copiez la clé (`re_…`) → variable `RESEND_API_KEY`.
3. Laissez `EMAIL_FROM` vide. Redéployez.
4. Test : sur `/mot-de-passe-oublie`, saisissez **l'adresse de votre compte Resend** : le message arrive.

### E.2 Envoi aux élèves (domaine requis)
1. Resend → **Domains → Add Domain** → saisissez `votre-domaine.fr` (région au choix).
2. Resend affiche des enregistrements DNS (SPF, DKIM : types TXT/MX/CNAME). Ajoutez-les chez le gestionnaire du domaine (votre registrar, ou Vercel si les serveurs de noms y sont), puis **Verify DNS Records**.
3. Quand le statut passe à **Verified**, définissez `EMAIL_FROM` = `Online Academy <contact@votre-domaine.fr>` et redéployez.

**Comment savoir que ça a marché :** un élève de test reçoit le message de réinitialisation ; dans Resend → **Emails**, l'envoi est « Delivered ».

---

## F. Intelligence artificielle (facultatif)

Sans clé, le site utilise un générateur hors-ligne (quiz simples) et masque le tuteur : **rien n'est cassé**. Quotas par défaut : 30 appels/jour par étudiant, 120 par enseignant, 300 par administrateur.

### F.1 Anthropic (payant, pas de palier gratuit)
1. https://platform.claude.com → créez un compte → **Billing** : achetez des crédits (minimum 5 $).
2. Définissez une **limite de dépense mensuelle** dans la console.
3. **API Keys → Create Key** → variable `ANTHROPIC_API_KEY`.
4. Choisissez un modèle économique via `AI_MODEL` (le défaut du code, `claude-opus-5-5`, est le plus coûteux : 4 $/20 $ par million de jetons ; un modèle Haiku coûte environ 40 fois moins en entrée). Prenez l'identifiant exact dans la console Anthropic.
5. Redéployez.

### F.2 Option gratuite compatible OpenAI (essais seulement)
Variables : `AI_PROVIDER=openai`, `AI_BASE_URL` (ex. Gemini : `https://generativelanguage.googleapis.com/v1beta/openai/`), `AI_MODEL` (nom du modèle chez le fournisseur), `AI_API_KEY`. Les paliers gratuits changent souvent et peuvent réutiliser vos données : à éviter pour un service commercial.

**Comment savoir que ça a marché :** dans l'espace enseignant, la génération de quiz propose l'IA réelle (et plus le « mode démonstration ») ; la page admin des réglages IA affiche le fournisseur.

---

## G. Nom de domaine

### G.1 Gratuit : l'adresse Vercel
Le projet reçoit automatiquement `https://<nom-du-projet>.vercel.app` (HTTPS inclus). Pour le renommer : **Settings → Domains** → modifiez le domaine `*.vercel.app` (nom libre s'il est disponible). Mettez ensuite `APP_URL` à jour et redéployez, puis corrigez les URL de redirection chez Google/LinkedIn/Facebook/Apple.

### G.2 Gratuit « vrai » : peu fiable
Il n'existe pas en 2026 de domaine gratuit sérieux pour un site commercial. Les sous-domaines de type `eu.org` sont gratuits mais l'approbation peut prendre des mois ; les autres services gratuits sont instables. Non recommandé.

### G.3 Un `.fr` (environ 5 à 8 € HT par an, à confirmer chez le registrar)
1. Achetez le domaine chez un registrar (OVHcloud, Gandi, BookMyName…). Comparez le **prix de renouvellement**, pas seulement la première année.
2. Vercel → votre projet → **Settings → Domains → Add Existing** → saisissez `votre-domaine.fr` (Vercel propose aussi `www`).
3. Chez le registrar, ajoutez les enregistrements que Vercel affiche (en général : un enregistrement **A** pour le domaine nu, un **CNAME** pour `www` ; reprenez les valeurs indiquées par Vercel, elles dépendent du projet).
4. Attendez la propagation (quelques minutes à quelques heures) jusqu'à voir « Valid Configuration ».
5. Mettez à jour : `APP_URL=https://votre-domaine.fr` dans Vercel, les URL de redirection OAuth, et `EMAIL_FROM` si vous avez un domaine Resend. **Redeploy**.

**Comment savoir que ça a marché :** `https://votre-domaine.fr` affiche le site avec le cadenas HTTPS.

---

## H. Vérifications après mise en ligne (check-list)

Cochez dans l'ordre, sur l'adresse définitive.

- [ ] La page d'accueil `/` s'affiche, en français, sans erreur.
- [ ] `/cours`, `/parcours`, `/ecoles` et `/faq` s'affichent ; le contenu importé (cours, parcours, école de démonstration) apparaît.
- [ ] `/mentions-legales`, `/confidentialite`, `/cgu`, `/conditions` existent. **Relisez et complétez les mentions légales avec vos vraies informations** avant de recevoir du public.
- [ ] Inscription d'un compte élève de test sur `/inscription`, puis connexion / déconnexion.
- [ ] Connexion en administrateur (chapitre C) ; `/admin` s'affiche ; `/admin/contenu` fonctionne.
- [ ] Ouvrir une leçon (`/apprendre/<cours>/<leçon>`) avec un compte élève inscrit ; répondre à un quiz ; la progression est enregistrée.
- [ ] Bouton Google (et autres fournisseurs activés) visible et fonctionnel.
- [ ] `/mot-de-passe-oublie` : l'e-mail arrive (si chapitre E fait).
- [ ] Aucune connexion « Compte de test (dev) » n'est proposée.
- [ ] Les comptes de démonstration (`etudiant@example.com`, `demo1234`) **ne fonctionnent pas** (si c'est le cas, `SEED_DEMO` est défini : supprimez-la).
- [ ] Le cadenas HTTPS est présent ; `APP_URL` correspond à l'adresse affichée.
- [ ] Vercel → **Usage** : consultez la consommation (voir chapitre K).

---

## I. Mises à jour

- **Chaque push sur la branche `main` de GitHub redéploie automatiquement** la production : Vercel relance `npm run vercel-build` (migrations, administrateur, import du contenu, build).
- **Pull request ou autre branche** : Vercel crée une adresse de prévisualisation. Attention : elle utilise par défaut **la même base de données** si les variables Preview contiennent les mêmes valeurs. Pour tester sans risque, créez une seconde base Turso (`turso db create online-academy-test`) et affectez-la aux variables **Preview** uniquement.
- **Modifier le contenu des cours** : éditez les fichiers de `content/` (format : `docs/CONTENT_FORMAT.md`), poussez sur `main` ; l'import en base se fait au build. Les cours créés dans l'interface web (espace enseignant) vivent en base et ne sont pas touchés.
- **Modifier les variables** : Vercel → **Settings → Environment Variables**, puis **Deployments → ⋯ → Redeploy** (obligatoire).
- **Revenir en arrière** : **Deployments** → un ancien déploiement réussi → **⋯ → Promote to Production**. La base de données, elle, n'est pas annulée.
- **Sauvegarde de la base (conseillé chaque semaine)** : `turso db shell online-academy .dump > sauvegarde-AAAA-MM-JJ.sql` (à tester une fois pour vérifier que le fichier est bien rempli ; gardez-le hors de GitHub).

---

## J. Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| Build : `Can't find meta/_journal.json` ou `migrations folder` introuvable | Dossier `drizzle/` absent de GitHub | Étape B0.2 : `npm run db:generate`, committez et poussez `drizzle/`. |
| Build : `Missing script: "vercel-build"` ou migrations jamais lancées | Script absent ou Build Command non définie | Étape B0.1, ou **Settings → Build and Deployment → Build Command → Override** = `npm run vercel-build`. |
| Build : `SQLITE_CANTOPEN`, `unable to open database file`, ou `file:./data/local.db` dans les logs | `DATABASE_URL` absente au build (ou non cochée pour Production) | Ajoutez `DATABASE_URL` et `DATABASE_AUTH_TOKEN`, cochez Production **et** Preview, puis Redeploy. |
| Build : `401`, `Unauthorized`, `AUTH_FAILED` vers Turso | Jeton erroné ou lié à une autre base | Recréez : `turso db tokens create online-academy` ; recollez sans espace ni saut de ligne. |
| Build : `ADMIN_PASSWORD doit contenir au moins 8 caractères` | Mot de passe trop court | Allongez-le dans les variables, Redeploy. |
| Import du contenu : erreurs de validation listées | Fichier `content/` invalide | Corrigez le fichier indiqué (voir `docs/CONTENT_FORMAT.md`), ou `npm run content:validate` en local. |
| Build qui dépasse le temps ou manque de mémoire | Mermaid/Shiki/KaTeX volumineux | Relancez ; sinon contactez la personne qui maintient le code. |
| Le site marche mais la connexion est impossible | Administrateur non créé (variables absentes au build) | Ajoutez `ADMIN_EMAIL`/`ADMIN_PASSWORD`, Redeploy, relisez les journaux. |
| `redirect_uri_mismatch` (Google) / « URL non autorisée » (Facebook, LinkedIn) / `invalid_request` (Apple) | URI de redirection différente de celle du code | Comparez au caractère près avec `https://<APP_URL>/api/auth/<fournisseur>/callback` (https, pas de `/` final, pas de `www` manquant). |
| Le bouton d'un fournisseur n'apparaît pas | Variables incomplètes ou pas redéployé | Renseignez **toutes** les variables du fournisseur, puis Redeploy. |
| Facebook : « App non disponible » / « fonctionnalité indisponible » | App en mode Développement | Passez-la en **Live** (D.3.6). |
| Google : écran « Accès bloqué » pour des visiteurs | Écran de consentement resté en « Test » | **Publier l'application** (D.1.7). |
| Aucun e-mail reçu | Pas de `RESEND_API_KEY`, ou expéditeur `resend.dev` vers un tiers | Voir chapitre E ; consultez Resend → **Emails** et, côté admin, la table d'envois pour l'erreur. |
| Pages lentes la première fois | Démarrage à froid des fonctions | Normal sur l'offre gratuite. |
| `504`, `FUNCTION_INVOCATION_TIMEOUT`, ou site en pause | Quota Hobby dépassé ou fonction trop longue | Vercel → **Usage** ; voir chapitre K. |
| Mon changement de variable n'a aucun effet | Les variables ne s'appliquent qu'aux nouveaux déploiements | Redeploy. |
| Liens d'e-mail ou de connexion qui pointent vers une mauvaise adresse | `APP_URL` incorrecte | Corrigez, Redeploy. |
| Erreur dans la console du navigateur sur les exercices code/SQL | Chargement depuis un CDN externe (Pyodide, sql.js) bloqué | Vérifiez la connexion ; rechargez. |

Où lire les erreurs : Vercel → votre projet → **Deployments → (déploiement) → Build Logs** (construction) et **Logs** (exécution, 1 h de conservation en Hobby).

---

## K. Limites des paliers gratuits et quand passer payant

| Service | Limite gratuite (déc. 2026) | À surveiller | Passer payant quand… |
|---|---|---|---|
| **Vercel Hobby** | 100 Go de transfert, 1 M d'invocations, 4 h de CPU actif, 360 Go-h de mémoire par mois ; 100 déploiements/jour ; **usage non commercial uniquement** | Vercel → **Usage** | Vous encaissez de l'argent (obligatoire) ou approchez les quotas. Pro : 20 $/mois/utilisateur. Dépasser un quota peut mettre l'équipe en pause ~30 jours. |
| **Turso** | 100 bases, 5 Go, 500 M lignes lues, 10 M écrites par mois | Turso → tableau de bord (usage) | Quotas atteints : Developer 4,99 $/mois. |
| **Resend** | 3 000 e-mails/mois, 100/jour, 3 domaines | Resend → **Emails** | Plus de 100 e-mails/jour (inscriptions groupées) : Pro 20 $/mois (50 000). |
| **Anthropic** | Aucun gratuit ; paiement à l'usage | Console → Usage et limite de dépense | Dès le premier appel (crédits prépayés). |
| **Domaine** | `*.vercel.app` gratuit | — | Image de marque, e-mails aux élèves (≈ 8 €/an). |
| **Apple Developer** | — | — | 99 USD/an si connexion Apple souhaitée. |

Repères de coût mensuel d'un lancement commercial sobre : Vercel Pro 20 $ + domaine < 1 € ≈ 21 $ ; ajoutez Turso 4,99 $ et Resend 20 $ seulement si nécessaire ; IA à la consommation.

---

## L. Alternative de repli si usage commercial

Si vous ne voulez pas payer Vercel Pro : **Netlify (plan gratuit) + Turso**. Netlify indique que le plan gratuit permet de déployer des projets commerciaux (annonce de lancement du plan ; lisez la section « Free usage tier » du contrat avant de vous engager), avec un plafond dur de 300 crédits par mois (le site est mis en pause au-delà jusqu'au cycle suivant).

Principe (à tester d'abord sur un site de brouillon) :
1. Compte sur https://app.netlify.com avec GitHub → **Add new site → Import an existing project** → dépôt `jean3108/online-academy`.
2. **Build command** : `npm run vercel-build` (c'est un simple script npm : il fonctionne sur Netlify). Laissez Netlify détecter Next.js (adaptateur OpenNext automatique, sans fichier à ajouter).
3. **Site configuration → Environment variables** : mêmes variables que le tableau B2 ; `APP_URL` = `https://<nom>.netlify.app`.
4. Déployez, puis rejouez la check-list H. **Vérifiez en particulier** : connexion/déconnexion, un quiz, `/admin/contenu` (qui lit `content/` à l'exécution), l'import du contenu au build.
5. Mettez à jour les URL de redirection OAuth avec la nouvelle adresse.

Limites connues de cette alternative : compatibilité nominative avec Next 16 non confirmée par la documentation Netlify, durée maximale des fonctions non vérifiée, 300 crédits/mois (bande passante : 20 crédits/Go ; calcul : 10 crédits/Go-h).

À écarter : Cloudflare Workers gratuit (10 ms de CPU par requête : le hachage des mots de passe `scrypt` dépasserait la limite), Render gratuit (mise en veille de 15 minutes et déconseillé en production), Fly.io (pas de palier gratuit réel).
