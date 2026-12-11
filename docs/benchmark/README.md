# Benchmark — synthèse

Synthèse de six rapports détaillés : [marketplaces-mooc](marketplaces-mooc.md), [creator-saas](creator-saas.md), [lms-academic-corporate](lms-academic-corporate.md), [tech-interactive](tech-interactive.md), [ai-features](ai-features.md), [engagement-gamification](engagement-gamification.md). Le plan d'action est dans [backlog.md](backlog.md).

Niveau de preuve : plusieurs sites (Udemy, Domestika, MasterClass, centres d'aide Coursera, edX, Skillshare) ont refusé la lecture directe ; leurs fiches reposent sur des résumés et des sources tierces. Les prix et limites d'offres sont à revérifier avant toute décision.

Notre contexte : formation en informatique en français, hébergement gratuit (Vercel Hobby + Turso), peu d'enseignants, cours réutilisés et « brandés » pour plusieurs écoles.

## 1. Matrice fonctionnalités × plateformes

Légende : ● présent et bien exécuté, ◐ partiel ou payant/limité, ○ absent ou non documenté. Lecture indicative, établie à partir des rapports.

| Fonctionnalité | Udemy | Coursera | Open edX/FUN | OpenClassr. | Thinkific | LearnWorlds | Moodle | Canvas | 360Learning | TalentLMS | Codecademy | Boot.dev | Khan | freeCodeCamp |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Éditeur par blocs | ◐ | ◐ | ● | ○ | ● | ● | ◐ | ◐ | ● | ◐ | ○ | ○ | ○ | ○ |
| Réutilisation de cours / sync | ○ | ◐ | ● | ○ | ◐ | ◐ | ◐ | ● | ◐ | ◐ | ○ | ○ | ○ | ○ |
| Branding multi-école | ○ | ◐ | ● | ○ | ● | ● | ● | ◐ | ◐ | ● | ○ | ○ | ○ | ○ |
| Quiz multi-types + banque | ◐ | ◐ | ● | ◐ | ● | ● | ● | ● | ● | ◐ | ◐ | ◐ | ● | ◐ |
| Génération IA de quiz relue | ◐ | ● | ● | ○ | ● | ● | ◐ | ● | ● | ● | ○ | ○ | ● | ○ |
| Tuteur IA dans la leçon | ● | ● | ● | ○ | ● | ● | ◐ | ● | ● | ● | ● | ● | ● | ○ |
| Q&R par leçon | ● | ◐ | ● | ◐ | ● | ◐ | ● | ◐ | ● | ◐ | ○ | ○ | ○ | ◐ |
| Choix question publique/privée | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| Notes / signets | ● | ● | ● | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| Progression verrouillée / drip | ○ | ◐ | ● | ◐ | ● | ● | ● | ● | ◐ | ● | ◐ | ● | ◐ | ◐ |
| Certificat vérifiable | ◐ | ● | ● | ● | ◐ | ● | ● | ◐ | ◐ | ● | ● | ◐ | ○ | ● |
| Code exécutable / TP à tests | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ○ | ○ | ○ | ● | ● | ◐ | ● |
| Révision espacée | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ◐ | ○ | ○ | ◐ | ● | ○ | ○ |
| Gamification (série, XP, classement) | ○ | ◐ | ○ | ○ | ◐ | ◐ | ○ | ○ | ◐ | ● | ◐ | ● | ● | ◐ |
| Tableau de bord enseignant | ◐ | ● | ● | ● | ● | ● | ● | ● | ● | ● | ◐ | ○ | ● | ◐ |
| Rôles fins / audit | ◐ | ◐ | ● | ◐ | ● | ● | ● | ● | ● | ● | ◐ | ○ | ◐ | ○ |
| Conformité FR (Qualiopi, assiduité) | ○ | ○ | ◐ | ● | ○ | ○ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ |

Hors matrice, à retenir : Didask (granules courts, test de positionnement, espaces étanches), SchoolMaker (étape à valider, exports Qualiopi), Digiforma/Dendreo (traçabilité d'assiduité), Pix/Capytale (code de classe sans friction), Execute Program (révision espacée), Duolingo/Anki/Kahoot (engagement, FSRS, quiz en direct).

## 2. Les 15 enseignements clés

1. **L'IA est généralisée mais bornée et relue.** Partout : source, paramètres, brouillon éditable, validation humaine, publication. Aucune plateforme ne publie sans relecture ; Udemy refuse même les cours entièrement générés.
2. **La boucle d'itération est le vrai différenciateur.** La plupart génèrent un brouillon ; seuls LearnWorlds (résumé des changements, restauration) et Kahoot (plus difficile, régénérer une question) itèrent vraiment.
3. **Beaucoup d'outils se limitent au QCM** (Canvas, Open edX). Générer les 7 types de questions avec explication par réponse est un avantage pour nous.
4. **Open edX est la référence pour « un cours, plusieurs écoles »** : bibliothèques synchronisées avec aperçu des différences, jetons de design obligatoires pour le thème. Canvas Blueprint et TalentLMS Branches vont dans le même sens.
5. **Le branding se limite à logo, une couleur principale, une ou deux polices**, appliqué aussi aux certificats, e-mails et page de connexion. Aucun logo ni couleur dans le contenu du cours.
6. **Structure commune : cursus > cours > module > leçon > blocs.** La leçon est une page verticale de blocs ; 2 niveaux d'imbrication maximum sous le cours (Blackboard, Moodle).
7. **Les questions d'étudiants sont une donnée pédagogique.** Udemy les regroupe par thèmes et propose un brouillon IA étiqueté ; 360Learning ajoute votes, mention d'expert, résolution par lot. Personne ne propose le choix public/privé par question avec promotion en FAQ : place à prendre.
8. **Le lecteur de leçon gagnant** : sommaire latéral repliable avec coches, contenu centré, précédent/suivant permanent, bouton de fin collant, bouton « Reprendre », vérifications non notées intercalées.
9. **L'unité est courte et active** (environ 5 minutes, texte d'abord, vidéos très courtes). Les types d'activité sont nommés dans le sommaire (workshop, lab, révision, quiz, examen).
10. **Le tuteur IA est socratique et contextuel**, avec quotas explicites, désactivable, coupé pendant les évaluations, conversations lisibles par l'enseignant.
11. **La répétition espacée a le meilleur rapport valeur/effort** (Execute Program, Anki/FSRS) : intervalles croissants, demi-rétrogradation en cas d'échec.
12. **Gamification légère** : série avec gel, XP, objectif quotidien choisi, classement par classe. Prévoir un mode sobre ; éviter monnaies multiples et boutique.
13. **Le socle enseignant est court** : classe rejointe par code, affectation ciblée, qui a fait quoi, qui bloque, message ciblé « aux étudiants qui… ». La remise de travaux doit être native (fermeture de GitHub Classroom, arrêts de services gratuits).
14. **Gouvernance IA admin** : interrupteur par fonction et par cours (Moodle), plafonds d'usage (Chamilo, DataCamp), journal d'audit (Docebo), fournisseur configurable, mode dégradé sans IA (les fonctions IA deviennent payantes ailleurs).
15. **Marché français** : exports d'assiduité et de temps passé, attestation de réalisation, test de positionnement, satisfaction à chaud/froid (Qualiopi/CPF), hébergement UE, certificats vérifiables par lien public et QR code.

## 3. Patterns UX à reprendre

### Page cours (catalogue)
- Carte avec statut (ouvert, à venir, archivé), école, durée, niveau (FUN, Codecademy).
- Fiche : promesse, objectifs, prérequis, trio leçons/TP/quiz, programme en accordéon avec durées, enseignant, certificat (Udemy, Codecademy).
- Aperçu gratuit d'une leçon sans compte (Podia, DataCamp). Bouton « Reprendre » si inscrit.
- Habillage de l'école d'entrée ; page d'école listant ses parcours (Richie/FUN).

### Lecteur de leçon
- Trois zones : sommaire à gauche (repliable, position surlignée, coches), contenu central en blocs, outils à droite (notes, questions, tuteur IA) (Open edX, Moodle, Rise).
- En-tête permanent : type d'activité, niveau, durée, « leçon 3 sur 12 » (Educative).
- Pied collant : précédent / terminer et continuer / suivant (Teachable).
- Vérifications non notées intercalées, bloc « Continuer » qui masque la suite (Rise).
- Bouton « Poser une question » sur la leçon ou le bloc, choix public/privé, FAQ proposée avant envoi.
- Contenu verrouillé visible avec condition de déblocage (Skool, Moodle).

### Éditeur enseignant
- Éditeur par blocs avec « + » et bibliothèque par familles ; panneau latéral contextuel de réglages (Rise, Studio).
- Brouillon/publié, aperçu étudiant, checklist de publication avec seuils (Udemy, Maven).
- Menu « Générer avec l'IA » dans l'éditeur existant plutôt qu'un écran à part (Moodle).
- Peu de réglages visibles par défaut (anti-Moodle) ; gabarits pour garder une qualité homogène (360Learning).

### Q&R
- Public/privé à la saisie, anonymat en option (Piazza, Ed).
- Réponse endossée par l'enseignant, votes, question épinglée (Piazza, Udemy).
- Boîte de réception enseignant : filtres, brouillon de réponse IA étiqueté, résolution par lot, vue par thèmes (Udemy, 360Learning, Blackboard).
- Promotion d'une réponse en entrée de FAQ publique.

### Quiz assisté par IA
- Point d'entrée dans le constructeur : source (leçon par défaut), nombre, types, difficulté.
- Brouillon en cartes marquées « brouillon IA » ; par carte : modifier, régénérer, plus facile/plus difficile, rejeter ; global : régénérer, ajouter N.
- Consigne libre pour itérer, résumé des changements, annulation en un clic (LearnWorlds).
- Validation explicite avec rappel de responsabilité, puis versement en banque ; traçabilité « généré par IA, validé par X ».

### Dashboards
- Étudiant : reprendre, à faire ensuite, révisions dues, réponses reçues, série (Khan, Boot.dev).
- Enseignant : inactifs/bloqués, questions ouvertes, message ciblé, stats par question (Classroom, Canvas).
- Admin : écoles, rôles, complétion, usage IA, audit ; bascule de rôle dans l'en-tête (TalentLMS).

## 4. Ce qu'il ne faut PAS copier

- Excès de réglages par activité et formulaires longs (Moodle).
- Imbrication illimitée du contenu.
- IA limitée aux QCM, ou questions générées publiées sans banque relue.
- Tuteur IA qui donne la solution complète, ou actif pendant les évaluations.
- Fonctions IA indispensables qui deviennent payantes : prévoir un mode sans IA (Blackboard AVA, Canvas).
- Correction IA qui remplace tout recours humain (baisse de réussite au premier essai chez Coursera).
- Monnaies virtuelles, boutique, ligues anxiogènes sans mode sobre (Duolingo, Boot.dev).
- Modèle économique de place de marché, rémunération à la minute (Udemy, Skillshare) : hors sujet pour nous.
- Dépendance à un service tiers gratuit pour la remise de travaux (GitHub Classroom, Replit).
- Migration d'authentification sans plan de repli (panne d'une semaine rapportée chez FUN).
- Qualité inégale sans gabarits ni gouvernance de contenu (360Learning).
- Recherche mélangeant cours et leçons (MasterClass) ; absence d'analytique sur les nouvelles activités (Role Play Udemy).
