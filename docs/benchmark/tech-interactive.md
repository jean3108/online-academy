# Benchmark fonctionnel — Plateformes interactives pour apprendre l'informatique

Date de l'étude : 10 décembre 2026.
Périmètre : Codecademy, DataCamp, Boot.dev, Scrimba, freeCodeCamp, Exercism, LeetCode, CodinGame, Educative, Frontend Masters (devenu Master.dev), Execute Program, Mimo, Sololearn, Brilliant, Khan Academy, Replit (ex-Teams for Education), GitHub Classroom, Jupyter / nbgrader / Colab, France-IOI, Pix, Castor informatique, Capytale.
Objectif : en tirer les fonctionnalités et les patterns UX à reprendre pour notre plateforme de formation en informatique (espaces étudiant / enseignant / admin, cursus composés de cours, éditeur par blocs, quiz assistés par IA, FAQ et questions publiques/privées, branding par école).

## Méthode et fiabilité des sources

- Sources primaires lues pendant cette session (10 décembre 2026) : pages tarifs, pages produit, FAQ, documentation et annonces officielles de chaque plateforme, soit en lecture directe, soit rendues avec un navigateur sans interface quand la page exigeait JavaScript. La liste complète est en fin de document.
- Sources secondaires : comparatifs et tests tiers datés 2026. Plusieurs sont édités par un concurrent (articles de Scrimba sur Codecademy et Boot.dev, article de DataCamp sur Codecademy Teams) : ils sont utilisés pour des faits précis et signalés.
- Limite importante : le quota de recherches web de la session a été épuisé après 12 recherches. La suite du travail repose sur la lecture directe des sites officiels, sans recherche complémentaire.
- Trois niveaux de confiance sont utilisés dans les fiches :
  - « vérifié » : lu sur une page officielle pendant la session ;
  - « tiers » : lu sur une source non officielle pendant la session ;
  - « connaissance antérieure » : fonctionnement connu de longue date mais non relu sur une source pendant cette session (aucun compte de test n'a été créé, donc la mise en page exacte des lecteurs de leçon derrière authentification n'a pas été observée).
- Pages non exploitables : le site principal de Khan Academy ne se chargeait pas dans le conteneur (seul le blog officiel a pu être lu), les pages LeetCode autres que la page d'abonnement sont derrière une vérification anti-robot, la page tarifs de Sololearn est masquée par un bandeau de cookies, l'article de Replit sur l'arrêt de Teams for Education n'est plus en ligne.

Trois faits de marché découverts pendant l'étude, à connaître avant de lire la suite :

1. GitHub Classroom a été définitivement fermé le 28 août 2026 (annonce du 26 mai 2026). GitHub renvoie vers Codio et Classroom 50.
2. Frontend Masters s'appelle désormais Master.dev (le domaine frontendmasters.com redirige ; la page d'accueil indique « Today, Frontend Masters becomes Master.dev »).
3. Les trois acteurs historiques du « apprendre à coder » ont basculé vers l'IA comme mode d'apprentissage et pas seulement comme assistant : Codecademy (« AI Builder », construction de prototypes en langage naturel avec crédits), DataCamp (« AI Tutor », ex-« AI Native ») et Brilliant (tuteur « Koji » sur un canevas partagé).

---

## 1. Tableau de synthèse

| Plateforme | Positionnement | Structure pédagogique | Format de leçon | Évaluation | IA | Outils enseignant / admin | Prix repère |
|---|---|---|---|---|---|---|---|
| Codecademy | Généraliste du code, B2C + équipes (Skillsoft) | Cours, skill paths, career paths, parcours de certification | Consigne à gauche, éditeur au centre, console ou aperçu à droite | Quiz, projets, évaluations, examens de certificat | Assistant d'apprentissage, AI Builder, simulateur d'entretien | Tableau de bord, affectation par personne ou groupe, rapports temps réel | Gratuit ; Plus 14,99 $/mois ; Pro 19,99 $/mois (annuel) ; Teams 25 $/siège/mois |
| DataCamp | Données et IA, forte offre entreprise | Cours en chapitres, career et skill tracks, tracks sur mesure | Vidéo courte puis exercices notés sur jeux de données | Tests de niveau, certifications chronométrées | AI Tutor, assistant DataLab, serveur MCP admin | Tableau de bord, licences, rapports, Skill Matrix, SSO, LTI, page co-brandée | Gratuit (1er chapitre) ; Premium 14 $/mois (annuel) |
| Boot.dev | Back-end et DevOps en mode jeu de rôle | 3 parcours linéaires d'environ 12 mois | Texte + éditeur, exécution et tests | Défis, correction de bug, quiz, entretiens simulés | Boots, tuteur socratique | Offres équipes et écoles (facturation centralisée) | 399 $/an ; démo gratuite des premiers chapitres |
| Scrimba | Front-end et full-stack par « scrims » | 4 parcours, 70+ cours | Screencast éditable : pause, le code de l'enseignant devient éditable | Défis dans le scrim, feedback instantané | Explainers (quota mensuel), Instant Feedback | Sièges transférables, création de cours internes avec « Explain » | Gratuit ; Pro 24,50 $/mois (annuel) |
| freeCodeCamp | Gratuit, associatif, open source | Certifications en modules | Workshops pas à pas, labs à tests, cours vidéo + QCM, révisions, quiz | Projets de certification + examen surveillé | Pas de tuteur IA mis en avant | Classroom (auto-hébergé) | Gratuit |
| Exercism | Pratique + mentorat bénévole, associatif | 85 tracks, exercices « concept » avec prérequis | Énoncé + éditeur en ligne ou CLI | Tests, analyse automatique, mentorat | Non mis en avant | Exercism for Teams | Gratuit |
| LeetCode | Préparation aux entretiens techniques | Problèmes, plans d'étude, cartes Explore | Énoncé + éditeur + juge | Juge automatique, concours, simulations | Ask Leet (agent) | Offre entreprise d'évaluation | Gratuit ; Premium 35 $/mois ou 159 $/an |
| CodinGame | Jeux de programmation compétitifs | Puzzles, arènes de bots, Clash of Code | IDE + visualisation de la partie | Tests, ligues, classements | Intégration d'agents de code | Clashs privés avec classement privé | Gratuit |
| Educative | Cours texte interactifs, entretiens | 500+ cours, skill paths, projets, cloud labs | Texte + widgets de code exécutables | Quiz, tests, évaluations | AI Tutor, Ask (surligner pour demander), entretiens simulés | Peu documenté publiquement | Abonnement annuel, 2 ans ou à vie |
| Master.dev (ex-Frontend Masters) | Ateliers vidéo experts | Learning paths avec cours optionnels | Lecteur vidéo avancé (notes, transcript, annotations) | Certificats de fin de cours | Non mis en avant | Sièges réaffectables, rapports, SSO, plans sur mesure | 39 $/mois ; équipes 24,50 $/siège/mois |
| Execute Program | Mémorisation par répétition espacée | Graphe de leçons à prérequis | Paragraphes courts + exemples de code à compléter | Révisions espacées auto-corrigées | Aucune | Équipes (sièges) | 39 $/mois ; 235 $/an |
| Mimo | Mobile d'abord, « Duolingo du code » | Parcours carrière, 1000+ leçons | Micro-exercices, projets guidés | Exercices, certificats | Tuteur IA, environnement de projet assisté | Aucun | Gratuit ; Pro 9,99 $/mois ; Max 24,99 $/mois (annuel) |
| Sololearn | Mobile, micro-leçons + communauté | Cours courts par langage | Leçon courte + quiz intégré | Quiz, certificats gratuits | Tutorat IA (offre MAX, tiers) | Aucun | Gratuit ; Pro payant |
| Brilliant | Maths et informatique par manipulation | Thèmes, plan adaptatif | Problèmes interactifs visuels | Évaluations de maîtrise | Koji, tuteur visuel | Tableau de bord classe, gratuit pour enseignants éligibles | Abonnement |
| Khan Academy | Gratuit, pédagogie de la maîtrise | Cours > unités > leçons > compétences | Vidéo, article, exercice avec indices | Maîtrise par compétence | Khanmigo (élève et enseignant) | Classes, import Google Classroom, missions, rapports, défis de classe | Gratuit ; Khanmigo payant pour les familles |
| Replit | Environnement de dev + agent IA | Pas de cursus | IDE cloud | Revue des rendus | Replit Agent | Groupes, devoirs, modèles, revue (offre éducation 2026) | Core 20 $/mois ; gratuit pour enseignants vérifiés |
| GitHub Classroom | Devoirs par dépôts Git (fermé en août 2026) | Classes > devoirs | Dépôt par élève | Tests automatiques, PR de feedback | — | Remplacé par Codio et Classroom 50 | — |
| Jupyter / nbgrader / Colab | Carnets exécutables | Notebooks | Cellules de texte et de code | nbgrader : notation auto + manuelle | Gemini dans Colab | nbgrader, JupyterHub | Gratuit |
| France-IOI | Algorithmique, gratuit, associatif | Parcours général et parcours lycée | Cours + problème + correction automatique | Juge automatique, concours | Aucune | Groupes et classes | Gratuit |
| Pix | Service public d'évaluation et certification | 16 compétences, parcours, campagnes | Épreuves en situation, adaptatives | Score en pix, niveaux, certification | Aucune | Pix Orga : campagnes, suivi, certificats | Gratuit |
| Castor informatique | Concours annuel de pensée informatique | 1 épreuve de 45 min | ~10 défis interactifs, 4 versions de difficulté | Score, diplômes | Aucune | Interface coordinateur | Gratuit |
| Capytale | Activités de code pour les classes (ministère) | Activités unitaires, bibliothèque partagée | Notebook, console Python, web, blocs… | Copies remontées, évaluées par l'enseignant | Aucune | Code de partage, suivi des copies, ENT | Gratuit |

---

## 2. Fiches détaillées

### 2.1 Codecademy

Positionnement : plateforme généraliste d'apprentissage du code, de la donnée, de la cybersécurité et de l'IA ; filiale de Skillsoft depuis 2022. Confiance : élevée sur les offres (pages officielles), moyenne sur l'interface de leçon (décrite par un concurrent et par connaissance antérieure).

Côté apprenant
- Trois niveaux de structure : cours, skill paths (courts), career paths (longs), plus des parcours de préparation aux certifications éditeurs (AWS, Microsoft, CompTIA, ISC2). Vérifié.
- Grille tarifaire lue sur la page officielle : Basic gratuit, Plus à 14,99 $/mois en annuel (29,99 $ en mensuel), Pro à 19,99 $/mois en annuel (39,99 $ en mensuel). Les skill paths commencent à Plus, les career paths et la préparation aux entretiens sont réservés à Pro.
- Rubriques de la grille, utiles comme taxonomie de fonctionnalités : « Structured learning », « Learn by building », « Land a job », « Prove your progress », « Learning essentials ».
- « AI Builder » : construire en langage naturel, leçons adaptatives, explications en temps réel, prototypes modifiables, avec un quota de crédits (standard, x3 en Plus, x6 en Pro). Vérifié.
- Preuves de progression : évaluations, certificats de fin de cours, projets de portfolio, suivi de compétences, certificats professionnels (après réussite de tous les examens d'un career path), défis de code.
- Pratique personnalisée par répétition espacée (Plus et Pro), fiches mémo, documentation, vidéos, espaces de travail dans le navigateur, applications mobiles.
- Emploi : préparation aux entretiens, simulateur d'entretien, vérificateur d'adéquation au poste (correspondance de compétences et conseils de CV).
- Nouvelles offres 2026 : cours en direct, bootcamps, coaching individuel ; un atelier offert par abonnement annuel.

Côté enseignant / créateur
- Pas de création de contenu par des tiers. Le contenu est produit en interne.

Côté administration (Codecademy Teams)
- 25 $ par siège et par mois en annuel, essai de 14 jours jusqu'à 10 personnes. Vérifié.
- Tableau de bord : accès, licences, suivi de progression ; sièges réaffectables ; gestion par individu ou par groupe.
- Affectation de contenu à une personne ou à un groupe, pour que plusieurs équipes suivent des parcours différents en même temps.
- Rapports en temps réel avec visualisation de la progression et de l'engagement, pour une ou plusieurs formations.
- SSO et intégrations LMS : la question figure dans la FAQ mais la page ne donne pas de réponse lisible.

Notes UX
- Lecteur de leçon en trois volets : consigne et étapes à gauche, éditeur au centre, console ou aperçu à droite ; un correcteur automatique valide chaque étape et fait avancer (source : comparatif Scrimba, concordant avec la connaissance antérieure).
- Page de cours : durée, nombre de leçons, de projets et de quiz (exemple « Learn JavaScript » : 15 h, 11 leçons, 12 projets, 9 quiz), nombre d'inscrits et note.
- Catalogue avec recherche instantanée (« Results will be updated as you type ») et quiz d'orientation (« Take our quiz to find what's best for you »).

Idées différenciantes
- Affichage systématique du trio « leçons / projets / quiz » sur chaque fiche de cours.
- Quiz d'orientation à l'entrée du catalogue.
- Répétition espacée comme fonctionnalité de plan payant.

### 2.2 DataCamp

Positionnement : plateforme spécialisée données et IA, avec l'offre entreprise la plus structurée du panel (« 80 % du Fortune 1000 », selon l'éditeur). Confiance : élevée.

Côté apprenant
- Format : vidéos courtes suivies d'exercices de code notés, sur de vrais jeux de données. Compte gratuit limité au premier chapitre de chaque cours. Vérifié.
- 810+ cours, career tracks et skill tracks, projets pas à pas, exercices de pratique courts, défis quotidiens de 5 minutes sur mobile.
- Tests de niveau inclus dans tous les plans, y compris gratuit.
- Certifications par examens chronométrés avec tâches pratiques ; profil professionnel et portfolio publics.
- Code-alongs en direct et compétitions.
- « AI Tutor » (ex-« AI Native », renommé à l'été 2026 selon le webinaire de feuille de route) : pratique construite selon le rôle, le niveau et les objectifs. En entreprise, quota de 10 heures de tuteur par siège (Teams) ou 20 (Enterprise), plafonnable par l'administrateur.
- DataLab : carnet de données avec assistant IA qui écrit et exécute du code vérifiable, connexions aux sources de données, partage de rapports.

Côté enseignant / créateur
- Tracks personnalisés et « cours privés utilisant vos données » pour les clients entreprise. Contenu sur mesure et formation animée par un instructeur en offre Enterprise.

Côté administration
- Tableau de bord, gestion de groupes, gestion et réaffectation des licences, rapports de performance d'équipe.
- Enterprise : Skill Matrix (niveaux de compétence par équipe), modèles de rapports personnalisables, journal d'activité, permissions avancées, export vers Power BI et Tableau.
- Authentification : SSO Google et Microsoft dès Teams, SAML 2.0 en Enterprise.
- Intégrations : connecteurs LMS/LXP (Degreed, Cornerstone, SAP, Workday, Docebo), LTI pour Canvas et Moodle, xAPI ; pas de SCORM.
- Page d'accueil co-brandée pour l'organisation (Enterprise).
- Serveur MCP permettant à un administrateur d'affecter des cours et de sortir des rapports d'adoption depuis un assistant IA (annoncé au troisième trimestre 2026 ; statut de livraison non confirmé).
- Prix : la page tarifs affiche 14 $/utilisateur/mois pour Teams (prix promotionnel), l'article de comparaison de DataCamp de novembre 2026 indique 27,50 $. Les deux chiffres coexistent.

Notes UX
- Découpage très fin : un exercice = une consigne courte, un éditeur, un bouton d'exécution et un bouton de soumission, avec des points d'expérience (connaissance antérieure).
- L'accès gratuit au premier chapitre sert d'essai sans friction.

Idées différenciantes
- Quota d'IA par siège, réglable par l'admin : modèle sain pour maîtriser les coûts.
- Skill Matrix : vue équipes x compétences.
- Page d'accueil co-brandée par organisation.
- Test de niveau en libre accès comme porte d'entrée.

### 2.3 Boot.dev

Positionnement : apprendre le back-end, le DevOps ou l'analyse de données « comme un jeu », avec un cursus linéaire. Confiance : élevée sur l'offre, moyenne sur le détail de la ludification.

Côté apprenant
- Trois parcours « du débutant à l'employable » : Backend, DevOps, Data Analyst, environ 12 mois à temps partiel. Le parcours linéaire supprime la question « que dois-je apprendre ensuite ? ». Vérifié.
- Cours avec nombre de leçons affiché (Python 179, Go 188, SQL 125, Git 75, Docker 43…).
- Types d'activité (page « Training Grounds ») : défi de code à écrire de zéro, correction de bug, entretien simulé conversationnel avec retour immédiat, quiz à choix multiples où chaque bonne réponse débloque la suivante et où une explication s'affiche en cas d'erreur.
- Défis adaptés au niveau, révision des sujets « au moment où un rappel est utile », possibilité de générer soi-même des variantes de défi.
- Ludification : XP, séries quotidiennes, quêtes, classement, guildes, univers narratif (« Lore »). Chiffres affichés : 1 408 125 étudiants, 61,6 millions de leçons terminées.
- Boots : tuteur IA qui applique la méthode socratique (il pose une question au lieu de donner la réponse). Un avis d'utilisateur mentionne que l'aide de Boots a « un prix » : l'aide se paie avec une monnaie du jeu (détail du système de monnaies : connaissance antérieure).
- Solutions de l'instructeur consultables par les membres ; certificats ; projets de portfolio.
- Mode gratuit : premiers chapitres pleinement interactifs, puis lecture seule (pas de validation, pas de quiz).

Côté enseignant / administration
- Pas de création de cours par des tiers. Offres organisations et écoles avec facturation centralisée, codes cadeaux. Pas de tableau de bord pédagogique documenté.

Prix : 399 $/an (page officielle) ; prix mensuel non affiché sur la page lue (59 $ selon des sources tierces). Remboursement sous 30 jours, tarification selon le pouvoir d'achat, réduction étudiante.

Notes UX
- Une seule colonne de progression : l'apprenant ne choisit pas, il avance.
- L'habillage (mascotte, monde fictif, vocabulaire de jeu de rôle) est cohérent du marketing jusqu'à la leçon.

Idées différenciantes
- Quiz « en chaîne » : débloquer la question suivante par une bonne réponse, explication immédiate en cas d'erreur.
- Type d'exercice « corrige le bug ».
- Tuteur socratique dont l'usage a un coût en jeu, ce qui incite à chercher d'abord.
- Mode lecture seule comme version gratuite.

### 2.4 Scrimba

Positionnement : cours front-end, full-stack et ingénierie IA dans un format propriétaire, le « scrim ». Confiance : élevée.

Côté apprenant
- Le scrim enregistre les événements de l'éditeur et non des pixels vidéo : en mettant en pause, le code de l'enseignant devient éditable sur place. Le lecteur vidéo est l'éditeur. Vérifié (article Scrimba).
- Défis intégrés au déroulé (140+ dans « Learn JavaScript », 9,4 h), projets concrets (jeu, extension de navigateur, application mobile).
- Quatre parcours avec durée affichée : Frontend 81,6 h (aligné sur le curriculum MDN), Fullstack 108,4 h, Backend 30,1 h, AI Engineer 11,4 h.
- Plan gratuit : cours d'introduction, premiers scrims de chaque cours Pro, 3 défis, 5 « Explainers ». Pro : 24,50 $/mois en annuel (294 $/an), défis illimités avec feedback instantané, 100 Explainers par mois, certificats, communauté Discord, sous-titres en plusieurs langues.
- Prix verrouillé à vie pour l'abonné, tarification selon le pays.

Côté enseignant / créateur
- Les enseignants sont nommés et mis en avant sur chaque cours.
- Offre équipes : « Explain » permet de transformer un savoir interne en cours (formation, intégration, conformité, produit), intégrables dans un LMS ou téléchargeables en vidéo.

Côté administration
- Tableau de bord de gestion des accès, sièges transférables, remises par volume, paiement sur facture. Pas de suivi de progression documenté.

Notes UX
- Sensation de programmation en binôme : aucune bascule entre « regarder » et « faire ».
- Quotas d'IA explicites dans la grille tarifaire (5 gratuits, 100 par mois).

Idées différenciantes
- Leçon rejouable et éditable (alternative légère : blocs de code éditables et exécutables au milieu du texte).
- Quota mensuel d'explications IA visible par l'étudiant.

### 2.5 freeCodeCamp

Positionnement : association à but non lucratif, cursus et certifications entièrement gratuits, code ouvert. Confiance : élevée.

Côté apprenant
- Refonte en cours : un cursus « Certified Full Stack Developer » regroupe l'essentiel, avec six certifications intermédiaires d'environ 300 heures (Responsive Web Design, JavaScript, Front-End Libraries, Python, Relational Databases, Back-End Development and APIs). Vérifié.
- Cinq types de contenus nommés et comptés : workshops (pas à pas interactifs), lectures (courtes vidéos avec questions à choix multiples), labs (éditeur vide + suite de tests à faire passer), pages de révision, quiz. Volumes annoncés : 64 workshops, 513 lectures, 83 labs, 62 révisions, 66 quiz.
- Chaque certification exige des projets et un examen ; l'examen final se passe dans une application de bureau open source qui signale les tricheries probables à un relecteur humain.
- Certificats vérifiables par lien et QR code ; les nouveaux certificats sont valables trois ans.
- Page d'accueil du cursus (lue le 10 décembre 2026) : défi de code du jour avec archive, cursus de langues pour développeurs (anglais A2 et B1, espagnol et chinois professionnels A1), préparation aux entretiens, certification C# avec Microsoft.
- Entraide : forum et Discord. Applications mobiles.

Côté enseignant
- « Classroom » : application auto-hébergée (Next.js, Prisma, Postgres, Auth0). L'enseignant crée une classe, partage un lien, l'élève relie son compte ; le tableau de bord regroupe les défis terminés par certification et par cours. Les enseignants sont invités par un administrateur par courriel. Vérifié (README du dépôt).

Notes UX
- Les types de contenus sont des étiquettes visibles dans le sommaire, ce qui rend le rythme lisible : apprendre (lecture, workshop), pratiquer (lab), réviser, être évalué.
- Progression enregistrée après connexion, mais contenu consultable sans compte.

Idées différenciantes
- Typologie explicite workshop / lab / révision / quiz / examen.
- Page de révision automatique avant chaque quiz.
- Défi du jour avec archive.
- Certificat à durée de validité et QR code.

### 2.6 Exercism

Positionnement : pratique délibérée et mentorat humain bénévole, « 100 % gratuit, pour toujours », association britannique. Confiance : élevée sur le modèle, moyenne sur le détail des modes.

Côté apprenant
- 85 tracks de langages. Deux familles d'exercices : « concept » (enseignent une notion, avec prérequis, et forment un arbre de programme) et « practice ». Vérifié (documentation).
- Travail dans l'éditeur en ligne ou en local avec un outil en ligne de commande ; synchronisation des solutions vers GitHub.
- Trois types de feedback (page officielle) : automatique à chaque itération soumise, mentor bénévole (file d'attente, délai de quelques heures à quelques jours, discussion), privé (on envoie un lien à un ami ou collègue).
- Notion d'itérations : on soumet plusieurs versions d'une même solution.
- Solutions de la communauté consultables après réussite, réputation et badges (connaissance antérieure).
- Interface en 18 langues, dont le français. Plateforme sœur « Jiki » pour grands débutants.

Côté enseignant / mentor
- Guides de mentorat publics : choisir une solution, donner un bon retour, état d'esprit du mentor.
- Feedback sur « représentations » : un commentaire écrit une fois est réappliqué à toutes les solutions de même structure.

Côté administration
- Exercism for Teams et Exercism Research existent ; fonctionnalités non détaillées sur les pages lues.

Idées différenciantes
- Feedback privé par lien.
- Commentaires réutilisables sur des solutions structurellement identiques (fait gagner du temps à l'enseignant).
- Séparation claire entre retour automatique immédiat et retour humain différé.

### 2.7 LeetCode

Positionnement : entraînement aux entretiens techniques par problèmes d'algorithmique. Confiance : élevée sur l'offre Premium, moyenne sur le reste.

Côté apprenant
- Problèmes avec juge automatique, plans d'étude, cartes « Explore », défi quotidien avec série et badge mensuel, concours hebdomadaires et bimensuels de 4 problèmes (tiers et connaissance antérieure).
- Premium (page officielle) : 35 $/mois ou 159 $/an. Contenu : « Ask Leet » (agent qui aide à chercher une solution, optimiser, générer des cas de test et déboguer, avec 500 crédits mensuels supplémentaires et 30 analyses de solution par jour), questions par entreprise triables par rôle, période et fréquence, juge prioritaire, autocomplétion, débogueur à points d'arrêt, simulations d'entretien chronométrées, sauvegarde cloud du code et de la disposition, bacs à sable illimités rangés en dossiers.
- Discussions et solutions de la communauté sous chaque problème.

Côté enseignant / administration
- Aucun outil enseignant. Une offre d'évaluation pour entreprises existe.

Notes UX
- Page problème en deux volets : énoncé avec onglets (description, solution, discussions, soumissions) à gauche, éditeur et cas de test à droite (connaissance antérieure).

Idées différenciantes
- Onglet de discussion attaché à chaque exercice.
- Génération de cas de test par l'IA.
- Listes de révision personnalisées.

### 2.8 CodinGame

Positionnement : apprendre et s'entraîner par des jeux de programmation ; appartient à CoderPad (recrutement technique). Confiance : élevée.

Côté apprenant
- Quatre types de jeux : programmation de bots en arène avec ligues (Bronze, Argent…), optimisation (un problème, un score à améliorer), code golf (le code le plus court), affrontements.
- Historique des combats, journaux par partie, possibilité de rejouer une partie perdue avec la même graine.
- Clash of Code : duel de 5 minutes à plusieurs sur un petit problème ; les solutions sont partagées à la fin pour apprendre des autres.
- Nouveauté 2026 : on peut brancher un agent de code (Codex, Claude Code ou le sien) via une API pour jouer depuis le terminal.

Côté créateur
- Éditeur de puzzles ; les contributions sont relues et validées par la communauté avant publication.

Côté enseignant
- Clash privé avec classement privé pour sa classe ou son équipe ; événements à plusieurs manches sur demande.

Idées différenciantes
- Mini-duel de code en classe avec classement privé, puis révélation des solutions.
- Rejouer avec la même graine.
- Contributions modérées par les pairs.

### 2.9 Educative

Positionnement : cours textuels interactifs sans vidéo, forte orientation préparation aux entretiens et conception de systèmes. Confiance : élevée sur l'offre.

Côté apprenant
- Leçons en texte avec éditeur intégré, exécution sans installation, tests automatiques avec résultat chiffré (« 6 cas de test réussis · 18 ms »).
- En-tête de leçon : catégorie, niveau de difficulté, temps estimé, position (« Leçon 3 sur 12 »).
- 500+ cours (la FAQ dit 800+), 90+ projets guidés avec liste d'étapes, 60+ « Cloud Labs », skill paths, évaluations, certificats.
- Outils de pratique : Bug Bash (débogage), revue de code, problèmes de code, codage assisté par IA.
- IA : retour sur chaque soumission, débogueur, tuteur, « Ask » (surligner un passage et poser une question de suivi), sessions d'approfondissement, feuilles de route personnalisées, retour sur évaluation, entretiens simulés (2 gratuits), analyseur de CV.
- Formules : annuel, deux ans, à vie ; application mobile.

Côté enseignant / administration
- Rien de détaillé sur les pages publiques lues.

Idées différenciantes
- « Surligner pour demander » : question contextuelle à partir d'un passage de la leçon.
- Métadonnées de leçon toujours visibles (niveau, durée, position).
- Exercice de revue de code.

### 2.10 Master.dev (ex-Frontend Masters)

Positionnement : ateliers vidéo animés par des ingénieurs en poste, du front-end au back-end et à l'IA. Confiance : élevée.

Côté apprenant
- Learning paths : cours recommandés, cours optionnels, notes de l'éditeur, suivi de progression.
- Lecteur avancé : annotations, notes personnelles, transcriptions, description de chaque leçon, synchronisation de la progression.
- Ateliers en direct avec questions-réponses et discussion.
- Tableau de bord personnalisable (réordonner cours, ateliers, parcours, notes).
- Certificats de fin de cours, applications mobiles avec lecture hors ligne.
- 39 $/mois ou 390 $/an ; compte gratuit avec cinq cours complets ; bootcamp gratuit de deux semaines.

Côté administration
- Équipes (10 sièges et plus) : 24,50 $/siège/mois, sièges réaffectables, rapport de progression d'équipe.
- Enterprise : plans d'apprentissage sur mesure, SSO, rapports avancés, paiement sur facture.

Idées différenciantes
- Notes personnelles horodatées et transcription cliquable.
- Parcours avec tronc commun et options.

### 2.11 Execute Program

Positionnement : cours pour développeurs en poste, centrés sur la mémorisation durable. Confiance : élevée (site, FAQ et article méthodologique officiels).

Côté apprenant
- 428 leçons et 3 735 exemples de code dans dix cours (Python, TypeScript, JavaScript, SQL, expressions régulières).
- Leçon d'environ 5 minutes : courts paragraphes, puis exemples de code réels dont il faut saisir le résultat ou le code. Aucun QCM ni vrai/faux.
- Chaque cours est un graphe de leçons : l'apprenant choisit son chemin depuis le haut ; une leçon ne se débloque qu'une fois ses prérequis révisés avec succès.
- Répétition espacée : quatre niveaux de révision à 2 jours, 1 semaine, 3 semaines et 2 mois. En cas d'échec, le niveau est divisé par deux. Les erreurs de syntaxe ne sont pas pénalisées. Correction automatique, jamais d'auto-évaluation.
- La plateforme conseille d'arrêter pour la journée pour éviter le bachotage, sans imposer de limite.
- Courriel quand une révision est disponible ; interface pensée pour le clavier.
- 16 leçons gratuites sans carte bancaire ; 39 $/mois ou 235 $/an ; après résiliation, les leçons terminées restent accessibles.

Côté administration
- Équipes : 215 $/siège/an, ajout et retrait de membres à tout moment, le propriétaire n'occupe pas de siège.

Qualité
- Chaque exemple est vérifié par deux systèmes de tests indépendants, puis une troisième fois dans le navigateur avant affichage.

Idées différenciantes
- Planning de révision espacée propre à chaque notion.
- Carte du cours sous forme de graphe de prérequis.
- Conseil « reviens demain ».
- Tests automatiques sur le contenu pédagogique lui-même.

### 2.12 Mimo

Positionnement : application mobile d'apprentissage du code, extension web en offre haute. Confiance : élevée sur l'offre.

Côté apprenant
- Parcours carrière (full-stack, front-end, Python et IA, back-end), 1 000+ leçons interactives, projets guidés, certificats.
- Quiz d'orientation de quelques minutes à l'inscription.
- Tuteur IA : explications, indices et relectures qui s'adaptent à la progression ; environnement de projet où l'IA écrit, remanie et documente le code en laissant l'apprenant relire.
- Séries quotidiennes avec « réparation de série » mensuelle en offre payante.
- Formules : Basic gratuit (mobile), Pro 9,99 $/mois en annuel (mobile seul, sans publicité), Max 24,99 $/mois en annuel (web et mobile, projets illimités, certificat professionnel, tuteur IA illimité). Essai de 7 jours avec rappel au cinquième jour.

Côté enseignant / administration : aucun.

Idées différenciantes
- Réparation de série.
- Chronologie d'essai transparente (aujourd'hui, jour 5 rappel, jour 7 fin).

### 2.13 Sololearn

Positionnement : micro-leçons sur mobile et web, forte dimension communautaire. Confiance : moyenne (page tarifs illisible, compléments tiers).

Côté apprenant
- Leçons très courtes (« 5 minutes par jour ») avec quiz intégré, pratique de code, certificat gratuit partageable.
- Catalogue élargi en 2026 à la culture IA (prompts, biais, agents, pensée critique).
- Communauté : partager son code ou ses questions et obtenir des retours, devenir créateur.
- Objectifs quotidiens : l'éditeur indique que les utilisateurs Pro qui s'en fixent un ont un taux de complétion de 92 %.
- Pro : sans publicité, « cœurs » illimités, exercices débloqués (fiche App Store). Offre MAX avec tutorat IA (source tierce). Prix Pro : 12,99 $/mois ou 69,99 $/an (source tierce).

Côté enseignant / administration : aucun.

Idées différenciantes
- Objectif quotidien choisi par l'apprenant.
- Bac à sable de code public et commentable.

### 2.14 Brilliant

Positionnement : maths, informatique et IA par la manipulation visuelle. Confiance : élevée.

Côté apprenant
- Tuteur IA « Koji » : travaille avec l'apprenant sur un canevas partagé (maths) ou un environnement de code, pose des questions guidées, dessine à l'écran, ne donne pas la réponse.
- Koji évalue l'acquis, construit un plan au bon niveau et l'ajuste par des évaluations régulières de maîtrise ; séances de pratique ciblées sur les erreurs.
- L'apprenant peut déposer un devoir ou annoncer le contenu d'un contrôle.
- Informatique : Python (42 thèmes), Computer Science (40), Technologie (24), IA (18) ; le cursus insiste sur la conception, la résolution de problèmes, la justesse, les données et le coût.

Côté enseignant
- Brilliant for Educators : gratuit pour les enseignants éligibles du primaire et secondaire, tableau de bord montrant qui est actif et où chacun progresse, aucune formation requise.
- Usages cités : 10 à 30 minutes en début de séance, enrichissement après un contrôle, remédiation individuelle.

Idées différenciantes
- Leçon sans « mur de texte » : une idée, une manipulation.
- Plan d'apprentissage régénéré après chaque évaluation.

### 2.15 Khan Academy

Positionnement : association, contenu gratuit, apprentissage par la maîtrise ; refonte complète de l'expérience classe en 2026. Confiance : élevée sur la refonte (blog officiel), le site principal n'ayant pas pu être chargé.

Côté apprenant
- Tableau de bord apprenant : ses classes, sa progression vers la maîtrise, le travail à faire en priorité.
- « Learner Queue » : au lieu d'une liste de devoirs, un chemin focalisé ; des missions quotidiennes ou hebdomadaires découpent le travail en petites étapes.
- Dans l'exercice : retour immédiat, indices, exemples corrigés, ressources liées.
- Gemmes gagnées en faisant progresser des compétences, séries hebdomadaires ; les gemmes débloquent des accessoires pour la mascotte et comptent pour l'objectif de classe.
- Khanmigo : tuteur qui guide sans donner la réponse.

Côté enseignant
- Tableau de bord organisé autour des tâches courantes : classes, contenus, outils IA, éléments enregistrés.
- Assistant Khanmigo en haut de l'écran : trouver un contenu ou naviguer en langage naturel.
- Création de classe manuelle ou import depuis Google Classroom ; les élèves rejoignent par code de classe ou sont ajoutés par l'enseignant.
- Trois types de devoirs : missions d'unité, devoirs de contenu, activités d'écriture ; affectation à une classe, plusieurs classes ou certains élèves.
- Rapports : temps d'apprentissage, progression, maîtrise par compétence, taux de réalisation des devoirs.
- Outils Khanmigo pour enseignants (accroches de cours, générateur de grille d'évaluation, aide aux plans individualisés), gratuits pour les enseignants aux États-Unis.
- « Gem Challenges » : objectif mensuel commun à la classe, avec récompense choisie par l'enseignant.
- « Gem Jam » (districts partenaires) : course en équipes sur une séance, lancée depuis la vue classe (minuteur, joueurs, équipes automatiques), classement projeté en direct ; seuls les travaux assignés rapportent des gemmes.
- Principe énoncé : la progression se mesure en maîtrise et non en minutes ; un élève en retard contribue autant qu'un élève en avance.

Côté administration
- Offre districts : classement des classes par école et par district, cycle mensuel.

Idées différenciantes
- File « à faire ensuite » à la place de la liste de devoirs.
- Objectif collectif de classe alimenté par la progression individuelle.
- Jeu en direct adossé au programme assigné.
- Navigation enseignant en langage naturel.

### 2.16 Replit (ex-Teams for Education)

Positionnement : environnement de développement dans le navigateur, recentré sur la création d'applications par agent IA. Confiance : moyenne.

- Historique : l'offre gratuite « Teams for Education » (classes, devoirs, tests automatiques) a été arrêtée en 2024 (connaissance antérieure ; l'article officiel n'est plus en ligne).
- État fin 2026 (page officielle « Replit for Education », qui contient encore des emplacements d'illustration vides, signe d'une page récente) : gratuit pour les enseignants vérifiés, avec « groupes, devoirs, modèles de départ et revue des rendus intégrés », accompagnement individuel, modèles de cursus et plans de cours, crédits gratuits pour les étudiants.
- L'élève clique sur un lien de devoir et un espace de travail complet démarre sur du code exécutable ; même environnement sur Chromebook, tablette et téléphone.
- Replit Agent prépare des leçons, explique le code et donne un retour personnalisé.
- « Education App Builder » : l'enseignant décrit une application de classe (quiz interactif, feuille de présence, simulation) et l'obtient.
- Tarifs grand public : Core 20 $/mois, Pro 100 $/mois, Enterprise avec SSO, SCIM et journaux d'audit.

Idées différenciantes
- Lien de devoir qui ouvre directement un environnement prêt.
- Modèles de départ par devoir.

### 2.17 GitHub Classroom

Positionnement : gestion de devoirs de programmation par dépôts Git. Service fermé. Confiance : élevée sur la fermeture.

- Fermeture le 28 août 2026, annoncée le 26 mai 2026. Bilan publié : plus de 3,73 millions d'étudiants et enseignants, environ 305 000 classes en dix ans. Comptes, dépôts et organisations créés restent intacts.
- Successeurs recommandés par GitHub :
  - Codio : supports de cours interactifs, environnements dans le navigateur, correction automatique, intégration LMS, détection de plagiat, outil de migration ;
  - Classroom 50 (Fifty Foundation, issu de CS50 à Harvard) : gratuit et open source, interface web et ligne de commande, devoirs individuels et de groupe, correction automatique par tests déclaratifs ou scripts, feedback en ligne dans le code, gestion des listes d'élèves et des notes.
- Fonctionnement historique (connaissance antérieure) : dépôt modèle par devoir, lien d'invitation, un dépôt par élève ou par groupe, tests automatiques avec points, pull request de feedback pour commenter ligne à ligne, date limite, synchronisation de la liste d'élèves avec un LMS.

Enseignements
- Dépendre d'un service tiers gratuit pour la remise des devoirs est risqué : mieux vaut un mécanisme interne simple.
- Le trio « modèle de départ, tests automatiques, commentaires ligne à ligne » reste la référence pour les travaux pratiques de code.

### 2.18 Jupyter, nbgrader et Google Colab

Positionnement : le carnet exécutable comme support de cours et de TP. Confiance : élevée sur Colab, moyenne sur nbgrader.

- Carnet : alternance de cellules de texte riche et de cellules de code exécutables.
- nbgrader (version 0.9.6) : création de devoirs en carnet mêlant exercices de code et réponses rédigées, génération de la version élève, échange des fichiers avec les élèves, interface de notation, intégration à JupyterHub. Détail connu (connaissance antérieure) : cellules auto-notées avec tests cachés, cellules à noter à la main, bouton de validation côté élève, génération de retours.
- Colab : Jupyter hébergé sans installation, ressources de calcul gratuites, carnets stockés dans Drive ou chargés depuis GitHub, partage comme un document Google avec commentaires.
- Colab « AI-first » : panneau de discussion Gemini, autocomplétion, agent de science des données qui propose un plan, exécute le code et présente ses résultats. Fonctions IA réservées aux comptes de 18 ans et plus.
- Les abonnements « Colab Pro for Education » ne sont plus proposés aux nouveaux inscrits.

Idées différenciantes
- Bloc « cellule de code exécutable » dans une leçon, avec exécution dans le navigateur.
- Tests cachés + note manuelle sur la même copie.

### 2.19 France-IOI

Positionnement : association (depuis 2004) proposant gratuitement cours, exercices et concours d'algorithmique, du primaire au niveau olympique. Confiance : élevée sur l'offre, moyenne sur le détail du parcours.

Côté apprenant
- « Un parcours partant de zéro » : milliers d'exercices corrigés automatiquement, dans le langage de son choix (Python, C, C++, Java, JavaScool, Pascal, OCaml).
- Deux parcours : général et lycée ; chapitres de méthodes ; déblocage progressif par niveaux (connaissance antérieure).
- Forum d'entraide, classement, fil en direct des problèmes résolus par les autres.
- Parcours thématiques alignés sur le programme de SNT de seconde, nouveau parcours d'initiation à l'IA.
- Concours : Algoréa (230 000 participants, trois tours de qualification, Blockly, Scratch ou Python, édition 2026 ouverte du 5 janvier au 22 mai), Alkindi (cryptanalyse), olympiades.

Côté enseignant
- Rubrique « Enseigner > Groupes et classes » : création de groupes et suivi de la progression des élèves.

Idées différenciantes
- Même exercice, langage au choix.
- Fil d'activité en direct, simple et motivant.
- Continuité cours, entraînement, concours.

### 2.20 Pix

Positionnement : service public en ligne pour évaluer, développer et certifier les compétences numériques ; code source libre. Confiance : élevée.

Côté apprenant
- Compte personnel gratuit, accessible par l'ENT, conservé d'un établissement à l'autre.
- 16 compétences testables en accès libre ; un niveau par compétence (8 niveaux à terme) ; score global sur 896 pix, 1 024 à terme.
- Épreuves en situation (fichiers, données, recherches sur le web) ; la difficulté s'ajuste aux réponses.
- Certification valorisée automatiquement sur Parcoursup ; vérification publique d'un certificat.

Côté enseignant (Pix Orga)
- Diffusion de parcours : de rentrée (positionnement), thématiques (cybersécurité, médias), disciplinaires (SNT, technologie…). L'élève saisit un code de parcours.
- Suivi de l'activité en direct, analyse des résultats, repérage des besoins individuels et collectifs.
- Depuis mars 2026, deux parcours sur l'IA sont obligatoires en 4e, 2de et 1re année de CAP.

Côté administration
- Le chef d'établissement active l'espace, importe la liste des élèves, invite les enseignants, organise les sessions de certification et récupère certificats et attestations.

Idées différenciantes
- Référentiel de compétences à niveaux, indépendant des cours.
- Parcours de positionnement à l'entrée, puis parcours ciblés selon les résultats.
- Code de campagne pour rejoindre une évaluation.
- Certificat vérifiable publiquement.

### 2.21 Castor informatique

Positionnement : concours annuel de découverte de l'informatique, sans prérequis, du CM1 à la terminale. Confiance : élevée.

- Édition 2026 : du 8 novembre au 19 décembre ; environ 700 000 participants attendus.
- 45 minutes, une dizaine de questions interactives ; chaque question existe en quatre versions de difficulté croissante.
- Participation seul ou en binôme, en salle informatique, sous la supervision d'un enseignant.
- L'enseignant s'inscrit sur une interface coordinateur, y inscrit ses classes et organise des entraînements.
- Diplômes selon le score, corrections détaillées publiées après la clôture, sujets rejouables toute l'année.
- Suite proposée : le concours Algoréa, dans une catégorie fixée par le résultat.

Idées différenciantes
- Un même défi en plusieurs versions de difficulté : l'élève obtient des points partiels et progresse à son niveau.
- Travail en binôme assumé.
- Anciens sujets rejouables comme banque d'entraînement.

### 2.22 Capytale

Positionnement : plateforme du ministère de l'Éducation nationale (pilotée par la DNE) pour créer et distribuer des activités de sciences et de programmation, de l'école primaire aux classes préparatoires. Confiance : élevée sur le principe.

Côté enseignant
- Trois étapes affichées : créer une activité (ou en réutiliser une de la bibliothèque partagée), la distribuer par un code de partage, évaluer les copies « qui arrivent automatiquement ».
- Catalogue de plusieurs dizaines d'applications : notebook Python, console Python (script à gauche, console à droite), WEB (HTML, CSS, JavaScript), Codabloc (Scratch), MathALÉA, GeoGebra, carte micro:bit et robot mBot.
- Suivi du travail des élèves en temps réel (source académique).
- Bibliothèque communautaire : plus de 2 000 activités dès 2022.

Côté apprenant
- Accès depuis l'ENT, sans création de compte ; tout s'exécute dans le navigateur.

Côté administration
- Service souverain « garanti dans la durée », statistiques d'utilisation publiées en données ouvertes.

Idées différenciantes
- Code de partage unique par activité.
- Copie élève créée automatiquement à l'ouverture, remontée sans dépôt de fichier.
- Bibliothèque d'activités entre enseignants avec clonage.

---

## 3. Enseignements transversaux

1. L'unité de base est la leçon courte et active. Execute Program vise 5 minutes, Sololearn « 5 minutes par jour », DataCamp alterne vidéo courte et exercice. Aucune plateforme du panel ne propose de longue page passive sans interaction.
2. Trois dispositions de lecteur dominent : trois volets consigne / éditeur / résultat (Codecademy, LeetCode), texte avec widgets exécutables intégrés (Educative, Execute Program, carnets Jupyter et Capytale), vidéo augmentée (Scrimba, Master.dev). La deuxième est la plus simple à construire avec un éditeur par blocs.
3. Les types d'activité sont nommés et visibles dans le sommaire : workshop, lab, révision, quiz, examen chez freeCodeCamp ; défi, correction de bug, entretien, quiz chez Boot.dev. Le nom du type annonce l'effort attendu.
4. Le parcours linéaire rassure le débutant (Boot.dev, Khan « Learner Queue »), le graphe de prérequis convient aux confirmés (Execute Program, Exercism). Dans les deux cas, l'écran d'accueil répond à une seule question : « que fais-je maintenant ? ».
5. Le tuteur IA de 2026 est socratique et contextuel : Boots, Khanmigo et Koji refusent de donner la réponse ; Educative permet de surligner un passage pour poser une question. Les quotas sont explicites (Scrimba 100 explications par mois, DataCamp 10 heures par siège, LeetCode 500 crédits, Codecademy crédits x3 ou x6).
6. La répétition espacée devient un argument commercial : cœur du produit chez Execute Program, fonction payante chez Codecademy, révision « au bon moment » chez Boot.dev.
7. La ludification efficace repose sur peu d'éléments : série, XP, objectif quotidien, classement. Khan Academy apporte l'idée la plus transposable en classe : un objectif collectif alimenté par la progression individuelle, mesurée en maîtrise et non en temps passé.
8. Côté enseignant, le socle commun est court : créer une classe, faire rejoindre par code ou lien (Khan, Pix, Capytale, freeCodeCamp Classroom, Replit), assigner à une classe ou à certains élèves, voir qui a fait quoi, repérer qui bloque.
9. Côté administration, le socle est : sièges réaffectables, groupes, affectation de contenus, rapports de progression, SSO. Les plus avancés ajoutent une matrice de compétences, LTI et xAPI, une page co-brandée (DataCamp).
10. La correction automatique par tests est le standard pour le code ; le retour humain reste un différenciateur (mentorat Exercism, commentaires ligne à ligne de l'ex-GitHub Classroom, copies Capytale).
11. L'accès gratuit sert d'essai : premier chapitre (DataCamp), premiers chapitres puis lecture seule (Boot.dev), 16 leçons (Execute Program), 5 cours (Master.dev).
12. Les certificats se durcissent : examen surveillé, validité de trois ans et QR code chez freeCodeCamp, examens chronométrés chez DataCamp, certificat vérifiable chez Pix.
13. Les services gratuits pour enseignants sont fragiles : Replit Teams for Education arrêté en 2024, GitHub Classroom fermé en 2026, Colab Pro for Education fermé aux nouveaux inscrits. Une école a intérêt à ce que la remise des travaux soit native à sa plateforme.
14. Les plateformes françaises publiques (Pix, Capytale, Castor, France-IOI) partagent trois choix : accès sans friction par code ou ENT, gratuité, et réutilisation des contenus entre enseignants.

---

## 4. Recommandations pour notre plateforme

Priorité 1 — à intégrer au socle

- Lecteur de leçon « texte + blocs actifs » : blocs texte, code exécutable dans le navigateur, quiz, à-retenir, vidéo. En-tête permanent avec type d'activité, niveau, durée estimée et position dans le cours.
- Typologie d'activités visible dans le sommaire : leçon, atelier guidé, TP à tests, révision, quiz, évaluation.
- Écran d'accueil étudiant centré sur « à faire ensuite » : reprise de la dernière leçon, devoirs assignés, révisions dues.
- Quiz formatif avec explication immédiate en cas d'erreur, mode « en chaîne » optionnel ; questions où l'on prédit la sortie d'un code en plus des QCM.
- Classe rejointe par code ou lien ; affectation d'un cours ou d'un cursus à une classe, plusieurs classes ou des étudiants précis.
- Rapports enseignant : progression, réussite aux quiz, temps, étudiants bloqués, questions en attente.
- Fiche de cours avec le trio « leçons / TP / quiz », durée, prérequis.
- Branding par école : logo, couleurs, page d'accueil co-brandée, sans dupliquer les cours.

Priorité 2 — différenciants à fort rapport valeur / effort

- Révision espacée : chaque question de quiz ratée ou notion clé entre dans une file de révision à intervalles croissants (2 jours, 1 semaine, 3 semaines, 2 mois), avec rétrogradation partielle en cas d'échec.
- Tuteur IA socratique rattaché à la leçon, avec quota visible, et « surligner pour demander ».
- Générateur de quiz pour l'enseignant, itératif, appuyé sur le contenu de la leçon ; génération de variantes d'une question.
- Page de révision générée avant chaque évaluation.
- Défi du jour avec archive, série et objectif quotidien choisi.
- Objectif collectif de classe (jauge commune) et mini-duel de code ou de quiz en direct avec classement privé.
- Test de positionnement à l'entrée d'un cursus, qui propose de sauter des modules.
- Questions des étudiants attachées à un bloc précis de la leçon, publiques ou privées, avec promotion en FAQ par l'enseignant.

Priorité 3 — plus tard

- Référentiel de compétences à niveaux et matrice classe x compétences.
- TP de code avec tests cachés et commentaires de l'enseignant ligne à ligne.
- Réponses types réutilisables pour l'enseignant sur des copies similaires.
- Certificat vérifiable par lien et QR code, avec durée de validité.
- Exercice décliné en plusieurs niveaux de difficulté.
- Bibliothèque d'activités partagées entre enseignants, avec clonage.
- Export LTI ou xAPI pour les écoles qui ont déjà un LMS.

À éviter

- Monnaies virtuelles multiples et boutique : coût de conception élevé, et plusieurs comparatifs relèvent que la surcouche de jeu de rôle détourne une partie des apprenants.
- Tuteur IA qui donne la solution complète.
- Dépendance à un service tiers gratuit pour la remise des travaux.

---

## 5. Sources

Codecademy
- https://www.codecademy.com/pricing
- https://www.codecademy.com/business
- https://www.codecademy.com/
- https://scrimba.com/articles/scrimba-vs-codecademy-which-is-better-for-learning-to-code/ (concurrent)

DataCamp
- https://www.datacamp.com/pricing
- https://www.datacamp.com/business
- https://www.datacamp.com/datalab
- https://www.datacamp.com/blog/datacamp-for-business-vs-codecademy-for-teams
- https://www.datacamp.com/resources/webinars/datacamp-quarterly-roadmap-2026-q3
- https://datacamp.com/resources/webinars/datacamp-quarterly-roadmap-2026-q2

Boot.dev
- https://www.boot.dev/
- https://www.boot.dev/pricing
- https://www.boot.dev/training
- https://www.boot.dev/lore
- https://scrimba.com/articles/best-boot-dev-alternatives-2026/ (concurrent)

Scrimba
- https://scrimba.com/pricing
- https://scrimba.com/teams
- https://scrimba.com/

freeCodeCamp
- https://www.freecodecamp.org/learn/
- https://www.freecodecamp.org/news/christmas-2025-freecodecamp-curriculum-updates/
- https://www.freecodecamp.org/news/introducing-freecodecamp-checkpoint-certifications/
- https://www.freecodecamp.org/news/freecodecamp-turns-10-major-curriculum-updates
- https://github.com/freeCodeCamp/classroom

Exercism
- https://exercism.org/about
- https://exercism.org/docs/using/feedback
- https://exercism.org/docs/mentoring
- https://exercism.io/docs/building/tracks/concept-exercises

LeetCode
- https://leetcode.com/subscribe/
- https://en.wikipedia.org/wiki/LeetCode

CodinGame
- https://www.codingame.com/start/
- https://www.codingame.com/multiplayer/clashofcode

Educative
- https://www.educative.io/
- https://www.educative.io/pricing

Master.dev (ex-Frontend Masters)
- https://master.dev/
- https://master.dev/join/

Execute Program
- https://www.executeprogram.com/
- https://www.executeprogram.com/faq
- https://www.executeprogram.com/spaced-repetition

Mimo
- https://mimo.org/
- https://mimo.org/pricing

Sololearn
- https://www.sololearn.com/en/
- https://www.sololearn.com/en/learn
- https://apps.apple.com/us/app/sololearn/id1210079064
- https://www.itechguides.com/products/sololearn/ (tiers)

Brilliant
- https://brilliant.org/
- https://brilliant.org/educators/

Khan Academy
- https://blog.khanacademy.org/meet-the-new-khan-academy-classroom-experience/
- https://blog.khanacademy.org/what-is-gem-jam/
- https://www.khanmigo.ai/

Replit
- https://replit.com/edu
- https://replit.com/edu/educators
- https://replit.com/pricing

GitHub Classroom
- https://docs.github.com/en/education/manage-coursework-with-github-classroom/get-started-with-github-classroom/about-github-classroom
- https://github.com/orgs/community/discussions/205975

Jupyter, nbgrader, Colab
- https://nbgrader.readthedocs.io/en/stable/
- https://research.google.com/colaboratory/faq.html

France-IOI
- https://www.france-ioi.org/
- https://www.france-ioi.org/algo/chapters.php

Pix
- https://pix.fr/enseignement-scolaire/

Castor informatique
- https://castor-informatique.fr/

Capytale
- https://capytale2.ac-paris.fr/web/accueil
- https://www.data.gouv.fr/datasets/capytale-usages-academiques-1/informations
- https://spc.web.ac-grenoble.fr/sites/default/files/Media/document/Capytale.pdf
