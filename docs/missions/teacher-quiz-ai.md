# Mission : éditeur de quiz, assistant IA (génération itérative), boîte de réception des questions, quiz à la volée, tuteur IA

## Périmètre de fichiers
`src/lib/ai/**`, `src/app/api/ai/**`, `src/app/enseignant/cours/[id]/quiz/**`, `src/app/enseignant/questions/**`,
`src/components/quiz-editor/**`, `src/components/ai/**`, `src/app/(app)/entrainement/**`.

## À construire
1. **Couche IA** `src/lib/ai/` (chargez d'abord la compétence `claude-api` avec l'outil Skill pour connaître les modèles,
   les sorties structurées et les bonnes pratiques actuelles du SDK `@anthropic-ai/sdk`, déjà installé) :
   - abstraction de fournisseur : `generateObject({system, messages, schema (zod), maxTokens})`, `streamText({system, messages})` ;
   - fournisseur **Anthropic** (défaut dès que `ANTHROPIC_API_KEY` est défini ; modèle par défaut = recommandation actuelle
     de la compétence, surchargeable par `AI_MODEL`) ;
   - fournisseur **compatible OpenAI** optionnel (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`) par simple `fetch`, pour permettre
     l'usage de paliers gratuits (Mistral, Groq, Gemini en mode compatible…) ;
   - fournisseur **hors-ligne de secours** (aucune clé) : générateur déterministe qui fabrique des questions plausibles à partir
     du contenu des leçons (termes en gras/définitions → QCM et texte court, affirmations → vrai/faux, listes ordonnées →
     remise en ordre, blocs de code → « que affiche ce code ? » seulement si la sortie est fournie) et pioche dans la banque
     de questions existante du cours. L'interface indique clairement « Mode démonstration (sans IA) ».
   - validation stricte des sorties avec `questionSchema` (réparation/relance si invalide), journalisation dans `ai_generations`
     (messages, résultat, jetons), **quotas** par utilisateur et par jour (réglages `siteSettings.ai`, défauts raisonnables),
     aucune clé exposée au client.
2. **Éditeur de quiz** `/enseignant/cours/[id]/quiz` (liste des quiz du cours, création) et `/enseignant/cours/[id]/quiz/[quizId]` :
   réglages (titre, description, type practice/graded/final, seuil de réussite, mélange, tentatives max, temps limité,
   mode de correction, statut), liste de questions (réordonner par glisser-déposer, dupliquer, supprimer), formulaires
   complets pour les **7 types** de questions (`src/lib/quiz/types.ts`) avec validation (ex. un seul choix correct en
   `single`), explication et feedback par choix, difficulté, tags ; **aperçu étudiant** jouable (`QuizPlayer`) ; import/export
   JSON ; rattachement à une leçon (ajoute un bloc `quiz` en fin de leçon si absent) ; statistiques des tentatives
   (score moyen, taux de réussite par question). Autorisations : `canManageCourse`.
3. **Assistant IA de création de quiz** (panneau latéral de l'éditeur de quiz) — l'enseignant peut créer son quiz
   entièrement à la main OU se faire aider et **itérer** :
   - source : tout le cours, un module, des leçons choisies, ou un texte collé ;
   - paramètres : nombre de questions, types souhaités, répartition de difficulté, niveau visé (mémorisation / compréhension /
     application), consigne libre ;
   - l'IA renvoie des **propositions** sous forme de cartes : Accepter / Rejeter / Modifier en ligne /
     « Régénérer cette question » / « Plus difficile » / « Plus facile » / « Reformuler » / « Améliorer les distracteurs » ;
   - **itération globale** par message libre (« ajoute 3 questions sur les boucles », « remplace les vrai/faux par des QCM »,
     « évite les questions de pure mémorisation »), l'historique de la conversation est conservé (table `ai_generations`)
     et l'IA tient compte des questions déjà acceptées/rejetées pour ne pas se répéter ;
   - les questions acceptées s'ajoutent au quiz ; indicateur de progression pendant la génération ; erreurs gérées proprement.
4. **Boîte de réception des questions** `/enseignant/questions` : toutes les questions de mes cours, filtres (cours, statut,
   visibilité, sans réponse), réponse en Markdown avec aperçu, accepter une réponse, épingler, clôturer,
   **« Promouvoir en FAQ »** (crée une entrée `faqs` avec `sourceQuestionId`, modifiable avant publication ; les questions
   privées sont anonymisées/reformulées par l'enseignant), bouton **« Suggérer une réponse (IA) »** (brouillon fondé sur le
   contenu de la leçon, que l'enseignant relit et modifie). Notification à l'étudiant quand on lui répond.
5. **Quiz à la volée** `/entrainement` (étudiant) : choisir un cours suivi (ou « mes points faibles » d'après les questions
   ratées), le nombre de questions et la difficulté → quiz généré à la volée (IA si disponible, sinon tirage aléatoire
   dans la banque de questions du cours + générateur hors-ligne), joué avec `QuizPlayer` en correction immédiate ;
   résultat enregistré (`ai_generations` kind `practice`) ; « Rejouer avec de nouvelles questions ».
6. **Tuteur IA** : composant `<AiTutor courseId lessonId />` (`src/components/ai/ai-tutor.tsx`) — panneau de discussion
   ancré sur le contenu de la leçon (réponses en streaming via `/api/ai/tutor`, ton socratique, en français, ne donne pas
   directement la solution des exercices, cite la section de la leçon concernée), quotas, masqué si aucun fournisseur d'IA
   réel n'est configuré. (Il sera monté dans le lecteur de leçon par l'intégrateur.)

## Vérification attendue
Sans clé API (mode hors-ligne) : générer, itérer, accepter des questions, publier le quiz, le jouer comme étudiant ;
tester chaque type de question dans l'éditeur ; boîte de réception : répondre, promouvoir en FAQ ; `/entrainement`.
Si `ANTHROPIC_API_KEY` est présent dans l'environnement, tester aussi le vrai fournisseur. Tests vitest du générateur
hors-ligne et de la validation/réparation des sorties. Playwright réel (desktop + 390 px, clair + sombre).
