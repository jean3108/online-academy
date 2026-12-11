# Backlog priorisé — Online Academy

Contexte : formation en informatique en français, hébergement gratuit (Vercel Hobby + Turso), peu d'enseignants, cours réutilisés et brandés pour plusieurs écoles. Effort : S (≤ 1 j), M (2-4 j), L (≥ 1 sem.). Source : synthèse dans [README.md](README.md).

96 fonctionnalités : P0 = 15, P1 = 39, P2 = 34, P3 = 8.


## P0 — Indispensable (socle de la v1)

| ID | Domaine | Fonctionnalité | Effort | Inspiration |
|---|---|---|---|---|
| F01 | Plateforme | **Cours rattachés (et non copiés) à plusieurs parcours et écoles** — Modèle Parcours > Cours > Module > Leçon > Blocs : un cours canonique est référencé par les parcours de plusieurs écoles ; l'école ne possède que l'habillage et l'ordre des cours. Imbrication limitée à 2 niveaux sous le cours. | M | Open edX, Canvas Blueprint, Didask, Claroline |
| F02 | Plateforme | **Branding par école via jetons de design** — Logo, couleur principale, accent, polices de titres appliqués au portail, au lecteur, aux certificats, aux e-mails et à la page de connexion ; aucun logo ni couleur en dur dans le contenu d'un cours. | M | Open edX, TalentLMS Branches, Thinkific, Articulate Brands, Richie/FUN |
| F05 | Plateforme | **Durée estimée calculée automatiquement** — Texte à 240 mots par minute plus durée des blocs, agrégée par leçon, module, cours et parcours. | S | Udemy, Educative, OpenClassrooms |
| F16 | Étudiant | **Lecteur de leçon : sommaire latéral, coches, précédent/suivant, terminer collant** — Index repliable avec position surlignée et progression cochée, boutons précédent/suivant haut et bas, bouton « Terminer et continuer » collant, pages de blocs verticales. | M | Open edX, Teachable, Articulate Rise, 360Learning |
| F17 | Étudiant | **Bouton « Reprendre » au dernier point** — Reprise automatique de la dernière leçon depuis l'accueil, la fiche de cours et le tableau de bord. | S | Teachable, Thinkific, Open edX, Coursera |
| F18 | Étudiant | **Tableau de bord « que faire maintenant ? »** — File à faire ensuite : reprise, révisions dues, devoirs, échéances, réponses reçues, progression des parcours. | M | Khan Academy, Boot.dev, Thinkific, Open edX |
| F19 | Étudiant | **Lecteur de quiz complet (7 types)** — Feedback par réponse, seuil de réussite affiché (70 % par défaut), tentatives, ordre aléatoire, explication après correction, modes feedback immédiat ou différé. | M | OpenClassrooms, Moodle, LearnWorlds, Boot.dev |
| F20 | Étudiant | **Poser une question sur une leçon, publique ou privée** — Bouton sur chaque leçon (ou bloc) avec choix public (promotion) ou privé (enseignant seul), FAQ suggérée avant envoi, suivi dans /mes-questions. Point de différenciation : aucune plateforme du panel ne propose ce choix. | M | Piazza, Ed Discussion, Udemy Q&A, SchoolMaker, 360Learning |
| F47 | Enseignant | **Éditeur de leçon par blocs avec aperçu étudiant** — Glisser-déposer, bibliothèque de blocs par familles (texte, code, vidéo, encadré, image, fichier, quiz), brouillon/publié, panneau latéral de réglages. | L | Articulate Rise, Thinkific, Open edX Studio, Notion-like |
| F48 | Enseignant | **Atelier IA de quiz en boucle de relecture** — Source = texte de la leçon ; paramètres (nombre, types parmi les 7, difficulté) ; brouillon en cartes ; accepter/modifier/régénérer/rejeter ; consigne libre pour itérer ; explication par réponse ; rien n'est publié sans validation ; annulation en un clic. | L | Open edX Verawood, LearnWorlds, Kahoot, Thinkific, Blackboard |
| F49 | Enseignant | **Banque de questions partagée** — Toute question écrite ou générée entre en banque, réutilisable entre quiz, cours et écoles, avec tags et tirage aléatoire. | M | Open edX, LearnWorlds, Articulate Rise, Thinkific |
| F50 | Enseignant | **Boîte de réception des questions** — Filtres (cours, publique/privée, sans réponse), réponse, promotion d'une question en FAQ, marquage « réponse validée ». | M | Udemy, Piazza, 360Learning, SchoolMaker |
| F79 | Admin | **Gestion des écoles, cohortes et rattachements** — Création d'école, thème, parcours visibles, enseignants rattachés, inscription par fichier CSV. | M | Open edX, TalentLMS Branches, Didask |
| F80 | Admin | **Interrupteurs et plafonds IA** — Activation par fonction et par cours, plafond d'usage par rôle, rappel de responsabilité. | S | Moodle, Chamilo, DataCamp, Canvas |
| F91 | Public | **Catalogue et fiches de cours/parcours** — Cartes avec statut, durée, niveau, prérequis, objectifs, trio leçons/TP/quiz, programme en accordéon. | M | FUN MOOC, Codecademy, Udemy, OpenClassrooms |

## P1 — Fort impact

| ID | Domaine | Fonctionnalité | Effort | Inspiration |
|---|---|---|---|---|
| F03 | Plateforme | **Synchronisation cours canonique vers variante d'école avec aperçu des différences** — Une école peut masquer ou réordonner des modules ; quand le cours source évolue, aperçu des changements avant propagation. | L | Open edX Libraries, Canvas Blueprint, Docebo |
| F04 | Plateforme | **Types d'activité nommés et en-tête de leçon permanent** — Étiquettes visibles dans le sommaire (leçon, atelier guidé, TP, révision, quiz, évaluation) ; en-tête avec niveau, durée estimée et position (leçon 3 sur 12). | S | freeCodeCamp, Boot.dev, Educative, Codecademy |
| F06 | Plateforme | **Contexte d'école par URL ou sous-chemin** — Le même cours s'affiche avec l'habillage de l'école par laquelle l'étudiant est entré, mémorisé en session et sur le profil. | M | TalentLMS Branches, Thinkific Plus, Didask |
| F07 | Plateforme | **Statuts de cours : brouillon, publié, archivé en lecture seule** — Statut explicite affiché sur les cartes de cours et pris en compte à l'inscription. | S | FUN MOOC, Podia, Teachable |
| F08 | Plateforme | **Intégration vidéo par embed et médias hébergés hors serveur** — Vidéos YouTube/Vimeo/PeerTube et fichiers via stockage objet gratuit ; aucune écriture disque en serverless. | M | Systeme.io, Rise, Podia |
| F11 | Plateforme | **Notifications dans la plateforme et résumé par e-mail** — Réponse à une question, correction, échéance ; synthèse quotidienne/hebdomadaire pour réduire le bruit. | M | Open edX, Maven, Google Classroom |
| F12 | Plateforme | **Accessibilité WCAG AA et navigation clavier complète** — Contrastes vérifiés sur chaque thème d'école, focus visibles, lecteur d'écran sur quiz et certificats. | M | LearnWorlds, Canvas, Moodle |
| F13 | Plateforme | **Limitation de débit et protection anti-abus** — Rate limiting sur IA, connexion et formulaires pour tenir dans les quotas gratuits Vercel/Turso. | S | Chamilo, DataCamp |
| F14 | Plateforme | **Export des données personnelles et suppression de compte** — Conformité RGPD, hébergement et mentions adaptés au marché français. | M | SchoolMaker, Digiforma |
| F21 | Étudiant | **Notes privées et signets par leçon** — Notes liées à une leçon ou un bloc, page /mes-notes unifiée avec retour au passage. | M | Udemy, Coursera, MasterClass, Master.dev, Open edX |
| F22 | Étudiant | **Onboarding en une question d'objectif** — Question en un clic à l'arrivée puis recommandation de parcours et checklist de démarrage. | S | Coursera, Thinkific, Mimo, Codecademy |
| F23 | Étudiant | **Révision espacée sur les questions ratées** — File /revisions avec intervalles croissants (2 j, 1 sem., 3 sem., 2 mois), rétrogradation partielle en cas d'échec ; FSRS en option. | M | Execute Program, Anki, Boot.dev, Codecademy |
| F24 | Étudiant | **Réactions utile / confus / obsolète par leçon** — Signal rapide de qualité remonté à l'auteur. | S | 360Learning |
| F25 | Étudiant | **Contenus verrouillés visibles avec la condition de déblocage** — Page explicite expliquant pourquoi un contenu est verrouillé et comment l'obtenir. | S | Skool, Moodle, Thinkific |
| F26 | Étudiant | **Règles de progression par cours** — Ordre imposé, drip par date ou N jours, prérequis quiz/devoir, pourcentage de vidéo vu, quiz à réussir pour débloquer. | M | Teachable, Kajabi, Thinkific, Systeme.io |
| F27 | Étudiant | **Certificat vérifiable avec QR code et lien public** — Page /certificats/[code], validité optionnelle, partage LinkedIn en un clic, branding de l'école. | M | freeCodeCamp, Pix, LinkedIn Learning, LearnWorlds, Domestika |
| F28 | Étudiant | **Bloc de code exécutable dans le navigateur** — Python/JavaScript/SQL dans la leçon avec sortie et tests simples ; base d'un lecteur « texte + blocs actifs ». | L | Educative, Capytale, Jupyter, Execute Program |
| F38 | Engagement | **Série (streak) avec gel et mode sobre** — Série quotidienne ou hebdomadaire avec jours de grâce ; interrupteur pour désactiver tout élément de pression. | S | Duolingo, Thinkific, Boot.dev, Mimo |
| F39 | Engagement | **Points d'expérience, niveaux et badges** — XP par leçon, quiz et révision ; badges de réussite sur /profil. | M | Skool, Boot.dev, SchoolMaker, Circle |
| F51 | Enseignant | **Checklist de publication** — Seuils explicites : description, objectifs, nombre minimal de leçons, quiz présent, durée. | S | Udemy, Maven |
| F52 | Enseignant | **Statistiques par leçon et par question** — Complétion, décrochage, taux de réussite par question pour repérer les questions mal posées. | M | Podia, Didask, Kahoot, Teachable |
| F53 | Enseignant | **Classes par code ou lien et affectation** — Rejoindre /rejoindre/[code], affecter un cours ou parcours à une classe ou des étudiants ciblés. | M | Khan Academy, Pix, Capytale, freeCodeCamp Classroom |
| F54 | Enseignant | **Tableau de bord enseignant** — Étudiants inactifs ou bloqués, questions en attente, progression de classe. | M | Google Classroom, Brilliant, Teachable, TalentLMS |
| F55 | Enseignant | **Duplication en un clic** — Cours, module, leçon, quiz. | S | Kajabi, Thinkific, Moodle |
| F67 | IA | **Tuteur IA socratique ancré dans la leçon** — Contexte injecté (leçon, énoncé, code), ne donne pas la solution complète, quota par étudiant, désactivé pendant les évaluations, désactivable. | L | Khanmigo, Boot.dev Boots, Codecademy, Open edX Verawood, Chamilo |
| F68 | IA | **Résumer et expliquer une leçon** — Actions rapides sur le contenu de la leçon. | S | Moodle, Coursera Coach, LinkedIn Learning |
| F69 | IA | **Brouillon de réponse IA aux questions, étiqueté** — Proposé à l'enseignant, validé avant envoi, étiquette « Généré avec l'IA ». | M | Udemy, Blackboard AVA |
| F70 | IA | **Fournisseur LLM configurable et mode dégradé** — Clé et modèle réglables, plateforme pleinement utilisable sans IA. | S | Moodle, Open edX, Chamilo |
| F71 | IA | **Journal des usages et contenus générés par IA** — Qui, quand, accepté ou rejeté, coût estimé. | S | Docebo, Chamilo, Udemy |
| F81 | Admin | **Rôles fins et bascule de rôle** — Admin, créateur de cours, instructeur, assistant, gestionnaire d'école, lecture seule. | S | LearnWorlds, TalentLMS, Open edX |
| F82 | Admin | **Actions en masse sur les comptes** — Inscrire, marquer terminé, réinitialiser la progression, désactiver sans supprimer. | M | Thinkific, Podia, Systeme.io |
| F83 | Admin | **Tableau de bord admin** — Inscrits, actifs, complétion par parcours, questions en attente, consommation IA. | M | Coursera, Skills Insights, Docebo, Open edX |
| F84 | Admin | **Page de connexion et e-mails brandés par école** — Messages, logo et couleurs de l'école. | S | Moodle, Claroline, Digiforma |
| F85 | Admin | **Modération des questions publiques** — Masquer, épingler, signaler. | S | Piazza, Circle |
| F92 | Public | **Pages publiques par école** — Page d'école avec ses parcours, aux couleurs de l'école. | S | FUN MOOC, DataCamp, Richie |
| F93 | Public | **Recherche et filtres du catalogue** — Autosuggestion, filtres niveau, durée, école, technologie. | S | FUN MOOC, Codecademy, Skillshare |
| F94 | Public | **Aperçu gratuit d'une leçon sans compte** — Premier chapitre consultable, progression enregistrée après connexion. | S | Podia, DataCamp, freeCodeCamp, Execute Program |
| F95 | Public | **FAQ publique alimentée par les questions promues** — Réponses de l'enseignant converties en entrées de FAQ, affichées avant le formulaire de question. | S | Piazza, Udemy, 360Learning |
| F96 | Public | **SEO et partage social** — Métadonnées, sitemap, images de partage par école. | S | Teachable, Thinkific |

## P2 — Bonus

| ID | Domaine | Fonctionnalité | Effort | Inspiration |
|---|---|---|---|---|
| F09 | Plateforme | **Recherche plein texte dans les cours et leçons** — Recherche instantanée dans le catalogue et dans un cours (FTS SQLite/Turso). | M | Coursera, Open edX, Codecademy |
| F10 | Plateforme | **Mode sombre** — Variante sombre des jetons de design, par préférence utilisateur. | S | Coursera, Moodle |
| F29 | Étudiant | **TP à tests automatiques avec tests cachés** — Exercice de code corrigé par tests, retour immédiat, note manuelle complémentaire possible. | L | Codecademy, nbgrader, Exercism, Boot.dev |
| F30 | Étudiant | **Test de positionnement qui propose de sauter des modules** — Évaluation d'entrée par parcours, modules acquis pré-validés. | M | Didask, Pix, Digiforma, Codecademy |
| F31 | Étudiant | **Page de révision générée avant évaluation** — Récapitulatif des notions et erreurs avant un quiz ou examen. | S | freeCodeCamp, Quizlet |
| F32 | Étudiant | **Projet final avec galerie de rendus** — Énoncé, dépôt, retours de l'enseignant et des pairs ; certificat pointant vers le projet. | M | Domestika, Skillshare, OpenClassrooms, Maven |
| F33 | Étudiant | **Quiz en chaîne avec explication d'erreur** — Une bonne réponse débloque la suivante ; explication immédiate sinon. | S | Boot.dev |
| F34 | Étudiant | **Guide PDF imprimable par cours** — Synthèse téléchargeable des points clés et exercices. | S | MasterClass, Thinkific, LinkedIn Learning |
| F35 | Étudiant | **PWA installable aux couleurs de l'école** — Installation sur mobile avec logo et couleurs de l'école, consultation hors ligne des leçons lues. | M | SchoolMaker, Thinkific, Mimo |
| F36 | Étudiant | **Rappels de reprise après inactivité** — E-mail après deux jours sans progression et rappel avant échéance, désactivable. | M | Thinkific, Maven, TalentLMS |
| F40 | Engagement | **Objectif quotidien choisi par l'étudiant** — Objectif modulable (2, 5, 15 minutes) suivi sur l'accueil. | S | Sololearn, Brilliant, Duolingo |
| F41 | Engagement | **Classement par classe ou école, avec saisons** — Remise à zéro périodique pour relancer le défi ; pseudonymisation possible. | S | Circle, Duolingo, Khan Academy |
| F42 | Engagement | **Défi du jour avec archive** — Un exercice quotidien, archive rejouable. | M | freeCodeCamp, LeetCode |
| F43 | Engagement | **Mini-jeux de code branchés sur les blocs** — Bac à sable CSS (Flexbox), SQL narratif, regex, commandes shell ; déblocage progressif. | L | Flexbox Froggy, SQL Murder Mystery, Regex Crossword, Vim Adventures |
| F44 | Engagement | **Mini-jeux d'évaluation qui remontent un score** — Mots croisés de vocabulaire, devinette de commande, tri d'étapes d'algorithme. | M | Docebo Creator Games, Wordle-like |
| F56 | Enseignant | **Réactions agrégées et file de travail auteur** — Score de pertinence par leçon, tri des contenus à retravailler. | M | 360Learning |
| F57 | Enseignant | **Message ciblé « aux étudiants qui… »** — Relancer ceux qui n'ont pas rendu ou ont moins de X %. | S | Canvas, Google Classroom, SchoolMaker |
| F58 | Enseignant | **Devoirs avec grille et centre de correction** — Dépôt, accepter ou renvoyer avec commentaire, historique ; remise native pour ne pas dépendre d'un service tiers. | L | SchoolMaker, Thinkific, Coursera, GitHub Classroom |
| F59 | Enseignant | **Plan de cours IA affinable avant le contenu** — Génération du plan d'un cours, itération, puis seulement génération des leçons. | M | 360Learning, Coursera Course Builder, LearnWorlds |
| F60 | Enseignant | **Import d'un document ou PDF en leçon** — Modes Preserve (fidèle) ou Rethink (restructuré), brouillon relu. | L | Didask, 360Learning, Articulate Rise |
| F61 | Enseignant | **Circuit de relecture et commentaires internes** — Statuts en cours / à valider / validé, commentaires entre co-auteurs. | M | Didask, 360Learning, Articulate |
| F62 | Enseignant | **Historique de versions d'une leçon** — Comparaison côte à côte et restauration. | M | Open edX, LearnWorlds |
| F63 | Enseignant | **Bibliothèque d'activités partagées entre enseignants** — Clonage d'une activité ou d'un bloc depuis une bibliothèque commune. | M | Capytale, Open edX, Claroline |
| F64 | Enseignant | **Thèmes récurrents dans les questions** — Regroupement IA des questions par thème, par cours et période. | M | Udemy AI Assistant Insights, 360Learning |
| F65 | Enseignant | **Aperçu en tant qu'étudiant et bascule de rôle** — Simuler un rôle ou un étudiant, bascule dans l'en-tête. | S | TalentLMS, LearnWorlds |
| F72 | IA | **Surligner un passage pour poser une question à l'IA** — Question contextuelle sur la sélection de texte. | M | Educative, Thinkific |
| F73 | IA | **Revue post-quiz par l'IA** — Explique les erreurs et renvoie aux leçons concernées. | M | Thinkific, Duolingo Max |
| F74 | IA | **Fiches mémo et quiz d'entraînement générés à la demande** — Outils d'étude de l'étudiant à partir de la leçon, dans un cadre contrôlé. | M | Canvas IgniteAI, Quizlet, TalentLMS |
| F75 | IA | **Consignes pédagogiques globales et gabarits de prompts** — Ton, niveau, règles appliquées à toutes les générations. | S | 360Learning, Open edX |
| F76 | IA | **Feedback IA sur code sans solution** — Exécution de tests puis explication de l'échec par l'IA. | M | Codecademy, Boot.dev |
| F86 | Admin | **Journal d'audit des accès et actions** — Qui a accès à quoi, actions sensibles. | M | Open edX, Docebo, Thinkific |
| F87 | Admin | **Exports d'assiduité et attestation de réalisation** — Temps passé, connexions, PDF d'attestation pour financeurs. | M | SchoolMaker, Digiforma, Dendreo |
| F88 | Admin | **Relances automatiques d'inactivité** — Règles événementielles : inactivité, certificat expirant. | M | TalentLMS, Systeme.io, Circle |
| F89 | Admin | **Politique d'usage IA à accepter** — Consentement à la première utilisation. | S | Moodle, Open edX |

## P3 — Plus tard

| ID | Domaine | Fonctionnalité | Effort | Inspiration |
|---|---|---|---|---|
| F15 | Plateforme | **Passerelles LTI 1.3 / xAPI / SCORM** — Pour les écoles qui disposent déjà d'un LMS ; export des résultats. | L | DataCamp, TalentLMS, Chamilo, Nolej |
| F37 | Étudiant | **Essais multiples avec indices et notation avec certitude** — Mode interactif à indices progressifs et pénalité ; auto-évaluation CBM. | M | Moodle |
| F45 | Engagement | **Objectif collectif de classe** — Jauge commune alimentée par la progression individuelle. | S | Khan Academy |
| F46 | Engagement | **Quiz en direct avec podium** — Session synchrone sur téléphone, score à la vitesse et à la justesse. | L | Kahoot, Wooclap, Digiforma |
| F66 | Enseignant | **Correction IA sur grille avec validation humaine** — Brouillon de note et de feedback sur barème de l'enseignant, recours humain toujours possible. | L | Coursera, LearnWorlds, Chamilo, Canvas |
| F77 | IA | **Jeu de rôle avec persona IA** — Entretien technique, revue de code, soutenance ; scénario, objectifs, retour par objectif. | L | Udemy Role Play, Blackboard, LinkedIn Learning, MasterClass On Call |
| F78 | IA | **Conversations IA lisibles par l'enseignant** — Repérer les blocages et les notions mal comprises. | M | Kajabi, SchoolMaker, Circle |
| F90 | Admin | **API et webhooks** — Événements de fin de cours vers outils tiers. | M | Dendreo, Digiforma, Systeme.io |

## Ordre d'attaque suggéré

1. Socle : tous les P0 (modèle de contenu, branding, lecteur, quiz, éditeur, banque de questions, catalogue, gestion des écoles).
2. Différenciants : Q&R public/privé avec promotion en FAQ, atelier IA de quiz avec relecture.
3. Rétention : révisions espacées, séries, tableau de bord enseignant.
4. IA étudiant et devoirs, une fois les garde-fous admin en place.

