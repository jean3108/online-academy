# Online Academy — guide du dépôt (humains & agents)

Plateforme de formation en ligne en informatique (UI **en français**) : espaces étudiant / enseignant / admin,
parcours (cursus) composés de cours, cours composés de modules → leçons → blocs, quiz (dont génération assistée par IA),
FAQ, questions publiques/privées, mini-jeux, branding par école (« white-label » par tokens CSS).

## Stack

- **Next.js 16.5** (App Router, React 19, Turbopack, TypeScript strict). `cacheComponents` est **désactivé**.
  ⚠️ Cette version a des ruptures par rapport à Next 13-15 : `params`, `searchParams`, `cookies()`, `headers()` sont
  **asynchrones** (`await`) ; `middleware.ts` s'appelle désormais `proxy.ts`. En cas de doute, lire
  `node_modules/next/dist/docs/` avant d'écrire du code.
- **Tailwind CSS v4** (config dans `src/app/globals.css` via `@theme`, pas de `tailwind.config`).
- **Drizzle ORM + libSQL** : fichier SQLite local (`data/local.db`) en dev, **Turso** en prod. Schéma : `src/db/schema.ts`.
- **Auth maison** (sessions en base + cookies httpOnly, mots de passe scrypt, OAuth via `arctic` : Google, LinkedIn, Facebook, Apple).
- **zod v4** pour toute validation d'entrée. **radix-ui** (paquet unifié) pour les primitives accessibles, **lucide-react** pour les icônes.
- Hébergement cible : **Vercel (Hobby)** + **Turso (free)**. Tout doit fonctionner en serverless (pas d'état en mémoire durable, pas d'écriture disque à l'exécution).

## Arborescence

```
content/            Cours, parcours et écoles sous forme de fichiers (source de vérité du contenu « maison ») → importés en base
  courses/<slug>/course.yaml + lessons/*.md     (format : docs/CONTENT_FORMAT.md)
  programs/<slug>.yaml, schools/<slug>.yaml
research/           Étude de marché (établissements, maquettes, offres d'emploi) — données, pas du code
design/             Maquettes HTML des directions artistiques + DA retenue (design/DA.md)
docs/               Documentation (benchmark, format de contenu, déploiement)
scripts/            Scripts tsx (seed, import de contenu, migrations)
src/db/             schema.ts (contrat), index.ts (client `db`)
src/lib/            Logique métier (auth, blocks, quiz, theme, content, ai, learning, gamification…)
src/components/ui/  Kit UI (Button, Input, Card, Dialog, Tabs, Toast…) — à réutiliser, ne pas dupliquer
src/components/     Composants métiers (blocks/, quiz/, layout/, …)
src/app/            Routes (URLs en français)
tests/              unit (vitest) et e2e (playwright)
```

## Routes (URLs en français)

- Public : `/`, `/cours`, `/cours/[slug]`, `/parcours`, `/parcours/[slug]`, `/ecoles`, `/ecoles/[slug]`, `/faq`,
  `/connexion`, `/inscription`, `/mot-de-passe-oublie`, `/reinitialiser/[token]`, `/certificats/[code]`, pages légales.
- Étudiant (connecté) : `/tableau-de-bord`, `/apprendre/[courseSlug]/[lessonSlug]` (lecteur de leçon), `/mes-cours`,
  `/mes-questions`, `/mes-notes`, `/mes-certificats`, `/revisions`, `/entrainement`, `/classement`, `/profil`, `/parametres`, `/rejoindre/[code]`.
- Enseignant : `/enseignant`, `/enseignant/cours`, `/enseignant/cours/[id]/...` (constructeur), `/enseignant/parcours`,
  `/enseignant/questions`, `/enseignant/classes`, …
- Admin : `/admin`, `/admin/utilisateurs`, `/admin/ecoles`, `/admin/parcours`, `/admin/cours`, `/admin/contenu`, …
- API : `/api/auth/[provider]`, `/api/auth/[provider]/callback`, autres route handlers sous `/api/...`.

## Contrats partagés (à lire avant de coder)

- `src/db/schema.ts` — tables et types (`User`, `Course`, `Lesson`, …). Rôles : `student | teacher | admin`.
- `src/lib/blocks/types.ts` — types de blocs de leçon (+ schémas zod).
- `src/lib/quiz/types.ts` — questions de quiz (7 types) et réponses.
- `src/lib/theme/types.ts` — tokens de design / branding école.
- `src/lib/auth/index.ts` — `getCurrentUser()`, `requireUser()`, `requireRole(...roles)`, `canManageCourse(user, courseId)`.
- `src/lib/ids.ts` — `newId()`, `newCode()`, `slugify()`.

## Conventions de code

- Server Components par défaut ; `"use client"` seulement si nécessaire (interactivité).
- Mutations via **Server Actions** (`"use server"`, fichiers `actions.ts` à côté des pages ou dans `src/lib/<domaine>/actions.ts`).
  Chaque action : (1) authentifie (`requireUser`/`requireRole`), (2) **autorise** (propriété de la ressource), (3) valide avec zod,
  (4) `revalidatePath` au besoin. Ne jamais faire confiance à un id/role venant du client.
- Accès base : `import { db } from "@/db"` + `import * as s from "@/db/schema"` (ou imports nommés). Générer les ids avec `newId()`.
- Tout le texte d'interface est en **français** (vouvoiement, ton chaleureux et direct). Dates au format français.
- Styles : classes Tailwind **basées sur les tokens** uniquement — jamais de couleur en dur.
  Couleurs : `bg-bg bg-subtle bg-surface bg-surface-2 text-fg text-muted text-faint border-border border-border-strong
  bg-primary hover:bg-primary-hover text-primary-fg bg-primary-soft text-primary bg-accent text-accent-fg bg-accent-soft
  (success|warning|danger|info)(-soft)? ring-ring`. Rayons : `rounded-sm rounded-md rounded-lg rounded-full`.
  Ombres : `shadow-sm shadow-md shadow-lg`. Polices : `font-display font-body font-mono`.
- Accessibilité : HTML sémantique, labels, focus visibles, contrastes AA, navigation clavier.
- Markdown utilisateur : toujours rendu via le composant `Markdown` du projet (jamais `dangerouslySetInnerHTML` sur une entrée brute).
- Pas de nouvelle dépendance npm sans nécessité réelle (préférer ce qui est déjà installé).

## Commandes

```
npm run dev              # serveur de dev (http://localhost:3000)
npm run typecheck        # tsc --noEmit
npm run lint
npm run test             # vitest (tests/unit)
npm run test:e2e         # playwright (tests/e2e) contre le serveur de dev
npm run db:push          # applique src/db/schema.ts à la base locale
npm run db:seed          # comptes de démo + réglages
npm run content:validate # valide content/
npm run content:sync     # importe content/ en base
```

Comptes de démo (après `db:seed`) : `admin@example.com`, `prof@example.com`, `etudiant@example.com` — mot de passe `demo1234`.

## Règles pour les agents travaillant en parallèle

- **Aucune commande git** (ni add, ni commit, ni stash, ni checkout) : l'orchestrateur s'en charge.
- Restez dans le **périmètre de fichiers** indiqué dans votre mission. Si vous devez toucher un fichier partagé
  (schema.ts, globals.css, layout racine, types de contrat), faites un ajout **minimal et rétro-compatible** et signalez-le dans votre rapport.
- Modification de `src/db/schema.ts` : ajouts uniquement (nouvelles tables/colonnes nullable ou avec défaut), puis `npm run db:push`.
- **Ne lancez pas `next build`** ni un second `next dev` : un serveur de dev partagé tourne sur **http://localhost:3000**
  (s'il ne répond pas, attendez 30 s et réessayez ; ne le tuez jamais). Vérifiez votre travail avec `npm run typecheck`
  (ne corrigez que les erreurs de VOS fichiers ; les erreurs dans les fichiers d'autres agents en cours d'écriture sont à ignorer)
  et en testant réellement vos pages (curl, ou Playwright : `require('playwright')`, `chromium.launch()`).
- Écrivez du code complet et fonctionnel : pas de TODO, pas de données factices en dur à la place de vraies requêtes.
- Rapport final : fichiers créés/modifiés, ce qui a été vérifié et comment, limites connues.
