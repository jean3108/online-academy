# Étude d'hébergement 100 % gratuit — Online Academy

État des lieux : **11 décembre 2026**. Sources : pages officielles consultées le jour même (liens en fin de document). Les chiffres des paliers gratuits changent souvent : à revérifier avant de s'engager.

Niveaux de confiance : **Élevé** = lu sur la page officielle du fournisseur ; **Moyen** = page officielle ambiguë ou source tierce concordante ; **Faible** = source tierce isolée, mémoire, ou non vérifié.

## 1. Ce que l'application exige (lu dans le dépôt)

| Besoin technique | Où | Conséquence sur l'hébergement |
|---|---|---|
| Next.js 16.5.1, App Router, Server Actions, rendu dynamique, `proxy.ts` | `package.json`, CLAUDE.md | Hébergeur à support Next 16 complet (Node.js). |
| Base libSQL via `@libsql/client` (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`) | `src/db/index.ts` | Turso (natif) ; Postgres/D1 imposeraient de réécrire `schema.ts`. |
| Mots de passe hachés par `scrypt` (`node:crypto`, N=16384) | `src/lib/auth/password.ts` | Consomme plusieurs dizaines de ms de CPU par connexion : incompatible avec les 10 ms de CPU du plan gratuit Cloudflare Workers. |
| Fichiers `content/` et `research/` lus à l'exécution (`outputFileTracingIncludes`) | `next.config.ts` | Besoin d'un runtime qui embarque ces fichiers (Vercel : prévu ; Netlify : à tester). |
| Migrations `drizzle/` appliquées au build (`scripts/migrate.ts`) | `scripts/migrate.ts` | **Le dossier `drizzle/` n'existe pas encore dans le dépôt** (constaté) : il faut `npm run db:generate` puis committer le dossier, sinon le build échoue. |
| E-mails : API HTTP Resend (`RESEND_API_KEY`, `EMAIL_FROM`) | `src/lib/email/index.ts` | Sans domaine vérifié, Resend n'envoie qu'à l'adresse du compte Resend (voir §6). |
| IA : Anthropic (défaut) ou API compatible OpenAI (`AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`), sinon mode hors-ligne | `src/lib/ai/providers.ts`, `docs/AI.md` | L'IA est facultative ; elle ne bloque pas la mise en ligne. |
| URL publique : `APP_URL`, sinon `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL` | `src/lib/auth/app-url.ts` | Les URI de redirection OAuth sont `<APP_URL>/api/auth/<provider>/callback`. Définir `APP_URL` explicitement. |
| Scripts de build : `vercel-build` | `package.json` | **Absent à ce jour** (seuls `build`, `db:migrate`, `db:seed`, `content:sync`… existent). À ajouter (voir `DEPLOIEMENT.md`). |

## 2. Hébergement de l'application

| Option | Plan gratuit (chiffres officiels) | Usage commercial autorisé ? | Next 16 | Verdict |
|---|---|---|---|---|
| **Vercel Hobby** | 100 Go de transfert, 1 M d'invocations, 4 h de CPU actif, 360 Go-h de mémoire, 1 M de requêtes CDN, fonctions jusqu'à 300 s, 100 déploiements/jour, 50 domaines/projet. Dépassement : l'équipe peut être mise en pause ~30 jours. | **Non** : « You shall only use the Services under a Hobby plan for your personal or non-commercial use. » (Terms of Service). Le commercial exige Pro (20 $/utilisateur/mois). | Natif (éditeur de Next). | **Option A pour démarrer / tester**, à quitter dès le premier euro encaissé. |
| **Netlify Free** | 300 crédits/mois, plafond dur (projets mis en pause jusqu'au cycle suivant). Barème : 20 crédits/Go de bande passante, 10 crédits/Go-h de calcul. | Message officiel de lancement : on peut y « deploy commercial projects » (billet de blog, pas une clause contractuelle ; section 6 du contrat non lue). | Adaptateur OpenNext « testé contre chaque version stable de Next », supporte Server Actions ; la page ne cite pas « 16 » nommément. | **Option B (repli commercial)**, avec test préalable. |
| **Cloudflare Workers + `@opennextjs/cloudflare`** | Workers Free : 100 000 requêtes/jour, **10 ms de CPU par requête**, 50 sous-requêtes, taille 64 MiB (page limits) — la page OpenNext indique encore 3 MiB (contradiction). | Oui (pas de clause non commerciale connue). | Next 16 supporté ; `proxy.ts` (Node) seulement expérimental. | **Écarté en gratuit** : scrypt + rendu serveur dépassent 10 ms. Le plan payant (5 $/mois) lèverait le blocage. |
| **Render (web service gratuit)** | 750 h/mois, mise en veille après 15 min sans trafic (réveil ~1 min), pas de disque persistant. Postgres gratuit expire après 30 jours. | Non précisé ; la page dit « Do not use them for production applications ». | Node standard : OK. | Écarté pour la production (veille + déconseillé). |
| **Koyeb** | Une instance gratuite 512 Mo / 0,1 vCPU (source tierce) ; offre Starter supprimée fin février 2026, carte bancaire désormais demandée. | Inconnu. | Docker/Node : OK. | Non retenu (informations contradictoires, rachat par Mistral annoncé). |
| **Fly.io** | Compte gratuit : 1 $ de crédit sans carte ; 5 $/mois d'utilisation une fois une carte ajoutée. Pas de vrai palier gratuit. | Oui (payant). | Docker : OK. | Non gratuit. |

### Limites pertinentes pour Online Academy sur Vercel Hobby (Élevé)
- 4 h de « CPU actif » par mois : le hachage `scrypt` (≈ 50–100 ms estimés par connexion, estimation personnelle, non mesurée) et le rendu dynamique consomment ce quota. Ordre de grandeur : quelques dizaines de milliers de connexions/pages par mois avant d'approcher la limite. À surveiller dans *Usage*.
- Les variables d'environnement sont disponibles pendant le build **et** l'exécution ; toute modification ne s'applique qu'aux **nouveaux** déploiements (page « Environment variables »). C'est ce qui permet aux migrations de lire `DATABASE_URL` au build.
- Le build s'exécute avec la commande Build Command du projet ; `vercel-build` est le script reconnu par Vercel s'il existe dans `package.json` (comportement historique de Vercel ; la page consultée ne cite que `build` — Moyen). À défaut, on le saisit dans *Settings → Build and Deployment → Build Command (Override)*.
- Marketplace de bases de données Vercel : **Neon, Upstash, Supabase** (et MongoDB/DynamoDB) ; je n'ai pas pu confirmer que Turso y figure encore (Faible). Ces intégrations injectent leurs identifiants automatiquement mais produisent du Postgres/Redis, **incompatible** avec le schéma SQLite/libSQL actuel sans réécriture.

## 3. Base de données

| Option | Palier gratuit | Statut / risques | Compatibilité avec le code |
|---|---|---|---|
| **Turso (libSQL)** | 100 bases, 5 Go, 500 M de lignes lues/mois, 10 M écrites/mois, 3 Go de syncs (page pricing). Payant : Developer 4,99 $/mois. | Annonce du 2 oct. 2026 : Supabase acquiert Turso. « For existing users, nothing changes » ; Turso « will continue operating ». Aucun engagement sur le palier gratuit ni calendrier (Élevé pour la citation, Faible pour la pérennité). | **Native**, zéro changement. |
| Neon (Postgres) | 100 projets, 1 Go/projet (20 Go max), 100 h-CU/projet/mois, veille après 5 min. | Usage commercial non précisé dans les sources lues. | Réécriture Drizzle (sqlite → pg) : plusieurs jours. |
| Cloudflare D1 | 5 Go/compte, 500 Mo/base, 5 M lignes lues et 100 000 écrites/jour ; requêtes refusées au-delà depuis le 1er sept. 2026. | Liée à l'écosystème Workers. | Autre pilote Drizzle, API différente : réécriture partielle. |
| Supabase (Postgres) | 500 Mo, 2 projets actifs, pause après 7 jours d'inactivité (source tierce). | — | Réécriture. |

À noter pour Turso : créez la base avec le moteur **libSQL par défaut** (`turso db create <nom>`), pas l'option `--tursodb` (nouveau moteur réservé aux nouveaux usages ; la compatibilité de `@libsql/client` 0.18 avec lui n'a pas été vérifiée — Faible).

## 4. Domaine

| Option | Coût | Contraintes | Confiance |
|---|---|---|---|
| `*.vercel.app` (fourni) | 0 € | Nom imposé (`mon-projet.vercel.app`), HTTPS inclus. Utilisable en production Hobby (mais voir clause non commerciale). **Ne permet pas de vérifier un domaine d'envoi d'e-mails** (pas d'accès DNS). | Élevé |
| `*.netlify.app`, `*.pages.dev` | 0 € | Idem. | Moyen |
| Sous-domaine gratuit `eu.org` | 0 € | Association à but non lucratif depuis 1996, mais délais d'approbation très longs (un utilisateur rapporte une demande de 2023 toujours en attente en février 2026) ; réputation « suspecte » chez certains filtres anti-spam. | Moyen |
| Autres domaines « gratuits » (us.kg, dpdns.org, TLD Freenom…) | 0 € | Non vérifiés ; historique d'arrêts brutaux (Freenom a cessé). **Déconseillé** pour un produit commercial. | Faible |
| **`.fr` payant** | Selon un comparatif tiers : OVHcloud 4,99 € HT la 1re année puis 7,79 € HT/an ; BookMyName 6,99 € HT/an stable ; Gandi 7,20 € TTC puis 28,78 € TTC au renouvellement. | Un seul `.fr` couvre site **et** e-mails Resend. Prix à confirmer chez le registrar. | Moyen |

Conclusion : un domaine « vraiment gratuit » et fiable n'existe pas en 2026 ; l'option gratuite honnête est le sous-domaine fourni, et le premier achat utile (≈ 8 €/an) est un `.fr` — il débloque aussi les e-mails.

## 5. Connexion sociale (OAuth)

URI de redirection (code : `src/lib/auth/oauth.ts`, `redirectUri()` = `APP_URL` + `/api/auth/<provider>/callback`) : `https://<domaine>/api/auth/google/callback`, `.../linkedin/callback`, `.../facebook/callback`, `.../apple/callback`. Scopes demandés : Google/LinkedIn `openid profile email` ; Facebook `email public_profile`. Un bouton n'apparaît que si **toutes** les variables du fournisseur sont renseignées (`src/lib/auth/providers.ts`).

| Fournisseur | Coût | Variables | Difficulté / exigences | Confiance |
|---|---|---|---|---|
| Google | 0 € | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Console Google Cloud → écran de consentement (type Externe) → client OAuth « Application Web ». Scopes de base non sensibles : pas de vérification d'app, mais un écran « application non vérifiée » peut apparaître si logo/nom de marque ; passer en « En production ». | Moyen |
| LinkedIn | 0 € | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | Application liée à une **Page LinkedIn** ; produit « Sign In with LinkedIn using OpenID Connect » à demander dans l'onglet Products ; redirect URL dans l'onglet Auth. | Moyen |
| Facebook (Meta) | 0 € | `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | App type « Consommateur » avec le cas d'usage « Authentifier… avec Facebook Login » ; **URL de politique de confidentialité obligatoire** (le site a `/confidentialite`) ; URL/instructions de suppression de données ; basculer l'app en mode **Live**. `email`/`public_profile` : accès standard, mais la revue Meta peut être demandée selon l'état du compte (non confirmé). | Moyen / Faible |
| Apple | **99 USD/an** (Apple Developer Program) | `APPLE_CLIENT_ID` (= Services ID), `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` (contenu du `.p8`) | App ID avec « Sign in with Apple » → Services ID avec domaine et Return URL → clé `.p8`. L'exigence d'adhésion payante pour Sign in with Apple sur le web est connue mais **non reconfirmée** par une page officielle ce jour (seul le tarif 99 USD est confirmé). L'URL de retour doit être un vrai domaine HTTPS (pas `localhost`). | Moyen (tarif) / Faible (exigence) |

Recommandation : lancer avec **e-mail + Google** (gratuits, simples), ajouter LinkedIn (public professionnel), laisser Facebook et Apple pour plus tard (Apple n'a de sens qu'avec une appli iOS ou une demande utilisateur forte).

## 6. E-mails

| Option | Gratuit | Limites | Remarques |
|---|---|---|---|
| **Resend** (déjà intégré) | 3 000 e-mails/mois, **100/jour**, 3 domaines (pricing). Payant : Pro 20 $/mois pour 50 000. | `onboarding@resend.dev` ne peut envoyer **qu'à l'adresse du propriétaire du compte Resend** (doc officielle). Pour écrire à d'autres, il faut vérifier un domaine à soi (enregistrements DNS SPF/DKIM). | Sans domaine : réinitialisations de mot de passe et e-mails de bienvenue n'arriveront pas aux élèves. La connexion Google, elle, fonctionne sans e-mail. |
| Alternatives (Brevo, Mailjet, SES…) | Offres gratuites existantes | Non vérifiées ici ; **nécessiteraient d'adapter `src/lib/email/index.ts`** (seul Resend est codé). | Hors périmètre. |

## 7. IA

Variables lues par le code : `ANTHROPIC_API_KEY` (+ `AI_MODEL`, défaut `claude-opus-5-5`), ou `AI_BASE_URL` + `AI_MODEL` (+ `AI_API_KEY`) pour une API compatible OpenAI (`/chat/completions`), `AI_PROVIDER=offline|anthropic|openai`. Sans clé : générateur hors-ligne. Quotas par jour et par utilisateur : 30 / 120 / 300 (étudiant / enseignant / admin).

| Fournisseur | Prix / palier gratuit | Remarques | Confiance |
|---|---|---|---|
| Anthropic (API) | **Pas de palier gratuit ni d'essai** ; achat de crédits dès 5 $. Prix par million de jetons (entrée / sortie) : Opus 5.5 4 $ / 20 $ ; Sonnet 5.5 2 $ / 10 $ ; Haiku 5.5 0,10 $ / 0,50 $ (≤ 100 000 jetons de prompt). | Le défaut du code (`claude-opus-5-5`) est le modèle le plus cher de cette liste ; pour limiter la facture, définir `AI_MODEL` sur un modèle Haiku/Sonnet (identifiant exact à relever dans la console Anthropic, non vérifié ici). Définir une limite de dépense dans la console. | Élevé (prix) |
| Mistral (La Plateforme) | Palier gratuit « Experiment/Free » ; limites visibles seulement dans la console ; **les requêtes peuvent servir à entraîner les modèles**. | Usage commercial du palier gratuit non confirmé. Base URL attendue : `https://api.mistral.ai/v1` (non vérifiée ici). | Faible |
| Groq | Palier gratuit sans carte, limites par modèle très variables selon les sources, modifiées régulièrement. | Base URL attendue : `https://api.groq.com/openai/v1` (non vérifiée ici). Instable pour une base de production. | Faible |
| Google Gemini | Palier gratuit sans carte, quotas réduits fin 2025 ; conditions d'utilisation des données du palier gratuit non confirmées. | Base URL compatible OpenAI : `https://generativelanguage.googleapis.com/v1beta/openai/` (plusieurs sources concordantes). | Moyen |

Recommandation : lancer **sans IA** (mode hors-ligne), puis ajouter une clé Anthropic avec petit crédit (5 à 10 $) et un modèle économique quand les enseignants en ont besoin. Un palier gratuit « compatible OpenAI » convient pour des essais, pas pour un service commercial.

## 8. Recommandation

**Option A — démarrage : Vercel Hobby + Turso gratuit + sous-domaine `*.vercel.app`, e-mail/mot de passe + Google, IA hors-ligne.**
- Coût : 0 €. Mise en place : environ 1 heure avec `docs/DEPLOIEMENT.md`.
- Justification : Next 16 est supporté nativement, la base Turso n'exige aucun changement de code, le build exécute migrations et import du contenu.
- Limite majeure : **la clause non commerciale**. Dès que vous facturez des formations ou affichez de la publicité, le plan Hobby n'est plus autorisé. Vercel peut désactiver le projet. Utiliser A pour la préparation, les tests, la démonstration, des cours gratuits à titre personnel.

**Option B — repli compatible commercial : Netlify (plan gratuit) + Turso**, même code, mêmes variables (`APP_URL` = URL Netlify). Condition : valider par un déploiement d'essai que Next 16.5, `proxy.ts`, les Server Actions et l'embarquement de `content/` fonctionnent, et lire la section 6 du contrat Netlify. Plafond dur de 300 crédits/mois : une forte audience met le site en pause.

**Dès que le chiffre d'affaires existe :** Vercel Pro (20 $/mois) ou Netlify Pro, Turso Developer (4,99 $/mois) si les quotas gratuits sont dépassés, un `.fr` (~8 €/an) et Resend gratuit sur ce domaine. Total typique ≈ 30 $/mois + 8 €/an.

## 9. Risques

| Risque | Gravité | Atténuation |
|---|---|---|
| Hobby : usage commercial interdit, suspension possible | Élevée | Basculer en Pro ou Option B avant toute vente. |
| Pérennité du palier gratuit Turso après le rachat par Supabase | Moyenne | Exporter régulièrement la base (`turso db shell` / `.dump`) ; sauvegarde hebdomadaire. Repli : Turso payant 4,99 $ ou migration Postgres (réécriture du schéma). |
| Dossier `drizzle/` absent du dépôt | **Bloquante** pour le premier build | Lancer `npm run db:generate` en local et committer `drizzle/`. |
| Script `vercel-build` absent de `package.json` | Bloquante si non ajouté | Ajouter le script ou saisir la commande dans Vercel. |
| Mot de passe admin faible/exposé dans les variables | Élevée | Mot de passe long ; le changer ensuite depuis le profil, puis retirer `ADMIN_PASSWORD` des variables. |
| Aucun e-mail sans domaine vérifié | Moyenne | Acheter un `.fr`, ou n'activer que la connexion Google au départ. |
| `OAUTH_DEV_MOCK` actif | Faible (code le bloque en production : `NODE_ENV !== "production"`) | Ne pas définir la variable sur Vercel. |
| Quotas d'invocation/CPU dépassés → pause 30 jours (Hobby) | Moyenne | Surveiller *Usage* ; passer Pro. |
| Anthropic facturé sans plafond | Moyenne | Plafond de dépense dans la console, `AI_MODEL` économique, quotas par utilisateur déjà dans le code. |

## 10. Ce qui n'a pas pu être vérifié

- Écrans exacts du tableau de bord Turso (création de base et de jeton) : seules les commandes CLI sont confirmées par la documentation (`turso db show <nom> --url`, `turso db tokens create <nom>`).
- Présence de Turso dans la Marketplace Vercel.
- Netlify : compatibilité nominative avec Next 16, durée maximale des fonctions, clause commerciale du contrat.
- Exigence d'un compte Apple Developer payant pour « Sign in with Apple » web ; exigences de revue Meta pour `email`/`public_profile` en 2026 ; libellés exacts des écrans Google/LinkedIn/Facebook/Apple (décrits de mémoire, susceptibles d'avoir changé).
- URL de base et limites de Mistral/Groq ; identifiants exacts des modèles Haiku/Sonnet pour `AI_MODEL`.
- Aucun déploiement réel n'a été tenté (ni build, ni serveur).

## 11. Sources

- Vercel — Hobby : https://vercel.com/docs/plans/hobby
- Vercel — Fair use : https://vercel.com/docs/limits/fair-use-guidelines
- Vercel — Terms of Service (clause Hobby) : https://vercel.com/terms
- Vercel — Variables d'environnement : https://vercel.com/docs/environment-variables
- Vercel — Configuration du build : https://vercel.com/docs/builds/configure-a-build
- Vercel — Stockage / Marketplace : https://vercel.com/docs/storage
- Vercel — Domaines : https://vercel.com/docs/domains/working-with-domains/add-a-domain
- Turso — Tarifs : https://turso.tech/pricing
- Turso — Démarrage : https://docs.turso.tech/quickstart ; CLI `db show` : https://docs.turso.tech/cli/db/show ; jetons : https://docs.turso.tech/cli/db/tokens/create
- Supabase — Rachat de Turso : https://supabase.com/blog/supabase-is-acquiring-turso
- Netlify — Tarifs : https://www.netlify.com/pricing/ ; Next.js : https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/ ; plans à crédits : https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- Cloudflare — Limites Workers : https://developers.cloudflare.com/workers/platform/limits/ ; OpenNext : https://opennext.js.org/cloudflare ; D1 : https://developers.cloudflare.com/d1/platform/limits
- Render — Offre gratuite : https://render.com/docs/free
- Fly.io — Tarifs : https://docs.fly.io/about/pricing
- Koyeb — Tarifs : https://www.koyeb.com/pricing
- Neon — Plan gratuit : https://neon.com/docs/introduction/free-plan
- Resend — Tarifs : https://resend.com/pricing ; domaine de test : https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
- Anthropic — Tarifs API : https://platform.claude.com/docs/en/about-claude/pricing
- Mistral — Plan gratuit : https://help.mistral.ai/en/articles/450104-how-can-i-try-the-api-for-free-with-the-experiment-plan
- Gemini — Limites : https://ai.google.dev/gemini-api/docs/rate-limits
- Apple Developer Program : https://developer.apple.com/programs/enroll/
- Meta — App Review : https://developers.facebook.com/docs/app-review/submission-guide
- LinkedIn — OpenID Connect : https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2
- Google — Vérification OAuth : https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
- OVHcloud .fr : https://www.ovhcloud.com/fr/domains/tld/fr/ ; Gandi : https://www.gandi.net/fr/tlds
