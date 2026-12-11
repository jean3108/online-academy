# Benchmark — Fonctionnalités IA dans l'e-learning (état fin 2026)

Méthode : 10 recherches web + lecture de pages officielles (docs Moodle, support Kahoot/Codecademy/DataCamp, blogs Coursera/Khan/Udemy/360Learning). Les points marqués « (à vérifier) » proviennent de sources tierces ou vendeur uniquement.

## 1. Synthèse transverse

1. **Pattern dominant de génération** : entrée (sujet / PDF / URL / notes / diapos / contenu de leçon) -> paramètres (niveau, nombre, types) -> brouillon éditable -> validation humaine -> publication. Le brouillon n'est jamais publié automatiquement (Nolej, Kahoot, Moodle, 360Learning).
2. **Itération enseignant <-> IA** : (a) régénérer le lot, (b) régénérer/modifier une question (« augmenter la difficulté » chez Kahoot), (c) édition manuelle, (d) affiner le plan avant génération (360Learning : itération sur le plan avant de générer le cours), (e) ajout de questions supplémentaires. L'enseignant reste responsable de l'exactitude (mention explicite chez Kahoot).
3. **Tuteurs IA socratiques** : Khanmigo, Boots (Boot.dev), Codecademy AI Learning Assistant évitent de donner la réponse ; le contexte (leçon, énoncé, code) est injecté automatiquement.
4. **Gouvernance admin** : placements/actions activables (Moodle), politique d'usage à accepter à la première utilisation, choix du fournisseur LLM (OpenAI, Azure, Ollama), contrôle par cours/activité (Moodle 5.1).
5. **Monétisation** : l'IA est un levier de palier payant (Kahoot Gold/360, Wooclap payant, Codecademy Plus/Pro, DataCamp crédits « AI Tutor », Kajabi payant). Gratuit pour enseignants chez Khanmigo.
6. **Export/interop** : Google Forms (Khanmigo), SCORM/xAPI/H5P (Nolej).

## 2. Plateformes

### Khanmigo / Khan Academy
- Positionnement : tuteur IA + assistant enseignant, gratuit pour les enseignants.
- Apprenant : tuteur socratique, pas de réponse directe.
- Enseignant : hub de 25+ activités : plan de leçon, accroche, objectifs, Question Generator (niveau, jusqu'à 10 questions, jusqu'à 4 500 mots de texte source), QCM, Exit Ticket ; export Google Forms ; conseil de demander la clé de réponses. Un post Google d'août 2026 évoque de nouveaux outils (non détaillés).
- Idées : outils orientés « mécompréhensions » ; export vers outils existants.
- Sources : blog.khanacademy.org/khanmigo-features/ ; support.khanacademy.org (What teacher tools are available on Khanmigo) ; Khanmigo for Teachers Quick Guide.

### Coursera (Coach, Course Builder)
- Positionnement : MOOC + assistant IA intégré.
- Apprenant : Coach (chat contextuel, résumés, aide aux devoirs, retours sur travaux). Enseignant/partenaire : Course Builder génère structure, lectures, devoirs, glossaires à partir de quelques entrées ; capacités permettant aux éducateurs de configurer Coach pour de l'instruction interactive personnalisée.
- Sources : blog.coursera.org (announcing-ai-powered-capabilities...coursera-coach ; new-products-tools-and-features-2023).

### Udemy
- Apprenant : AI Assistant (Q&R sur le cours), Role Play (simulation de conversation, mai 2025). Instructeur : programme GenAI (rémunération à la minute d'usage de l'AI Assistant), génération d'explications de tests et d'exercices de code, « Create with AI » pour scénarios Role Play (jusqu'à 3 questions de cadrage). Admin : Role Play Enhanced (avatars, Studio) en option entreprise. Pas d'assistant de création de cours complet trouvé.
- Sources : teach.udemy.com/genai-program/ ; about.udemy.com (Supercharging Instructors) ; business-support.udemy.com.

### LearnWorlds
- Créateur : plan de cours en <1 min, cours complet depuis sujet/public/objectifs (brief, plan, activités), génération de quiz depuis le contenu de la leçon (QCM, vrai/faux, ouvertes), builders eBook/évaluation. Critique : surtout textuel.
- Sources : learnworlds.com/ai-course-creator ; support.learnworlds.com.

### Kajabi
- Content Assistant dans le course builder (plan de cours, payant) ; assistant conversationnel (beta) pour contenus marketing. Positionnement vente/coach, peu pédagogique.

### Moodle (sous-système IA 4.5 -> 5.x)
- Admin : Administration > Général > IA ; placements désactivés par défaut ; fournisseurs OpenAI, Azure, Ollama ; capacités par rôle ; politique d'usage à accepter ; 5.1 : bascule par cours/activité (selon doc 5.1 relevée, à vérifier).
- Enseignant : générer texte/image dans l'éditeur (icône ou menu Insérer). Apprenant : Résumer / Expliquer le texte d'une page de cours.
- Source : docs.moodle.org/500/en/AI_placements ; /501/en/AI_tools ; /500/en/AI_subsystem.

### Kahoot
- Enseignant : générateur depuis sujet, PDF, notes manuscrites, pages web, vidéo, Wikipédia, Google Slides synchronisés ; niveau de compétence ; types quiz/vrai-faux/curseur/réponse libre ; édition ensuite, ajout de médias ; Régénérer ; AI Assistant par question (« Augmenter la difficulté ») ; mode étude IA pour apprenants (sept. 2025). Paiement : Gold/360 Pro.
- Parcours : Nouveau kahoot -> Générateur IA -> source + niveau + nombre -> brouillon -> éditer/régénérer/augmenter difficulté -> publier.
- Sources : support.kahoot.com (How to generate a kahoot with AI ; How to use Kahoot! AI assistant) ; kahoot.com/ai-tools ; blog 2025/09/19.

### Wayground (ex-Quizizz)
- Générateur de quiz depuis sujet, URL, PDF, notes scannées (source tierce de district scolaire, à vérifier ; pas de doc officielle lue).

### Wooclap
- IA payante (essai 14 j, dès ~15 $/mois selon leur comparatif) : analyse documents/vidéos/texte, 20+ types de questions. Source vendeur : wooclap.com/en/blog/top-quiz-ia/.

### Nolej
- Documents/vidéos/audio -> activités H5P interactives (quiz, flashcards, glisser-déposer, glossaires) ; revue/édition/approbation avant usage ; plugin Moodle ; exports SCORM/xAPI/H5P. Évaluation UNIGE : complémentaire à H5P Smart Import, question de crédibilité académique.
- Sources : moodle.org/plugins/local_nolej ; unige.ch/formcont (Smart Learning).

### 360Learning
- AI Content Builder : cours interactif depuis documents et/ou prompt, itération sur le plan avant génération, résultat : plan, fiches, images, évaluations (listing tiers pour détails). Historique : QGen (questions générées).
- Sources : 360learning.com/product/authoring-tool ; /product/artificial-intelligence/ ; blog « Introducing QGen ».

### Quizlet
- Magic Notes : notes importées (jusqu'à 40 000 caractères) -> flashcards, tests ; nouveaux outils de pratique active fév. 2026.
- Sources : thejournal.com 2026/02/13 ; prnewswire (lancement) ; fortune.com.

### Duolingo Max
- Explication de ses erreurs, jeu de rôle conversationnel, parcours personnalisé (source : eWeek, secondaire ; page officielle non lue).

### Boot.dev (Boots)
- Tuteur socratique en mascotte, ne code pas à la place de l'élève, modèles OpenAI/Anthropic/Google ; code renvoyé seulement s'il a changé ; pénalité de jeu à l'usage (source tierce, à vérifier). Gamification forte.
- Sources : blog.boot.dev/news/bootdev-beat-2025-06 ; boot.dev/about.

### Codecademy
- AI Learning Assistant (GPT-4o) dans leçons, projets, articles : connaît cours, consignes et solution ; explications, vérification du code ; désactivable via menu Outils ; feedback IA sur réponses libres des parcours d'entretien ; illimité en Plus/Pro, accès limité en gratuit.
- Sources : help.codecademy.com (AI Features available on Codecademy) ; blog behind-the-build-ai-learning-assistant.

### DataCamp
- AI Tutor : cours dont chaque session est personnalisée, retours en temps réel, environnement de code interactif, crédits ; DataLab assistant (génère/corrige du code, discussion avec les données).
- Source : support.datacamp.com (Introducing the AI Tutor Experience).

## 3. Parcours UX d'itération enseignant <-> IA (synthèse recommandée)
1. Point d'entrée contextuel (« Générer avec l'IA » dans le constructeur de quiz/leçon).
2. Formulaire : source (texte de la leçon par défaut, PDF/URL), nombre, types, difficulté, langue.
3. Brouillon en liste de cartes, état « brouillon IA » visible, rien de publié.
4. Actions par carte : modifier, régénérer cette question, plus facile / plus difficile, supprimer, dupliquer ; actions globales : régénérer tout, ajouter N questions.
5. Valider (case ou « Tout accepter »), avec rappel de responsabilité sur l'exactitude, puis publier.
6. Traçabilité : marqueur « généré par IA, validé par X ».

## 4. Idées à reprendre pour Online Academy
- Générateur de quiz depuis le texte d'une leçon (LearnWorlds, Khanmigo), 7 types de questions, avec régénération par question et réglage de difficulté (Kahoot).
- Plan de cours IA affinable avant génération du contenu (360Learning, Coursera).
- Tuteur socratique contextuel (leçon + code courant), désactivable, quota par rôle (Boots, Codecademy, Khanmigo).
- Résumer/Expliquer sur page de leçon (Moodle).
- Admin : interrupteurs IA par fonction et par cours, politique d'usage à accepter, fournisseur configurable, suivi d'usage/coûts.
- Quiz à la volée + répétition espacée à partir des erreurs ; export Google Forms/H5P/SCORM en option.
- Feedback sur code : exécution de tests + explication IA sans solution complète.

## 5. Limites
Udemy, Wayground, Wooclap, Duolingo, Boot.dev, Kajabi : sources partiellement tierces ou vendeur. Aucune page officielle Quizlet/360Learning détaillée lue au-delà des résumés de recherche.
