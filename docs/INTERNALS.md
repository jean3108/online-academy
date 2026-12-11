# API internes disponibles (fondations)

Résumé de ce que les chantiers de fondation exposent. À lire avant de coder une page : réutilisez, ne dupliquez pas.
Voir aussi `src/components/ui/README.md` (kit UI) et `docs/CONTENT_FORMAT.md` (format de contenu).

## Socle visuel livré : thème par défaut clair/sombre (globals

- @/components/ui/* (voir src/components/ui/README.md) ; toast: import { toast } from '@/components/ui/toast' (toast.success/error/info)
- @/components/layout/app-shell: AppShell({space:'student'|'teacher'|'admin', user, children})
- @/components/layout/nav: PUBLIC_NAV, SPACE_NAV, spacesForRole, isActive
- @/lib/theme: THEME_PRESETS, deriveTheme, themeToCss, auditTokens ; @/lib/theme/brand: getActiveBrand(), BRAND_COOKIE, safeImageUrl
- GET /api/brand?ecole=<slug|none>&next=/chemin (none = refus explicite du branding, cookie oa_brand=none)
- @/lib/utils: cn, formatDate, formatRelative, pluralize, safeInternalPath
- Tailwind variant dark: basé sur [data-theme=dark]

Limites connues :
- Les polices Google (display/body/mono, et celles des préréglages) ne se chargent probablement pas dans le sandbox : les captures montrent les polices de repli ; non vérifié en réseau ouvert
- Aucune page n'existe sous /enseignant et /admin (404) : les layouts seront testés quand les autres agents ajouteront des pages
- /dev/design-system renvoie 404 en production (volontaire)
- Pages légales du footer (/mentions-legales, /confidentialite, /conditions) pointent vers des routes à créer par un autre agent
- Mode sombre sans JavaScript : thème clair par défaut (le script inline pose data-theme)
- La recherche de la barre supérieure envoie vers /cours?q=… (le support de q dépend de la page catalogue)
- Le dialogue de confirmation, le toast et les menus ne sont pas couverts par des tests automatisés, seulement par la vitrine

## L'authentification est complète et vérifiée en réel

- src/lib/auth/actions.ts : `logoutAction(): Promise<void>`, utilisable directement comme `<form action={logoutAction}>` ; elle redirige vers /connexion?message=deconnexion
- src/lib/auth/actions.ts : `loginAction`, `registerAction`, `requestPasswordResetAction`, `resetPasswordAction`, `changePasswordAction`, `updateProfileAction`, `unlinkOAuthAction`, `revokeSessionAction`, `logoutOtherSessionsAction`, `deleteAccountAction`
- src/lib/auth/index.ts (signatures inchangées) : `getCurrentUser`, `requireUser(next?)`, `requireRole`, `canManageCourse`, `getEnabledProviders`, `oauthStartPath`, `postLoginRedirect`, `safeNextPath`
- src/lib/auth/oauth.ts : `startOAuthFlow`, `handleOAuthCallback`
- src/lib/auth/messages.ts : `authErrorMessage(code)` / `authNoticeMessage(code)` pour afficher `?erreur=` et `?message=`
- src/app/(auth)/_components/fields.tsx : `Field`, `SubmitButton`, `Alert`, `inputClass`

Limites connues :
- `src/app/(app)/layout.tsx` (autre agent) appelle `requireUser()` sans chemin : un visiteur non connecté qui ouvre `/parametres` ou toute page de `(app)` arrive sur `/connexion` sans `next`. Il faudrait que ce layout transmette le chemin (via un `proxy.ts` ou un en-tête).
- Je n'ai pas adopté le kit `src/components/ui/*`, qui est apparu en fin de mission. Mes pages utilisent des composants locaux à base de tokens (`src/app/(auth)/_components/fields.tsx`) ; la page `/parametres` les importe aussi depuis `(auth)`. Une migration vers le kit est possible mais non nécessaire.
- Les flux Google, LinkedIn, Facebook et Apple n'ont pas pu être testés de bout en bout faute d'identifiants réels. Le code suit l'API arctic 3.7 (lue dans node_modules) et la logique de callback est exercée via le fournisseur dev.
- Les liens des CGU et de la politique de confidentialité pointent vers `/cgu` et `/confidentialite` : ces pages appartiennent à un autre périmètre.
- `tests/e2e/auth.spec.ts` suppose `baseURL=http://localhost:3000` et la base locale. Il n'y a pas de `playwright.config` dans le dépôt : j'ai lancé le test avec un fichier temporaire, supprimé depuis.
- Le seed écrase le mot de passe de `admin@example.com` avec `demo1234` hors production, même si `ADMIN_EMAIL` est identique.

## Le pipeline de contenu est fait de bout en bout : parseur, validateur, import en base, export, cours de démons

- src/lib/content/sync.ts : syncContent(options: { root?, force?, course?, dryRun?, database?, onProgress? }): Promise<SyncSummary> — SyncSummary = { items: SyncItem[], counts, issues, missingFromFiles, batches, durationMs, dryRun }
- src/lib/content/parse.ts : parseLesson(source: string, { file? }): { meta: LessonMeta | null, blocks: ContentBlock[], issues: ContentIssue[] }
- src/lib/content/load.ts : loadCourse(dir), loadAllContent(root?), loadSchool(abs), loadProgram(abs), defaultContentRoot()
- src/lib/content/validate.ts : validateContent(content, { course? }) => { issues, errors, warnings }, countWords(blocks)
- src/lib/content/serialize.ts : serializeLesson(meta, blocks), serializeCourse(course), toContentBlocks(blocks, quizzes), fenceFor(text)
- src/lib/content/types.ts : ContentIssue, formatIssue(issue), hasErrors(issues), PIPELINE_VERSION
- src/lib/content/schemas.ts : courseSchema, programSchema, schoolSchema, lessonMetaSchema, SLUG_RE
- Scripts npm : content:validate (--course, --json, --root, --quiet), content:sync (--force, --course, --dry-run, --root, --verbose), content:export -- <slug> (--out, --force)
- Contenu de démo : cours demo-tous-les-blocs, école ecole-demo, parcours demo-parcours (importés dans data/local.db)
- Convention de clé de quiz en base : <courseSlug>:<lessonSlug>:<blockId> ; bloc stocké { type:'quiz', id, quizId }

Limites connues :
- Les ids des blocs markdown, callout, mermaid et code run simple sont régénérés à chaque import (pas d'emplacement id: dans le fichier) ; les ids des autres blocs et des quiz sont conservés par l'export
- Les ids de questions et de choix de quiz sont basés sur la position (q1, c1) : il faut un id: explicite pour réordonner un quiz déjà publié (documenté dans CONTENT_FORMAT.md)
- Un bloc markdown créé dans l'application dont le texte contient une clôture ```quiz serait relu comme un vrai quiz après export puis import
- Les cours supprimés de content/ restent en base et sont seulement signalés (pas de --prune)
- Une transaction par cours (150 allers-retours pour 150 cours) ; non mesuré contre Turso en HTTP
- Les blocs spéciaux ne sont pas reconnus à l'intérieur d'un encadré ::: (ils y restent du simple code)
- npm run test global échoue sur tests/e2e/auth.spec.ts : vitest ramasse les specs Playwright, aucune configuration vitest ne les exclut (hors périmètre)

## Moteur de leçons complet et testé en vrai dans le navigateur (Playwright, sur http://localhost:3000/dev/blocs,

- src/components/blocks — `<BlockRenderer blocks={Block[]} context={LessonRenderContext} className? />` (composant serveur, Markdown et code colorés côté serveur)
- src/components/blocks — `<BlockRendererClient blocks context className? />` (même rendu pour les composants client, par exemple l'aperçu de l'éditeur enseignant)
- src/lib/learning/render-data.ts — `loadLessonRenderData(lesson: {id, courseId, blocks}, user: {id} | null, mode: 'learn'|'preview' = 'learn'): Promise<LessonRenderContext>`, `buildQuizRenderData(quiz, attempts, seed)`, `quizBlockIds(blocks)`
- src/lib/learning/preview.ts — `previewContext({courseId, lessonId, ...})` : contexte minimal en mode preview, sans quiz ni état (importable depuis le client)
- src/lib/learning/types.ts — `LessonRenderContext`, `QuizRenderData`, `QuizSubmitResult`, `ExerciseState`, `AttemptSummary`
- src/lib/learning/actions.ts ("use server") — `submitQuizAttempt(quizId, answers, durationSec?, options?: {preview?: boolean})`, `saveExerciseResult({lessonId, blockId, solved, code?})`, `reviewFlashcard({lessonId, blockId, index, rating: 'again'|'hard'|'good'|'easy'})`
- src/lib/learning/sm2.ts — `nextCardState(state, rating)`, `dueDate(from, days)`, `INITIAL_CARD_STATE`
- src/components/markdown — `<Markdown>{string}</Markdown>` (serveur, async), `<MarkdownClient>{string}</MarkdownClient>` (client), props `className?` et `inline?` ; `CodeBlock` et `CopyButton`. Le CSS `.oa-prose` est importé automatiquement avec KaTeX.
- src/components/quiz/quiz-player.tsx — `<QuizPlayer quiz={QuizRenderData} context={{mode}} />`
- src/components/playground — `Playground` (props language, code, setup?, filename?), `Exercise`, `CodeEditor` (chargé avec next/dynamic ssr:false), `HtmlPreview`, `useCodeRunner`
- src/lib/quiz/grade.ts — `gradeQuiz`, `gradeQuestion`, `sanitizeQuestionsForClient`, `seededShuffle`, `resolveFeedbackMode`, `resolvePassingScore`, `quizAnswersSchema`, `toScoreOnly`
- src/lib/highlight.ts — `highlightCode(code, lang)`, `languageLabel(lang)`
- src/components/blocks/url-safety.ts — `safeHttpUrl(url, {allowRelative?, httpsOnly?})`, `parseVideoUrl(url)`
- Pour tester : `npm run dev:seed-blocs` (insère le cours brouillon `dev-blocs` + 3 vrais quiz), puis ouvrir http://localhost:3000/dev/blocs

Limites connues :
- Le résultat des exercices et mini-jeux est calculé dans le navigateur (le code de l'étudiant s'exécute là) : saveExerciseResult sert à la progression, pas à la certification. Seuls les quiz notés sont corrigés côté serveur.
- La limite de temps d'un quiz n'est appliquée que côté navigateur : `durationSec` est fourni par le client et le serveur ne contrôle pas la durée réelle.
- En mode `preview`, les quiz brouillons sont chargés pour l'éditeur. L'action submitQuizAttempt accepte `{preview:true}` uniquement pour ceux qui gèrent le cours (canManageCourse). Dans ce cas rien n'est enregistré ni compté.
- Le contrôle d'accès « inscrit au cours » n'est pas fait dans mes actions : le lecteur de leçon doit le faire avant d'afficher BlockRenderer. Je filtre seulement par cours (les quiz d'une leçon doivent appartenir au même cours) et par statut publié.
- Exercice SQL : la comparaison se fait sur le dernier jeu de résultats (ordre ignoré sauf si la référence contient ORDER BY, noms de colonnes ignorés). Un exercice qui modifie les données (INSERT/UPDATE) n'est pas évaluable avec ce format de `tests`.
- Exercice JS : helpers `assert(cond, msg)` et `assertEquals(a, b, msg)` injectés. Exercice HTML : auto-évaluation uniquement, comme prévu.
- Le Markdown de MarkdownClient est coloré à la demande (Shiki chargé côté navigateur) : premier affichage brut puis coloré. Rendu visuellement identique ensuite.
- Pyodide, sql.js et le Markdown colorisé dépendent du CDN jsDelivr : hors-ligne, un message d'erreur propre invite à vérifier la connexion.
- Le worker est lancé depuis une URL `data:` après un `fetch` de /workers/*.js : à garder en tête si une CSP `worker-src` est ajoutée plus tard dans next.config.
- Les mini-jeux fill/match/parsons enregistrent `solved` côté client sans re-vérification serveur (comme les exercices).
- Vitest n'a pas d'alias `@/` configuré : mes tests utilisent des imports relatifs.
- Pas de tests Playwright automatisés dans tests/e2e : la vérification réelle a été faite par des scripts ponctuels (non conservés).
- Dépendances transitives importées directement (non déclarées dans package.json) : @lezer/highlight, @codemirror/view, @codemirror/state, @codemirror/language. Elles sont déjà installées via @uiw/react-codemirror.
- La page /dev/blocs renvoie notFound en production (NODE_ENV=production). Elle nécessite `npm run dev:seed-blocs` (cours `dev-blocs` en brouillon, invisible du catalogue).

## Règles d'intégration communes

- Comptes de démo : `admin@example.com`, `prof@example.com`, `etudiant@example.com` (mot de passe `demo1234`). Connexion rapide en test : fournisseur `dev` (`/api/auth/dev`) ou formulaire `/connexion`.
- Contenu de démo en base : cours `demo-tous-les-blocs`, école `ecole-demo`, parcours `demo-parcours` (`npm run content:sync`), cours brouillon `dev-blocs` (`npm run dev:seed-blocs`).
- Le contrôle d'accès « inscrit au cours » est à la charge de la page qui affiche `BlockRenderer` (lecteur de leçon).
- Les layouts `(app)`, `enseignant` et `admin` font déjà `requireUser` / `requireRole` + `AppShell` : une page ne remet pas de coquille, elle commence par `<PageHeader>`.
- Tests unitaires : `tests/unit/*.test.ts` (alias `@/` disponible). Tests e2e : `tests/e2e/*.spec.ts` (`npm run test:e2e`, config `playwright.config.ts`).
