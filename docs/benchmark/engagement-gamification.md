# Benchmark : engagement, gamification, évaluation et social learning

Date : 2026-12-11. Méthode : 12 recherches web. Les pages officielles n'ont pas toutes été lues en entier, et les chiffres de prix ou de seuils sont à revérifier avant de s'y fier.

## 1. Duolingo
- Positionnement : apprentissage de langues en micro-sessions, avec la rétention comme moteur du produit.
- Apprenant :
  - Streaks avec gel de série : jusqu'à 2 « streak freeze » équipables, achetés en gemmes.
  - XP gagnés par leçon, histoire ou pratique, avec boosts (défis chronométrés, double XP le week-end).
  - Ligues hebdomadaires de Bronze à Diamant : les meilleurs en XP montent. La participation est mise en pause après une longue inactivité.
  - Évènement de récupération de série (juin 2026) : 3 leçons d'affilée pour regagner une série de 30 jours ou plus perdue.
- Enseignant : peu de fonctions directes (Duolingo for Schools, non vérifié ici).
- Idées à reprendre : streak et gel de série, ligues hebdomadaires par cohorte, mise en pause automatique en cas d'inactivité, rattrapage de série.
- Sources :
  - https://blog.duolingo.com/how-duolingo-streak-builds-habit
  - https://blog.duolingo.com/duolingo-leagues-leaderboards/
  - https://blog.duolingo.com/tips-for-maintaining-streak

## 2. Brilliant
- Positionnement : STEM et informatique « learn by doing », sans vidéo, avec tout en interactif.
- Apprenant :
  - Plus de 40 cours (maths, sciences, informatique, programmation, IA), terminables en 2 à 6 semaines à raison de 15 minutes par jour.
  - Streaks, objectifs quotidiens, sessions de pratique de 2 minutes.
  - Gratuit : une leçon par jour. Premium : illimité et tuteur IA (Koji).
- Idées à reprendre : leçons courtes entièrement interactives, objectif quotidien modulable (2 minutes), tuteur IA dans la leçon.
- Sources :
  - https://brilliant.org/premium/
  - https://brilliant.org/cs/
  - https://brilliant.org/llms.txt

## 3. Kahoot
- Positionnement : quiz de classe en direct, ludiques, en groupe.
- Apprenant : jeu en direct avec score à la vitesse.
- Enseignant :
  - Génération IA d'un kahoot à partir d'un sujet, d'une URL ou d'un fichier (dès l'offre Bronze). Les offres supérieures ajoutent présentations, tests d'entraînement IA et solutions pas à pas.
  - Types de questions premium : épingle sur image, échelle, réponse libre.
  - Rapports standard par participant et par question. Les rapports avancés suivent les progrès dans le temps.
- Admin : offres écoles et enseignement supérieur, avec des prix qui varient selon les pages.
- Idées à reprendre : génération de quiz par IA depuis un sujet, une URL ou un document, rapports par question, types de questions variés.
- Source : https://kahoot.com/schools/pricing/ ; https://kahoot.com/kahoot-plus/

## 4. Wooclap
- Positionnement : interaction en cours, notamment dans le supérieur.
- Apprenant : participation en direct depuis son téléphone.
- Enseignant :
  - Plus de 20 types de questions (QCM, nuage de mots, appariement, texte à trous, étiqueter une image, mode compétition).
  - Génération IA depuis un sujet ou des slides.
  - Synchronisation des notes avec l'LMS (Moodle, Canvas, Blackboard) via LTI 1.3.
- Admin : SSO SAML et participants illimités sur l'offre haute.
- Idées à reprendre : large catalogue de types de questions, export des notes vers un LMS (LTI).
- Sources :
  - https://www.wooclap.com/en/features/questions/
  - https://www.wooclap.com/en/moodle/

## 5. Mentimeter et Klaxoon
- Mentimeter :
  - Sondages et interaction (choix multiple, nuage de mots, classement, échelles, questions ouvertes, Q&A, pin-on-image, Quiz Competition avec points à la vitesse et à la justesse).
  - Gratuit limité (anciennement 2 types de questions par présentation, à confirmer).
- Klaxoon :
  - Board collaboratif avec modules Brainstorm, Challenge et Quiz, vote par points, minuteur, Sync Board pour guider l'attention.
  - Nouvelle expérience Board en mars 2026, la marque devenant « Klaxoon by Wrike ».
  - Courbe d'apprentissage jugée raide par certains utilisateurs.
- Idées à reprendre : Q&A anonyme et votes dans un cours, vote par points, minuteur de session.
- Sources :
  - https://www.york.ac.uk/it-services/tools/mentimeter/
  - https://qmul.ac.uk/technology-enhanced-learning-team/telt-magazine/items/mentimeter---better-questions-better-learning.html
  - https://klaxoon.com/board
  - https://help.klaxoon.com/hc/en-us/articles/30958243227410

## 6. Anki (répétition espacée)
- Positionnement : cartes mémoire open source avec planification espacée.
- Apprenant :
  - Scheduler FSRS optionnel depuis la version 23.10, basé sur le modèle DSR (difficulté, stabilité, récupérabilité).
  - On choisit un taux de rétention cible : plus il est élevé, plus il y a de révisions.
  - L'optimiseur ajuste les paramètres sur l'historique personnel de révisions.
- Idées à reprendre : révisions planifiées par FSRS (une implémentation open source existe), rétention cible réglable, quota quotidien de révisions.
- Sources :
  - https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm
  - https://github.com/open-spaced-repetition/fsrs4anki

## 7. Quizlet
- Positionnement : cartes et révisions grand public.
- Apprenant :
  - Modes Flashcards, Learn (adaptatif), Test (généré, formats mélangés), Match (jeu chronométré avec meilleurs scores), Q-Chat. Gravity a été retiré.
  - Modèle freemium : nombre de tours de Learn limité par set, un test d'entraînement par set pour les non-abonnés.
- Idées à reprendre : mode Learn adaptatif, test généré automatiquement, mini-jeu Match chronométré.
- Sources :
  - https://help.quizlet.com/hc/en-au/articles/360030841732-Studying-on-Quizlet
  - https://www.techlearning.com/how-to/what-is-quizlet-and-how-can-i-teach-with-it

## 8. Q&A : Piazza, Ed Discussion, Udemy
- Piazza :
  - Endossement des réponses par l'enseignant.
  - Messages privés entre l'étudiant et l'équipe pédagogique, convertibles en post public anonyme.
  - Anonymat configurable : vis-à-vis des camarades seulement, ou de tous.
  - Édition collaborative de style wiki. Pas d'évaluation formelle.
- Ed Discussion :
  - Ruban bleu pour les fils endossés par l'équipe.
  - Posts privés ou anonymes, épinglés ou en megathread.
  - Cœurs d'accord, privés (sans identité).
- Udemy Q&A :
  - « Top Answer » marquée seulement par l'enseignant ou l'auteur de la question.
  - Votes des apprenants, tri par votes, « questions à la une », tableau de bord Q&A de l'instructeur.
  - Brouillon de réponse par IA entraînée sur le cours et les Q&A passées, relu par l'enseignant (bêta).
- Idées à reprendre : question publique ou privée, conversion privé vers public anonymisé, réponse validée par l'enseignant, promotion en FAQ (équivalent des « questions à la une »), brouillon IA à valider.
- Sources :
  - https://kb.wisc.edu/instructional-resources/page.php?id=30502
  - https://teachingcommons.stanford.edu/opportunities/ed-discussion
  - https://support.udemy.com/hc/articles/229606328
  - https://teach.udemy.com/?p=32928

## 9. Open Badges et Credly
- Positionnement : crédentiels numériques vérifiables.
- Fonctions :
  - Open Badges 3.0 (1EdTech) aligné sur les Verifiable Credentials du W3C, donc vérifiable cryptographiquement. Guide de certification v1.3 daté de décembre 2025.
  - Credly permet depuis octobre 2024 d'importer et vérifier des badges OB 2.0 ou 3.0 émis ailleurs.
  - Émission automatique à l'atteinte de critères, via les « Pathways » de Credly.
- Idées à reprendre : page publique de certificat avec code (déjà prévue en `/certificats/[code]`), export au format Open Badges 3.0, émission automatique en fin de cours ou de parcours.
- Sources :
  - https://www.imsglobal.org/spec/ob/v3p0
  - https://learn.credly.com/blog/credly-supports-open-badge-3.0
  - https://info.credly.com/product/open-badge-3.0

## 10. CodeCombat
- Positionnement : apprendre à coder en jouant, avec un volet scolaire.
- Enseignant :
  - Tableau de bord avec classes, inscription, suivi de progression, plans de leçon et slides.
  - Comparaison de la solution d'un élève avec la solution suggérée.
  - Verrouiller, sauter ou rendre optionnels certains niveaux.
  - Rapport de résultats.
  - Synchronisation Google Classroom.
  - Indices IA.
- Apprenant : AI League (compétition de type esport) accessible depuis le tableau de bord.
- Idées à reprendre : classes avec contrôle des niveaux, comparaison avec la solution de référence, tournois.
- Sources :
  - https://codecombat.zendesk.com/hc/en-us/articles/13978261144727-How-to-Navigate-CodeCombat-s-Teacher-Toolkit
  - https://blog.codecombat.com/product-update-new-teacher-dashboard-ai-hints-more

## 11. Mini-jeux pour le code
Les descriptions ci-dessous viennent de listes récapitulatives, pas des sites officiels.

| Jeu | Sujet | Mécanique | Reprise possible |
|---|---|---|---|
| Flexbox Froggy | Flexbox | 24 niveaux, on place des grenouilles sur des nénuphars | Éditeur de CSS avec aperçu et validation visuelle |
| CSS Diner | Sélecteurs CSS | Désigner des assiettes avec un sélecteur | Idem, validation par sélecteur |
| SQL Murder Mystery | SQL | Enquête policière résolue par requêtes (clés, jointures, agrégats, jokers) | Bac à sable SQL narratif |
| Regex Crossword | Regex | Mots croisés dont les indices sont des regex | Grille de validation de regex |
| Vim Adventures | Vim | RPG, seuls les 3 premiers niveaux sont gratuits | Déblocage progressif |
| Human Resource Machine | Algorithmique | Programmation visuelle, vendu 14,99 $ | Mini-langage visuel |

- Sources :
  - https://www.freecodecamp.org/news/12-free-coding-games-to-learn-programming-for-beginners/
  - https://builtin.com/software-engineering-perspectives/programming-games
  - https://spin.atomicobject.com/fun-learning-tools/

## 12. Synthèse pour Online Academy
1. Boucle d'engagement : XP, streak avec gel et rattrapage, objectif quotidien, ligue hebdomadaire par cohorte ou classe, et pause automatique en cas d'inactivité.
2. Révisions : planificateur FSRS (ou SM-2 en repli) pour les questions de quiz échouées ou réussies de justesse.
3. Évaluation : types de questions variés (les 7 types du contrat), rapports par question, génération de quiz par IA depuis un document, avec relecture par l'enseignant.
4. Q&A : question publique ou privée, anonymat, réponse validée par l'enseignant, votes, promotion en FAQ, brouillon IA à valider.
5. Certificats : code de vérification public, export Open Badges 3.0, émission automatique en fin de cours ou de parcours.
6. Mini-jeux : un bac à sable par jeu (CSS, SQL, regex) branché sur les blocs de leçon.
7. Enseignant : tableau de bord de classe avec progression, contrôle de l'ordre des niveaux, comparaison à la solution de référence.
8. Risques et limites :
  - Les streaks et ligues peuvent provoquer de l'anxiété : prévoir un mode sobre désactivable.
  - Les prix et les limites des offres citées sont à vérifier.
  - Pas de lecture directe des pages officielles Mentimeter, Klaxoon et des jeux : informations de seconde main.
