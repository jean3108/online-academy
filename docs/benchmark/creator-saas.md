# Benchmark fonctionnel — SaaS de création/vente de cours et communautés

Date de l'étude : 10 décembre 2026.
Périmètre : Teachable, Thinkific, Kajabi, Podia, LearnWorlds, Systeme.io, Skool, Circle, Maven, SchoolMaker (FR), Didask (FR).
Objectif : en tirer les fonctionnalités et les patterns UX à reprendre pour notre plateforme de formation en informatique (espaces étudiant / enseignant / admin, cursus composés de cours, éditeur par blocs, quiz assistés par IA, FAQ et questions publiques/privées, branding par école).

## Méthode et fiabilité des sources

- Sources primaires lues : pages produit, changelogs et centres d'aide officiels (Thinkific Updates, LearnWorlds What's new, Circle Product updates, Kajabi Updates et Help, Podia, Systeme.io, Skool Help, Maven Help et Resources, SchoolMaker, Didask Help).
- Sources secondaires : tests tiers datés 2026 (Learning Revolution, Digitiz, La Fabrique du Net, etc.). Plusieurs sont affiliées ou éditées par un concurrent : elles sont utilisées pour les prix et les limites, et signalées comme telles.
- Niveau de confiance indiqué par plateforme. Ce qui n'a pas pu être confirmé sur une source officielle est marqué « non confirmé ».
- Points non vérifiés de manière transversale : les options de connexion sociale n'ont été confirmées officiellement que pour Thinkific ; la mise en page exacte des lecteurs de leçon de Teachable, Kajabi, Podia et Circle n'a pas été lue sur une page officielle (pas d'accès à des comptes de démonstration).

---

## 1. Tableau de synthèse

| Plateforme | Positionnement | Structure pédagogique | Quiz / évaluation | IA créateur | IA apprenant | Communauté / Q&R | Multi-marque |
|---|---|---|---|---|---|---|---|
| Teachable | Vente de cours simple pour créateurs solo | Cours > sections > leçons | QCM auto-corrigés, note mini, tentatives max | Plan de cours, page de vente, quiz depuis leçons, sous-titres 70+ langues | Résumés de leçon | Commentaires sous leçon ; communauté en maintenance | Non |
| Thinkific | LMS créateur + offre entreprise (Plus) | Cours > chapitres > leçons (12 types), Learning Paths | Quiz, banques de questions, tirage aléatoire, devoirs, examens chronométrés | Brouillon de questions sur description, plan de cours | Thinker (tuteur dans la leçon, revue post-quiz) | Espaces liés aux cours, discussion par leçon | Oui : branding par cours, Learner Hub par groupe |
| Kajabi | Tout-en-un business du savoir | Cours > modules > sous-modules > leçons | 4 types de questions, auto + manuel, note de passage | Cofounder (plan, textes), MCP | Teaching Assistant (agent payant) | Communauté avec défis, classements | Non |
| Podia | Tout-en-un simple, recentré communauté (2026) | Cours > sections > leçons | Quiz QCM / réponse écrite, note de passage | Podia Agent, MCP | Non | Fil d'accueil, espaces, DM | Non |
| LearnWorlds | LMS le plus complet côté pédagogie | Cours > sections > activités ; programmes | 16 types, banques, examens serveur, correction IA sur barème | Assistant puis agents d'authoring | Learner AI Agent, Feedback Assistant | Espaces de communauté | Oui : marque blanche, groupes d'utilisateurs, sièges |
| Systeme.io | Tunnel de vente + email, cours en accessoire | Formation > modules > chapitres | QCM auto-corrigés | Non confirmé | Non | Communautés simples | Sous-comptes agence |
| Skool | Communauté gamifiée + « classroom » minimaliste | Cours > dossiers > pages | Aucun | Non | Non | Fil central, niveaux, classement | Non |
| Circle | Communauté premium + cours + IA | Espace « cours » > sections > leçons | Quiz simples | Circle AI (cours depuis une idée ou un webinaire) | Avatars (agents membres) | Espaces, DM, événements, gamification | Marque blanche, app brandée |
| Maven | Place de marché de cours en cohorte | Syllabus hebdomadaire > modules > leçons / projets / événements | Projets évalués par les pairs | Non confirmé | Non | Canaux par cohorte et par projet | Non |
| SchoolMaker | Programmes à étapes orientés résultats (FR) | Programme > sections > leçons > étapes à valider | Quiz, devoirs corrigés | Quiz depuis une leçon | Coachs IA, correction IA d'étape | Communauté, consultations | Limité (logo + couleur) |
| Didask | LMS/LXP d'entreprise, IA pédagogique (FR) | Programme > projet > chapitre > module > granule | 6 types d'exercices, examen final, test de positionnement | Génération de granules depuis documents | Assistant d'apprentissage, coach IA | Messagerie de groupe | Oui : espaces de formation étanches |

---

## 2. Fiches détaillées

### 2.1 Teachable

Positionnement : outil simple de vente de cours, coaching et téléchargements pour créateurs indépendants. Pas de plan gratuit ; Starter 39 $/mois (7,5 % de commission), Builder 89 $, Growth 189 $ (source tierce, octobre 2026). Confiance : moyenne (peu de pages officielles détaillées accessibles).

Côté apprenant
- Reprise automatique là où l'on s'est arrêté, suivi de progression.
- Bouton « Complete and continue » pour valider une leçon et passer à la suivante.
- Commentaires sous chaque leçon, réponses en fil, modération préalable optionnelle.
- Applications iOS/Android gratuites sur tous les plans.
- Certificats de fin de cours (Growth et plus).

Côté enseignant
- Constructeur de curriculum sections/leçons ; contenus vidéo, audio, PDF, texte, images.
- « Course compliance » : ordre des leçons imposé, 90 % de la vidéo vue obligatoire, quiz noté à réussir avec score minimal et nombre maximal de reprises (jusqu'à 99). Si un étudiant épuise ses essais, il reste bloqué et l'enseignant reçoit un email ; remise à zéro par étudiant depuis sa fiche.
- IA : « Course Starter » (plan de cours + page de vente depuis un titre et une description), générateur de quiz (on sélectionne des leçons puis « Generate questions »), transcription et traduction en 70+ langues, résumés.
- Produit « coaching » natif : jalons, tâches, formulaire d'accueil, prise de rendez-vous.
- Diffusion progressive (drip) ou tout d'un coup.

Côté administration
- 1 siège admin (Starter/Builder), 5 (Growth) ; rôles personnalisés à partir de Growth.
- Rapports : complétion par leçon, statistiques vidéo, résultats de quiz, progression par étudiant.
- Gestion de la TVA/taxes par teachable:pay.

Limites constatées : pas de parcours multi-cours, pas de SCORM, pas de vidéo interactive, communauté fermée aux nouvelles écoles, analytique basique.

À retenir : le trio de règles de conformité (ordre, pourcentage de vidéo, quiz réussi) exposé comme trois interrupteurs simples par cours ; l'alerte à l'enseignant quand un étudiant a épuisé ses tentatives.

Sources
- https://teachable.com/ai-hub
- https://teachable.com/ai-quiz-generator
- https://teachable.com/student-experience
- https://intercom.help/teachableknowledgebase/en/articles/11682463-course-compliance
- https://www.learningrevolution.net/teachable-review/

### 2.2 Thinkific

Positionnement : LMS pour créateurs et, via Thinkific Plus, pour académies d'entreprise et organismes certifiants. C'est la plateforme qui a le plus livré côté apprentissage en 2026. Prix (source tierce) : Start 109 $/mois, Grow 219 $, Expand 499 $, Plus sur devis. Confiance : élevée (changelog officiel lu mois par mois).

Côté apprenant
- Learner Hub : page d'accueil de l'apprenant avec « Continue Learning », bibliothèque, widgets.
- Checklist « Get Started » sur l'accueil (photo de profil, première leçon, rejoindre la communauté, installer l'app) ; l'admin choisit les items.
- Formulaire d'onboarding au premier passage, réponses enregistrées dans le profil.
- Séries hebdomadaires : une plante gagne une feuille chaque semaine où une leçon est terminée.
- Objectifs personnels : trois objectifs suggérés par l'IA selon les inscriptions, ou saisie libre (Plus).
- Planificateur de sessions d'étude : jours, heure et durée par cours, export en événements récurrents dans l'agenda avec lien vers le cours.
- Learning Paths : les cours suivants apparaissent verrouillés dans la bibliothèque (Plus).
- Thinker, assistant IA : question sur un texte surligné dans la leçon, réponses en streaming, suggestions de prompts, revue post-quiz qui explique les erreurs et renvoie aux leçons concernées, conversations multiples reprises plus tard.
- Écran de fin de cours avec « Get your certificate ».
- Connexion sociale Facebook, Google, LinkedIn et Apple, activable par l'admin ; les champs personnalisés sont demandés sur une seconde page.

Côté enseignant
- Nouveau constructeur de cours (par défaut depuis septembre 2026) à base de blocs : texte enrichi, audio, présentation (un PDF devient des diapositives, narration optionnelle, complétion à la dernière diapo), événement en direct (Zoom, Meet, lien), sondage, devoir, quiz, discussion.
- Quiz : tirage aléatoire d'un sous-ensemble de questions à chaque tentative, duplication en un clic, réordonnancement par glisser-déposer, import de banques de questions en .xlsx, images dans les questions et les réponses.
- IA quiz : l'enseignant décrit ce qu'il veut évaluer, l'IA rédige un brouillon, il édite avant publication.
- Devoirs : approbation manuelle ou automatique, en masse, historique des soumissions, devoir comme prérequis.
- Drip par date calendaire ou N jours après inscription.
- Leçons en aperçu gratuit, avis étoilés sur le cours.
- Discussion par leçon reliée à un espace de communauté (les messages apparaissent aux deux endroits).
- Certifications avec champs CEU/crédits.

Côté administration
- Rôles personnalisés, limités à certains cours, communautés ou groupes (Plus).
- « Mark Complete » et « Reset Progress » individuels ou en masse ; inscription à plusieurs produits en une fois.
- Désactivation/réactivation de comptes sans suppression.
- Journal d'activité sur 90 jours (Plus) ; attributs utilisateur et champs de cours personnalisés.
- Tableau de bord examens, rapport unifié quiz/sondages, tableau de bord certifications.
- Limite de places par cours avec badge « Almost full » à 75 % puis « Sold out ».
- Branding par cours (logo, couleur principale, police) et Learner Hub brandé par groupe avec catalogue dédié (Plus).
- Thinker côté admin : limite de réponses par apprenant, contrôle des contenus accessibles, garde-fous sur les quiz.

À retenir : le branding par cours et par groupe (réponse directe à notre besoin « une école = une marque sur un contenu partagé ») ; la revue post-quiz par l'IA ; « question sur le texte surligné » ; la checklist d'onboarding ; les actions de support en masse.

Sources
- https://www.thinkific.com/updates/
- https://www.thinkific.com/updates/october-2026-product-update-2/
- https://www.thinkific.com/updates/october-2026-product-update/
- https://www.thinkific.com/updates/learning-paths-quizzes-and-the-latest-august-updates/
- https://www.thinkific.com/updates/certifications-custom-roles-and-the-latest-july-updates/
- https://www.thinkific.com/updates/make-thinkific-yours-take-more-control-with-the-latest-june-updates/
- https://support.thinkific.com/hc/en-us/articles/360030359074
- https://www.learningrevolution.net/thinkific-review

### 2.3 Kajabi

Positionnement : plateforme tout-en-un haut de gamme (site, email, tunnels, cours, communauté, coaching). Prix (source tierce) : Basic 179 $/mois, Growth 249 $, Pro 499 $. Confiance : moyenne à élevée (aide officielle lue pour les quiz et les modules).

Côté apprenant
- Cours en modules, sous-modules et leçons (vidéo ou audio, texte, fichiers, quiz).
- Quiz : toutes les questions sur une seule page, reprise possible à tout moment, seule la dernière soumission est visible.
- Communauté : défis (renommables, par exemple « Quêtes »), classements hebdomadaire / mensuel / global, rencontres en direct, messagerie.
- Teaching Assistant : chat dans le cours qui répond à partir des leçons et cite l'horodatage vidéo où la notion est traitée.

Côté enseignant
- Quiz à 4 types de questions : choix unique, cases à cocher, réponse courte, dépôt de fichier. Auto-correction pour les deux premiers, correction manuelle avec commentaire par réponse puis « Publish grade » pour les autres.
- Questions notées ou non notées, explication par option, masquage des bonnes réponses, import d'un quiz depuis un autre cours.
- Étiquette (tag) attachée à une option de réponse, ajoutée au profil pour segmenter.
- Verrouillage d'un module jusqu'à la réussite d'un quiz ; drip par nombre de jours.
- Cofounder (inclus) : interroge le créateur sur son expertise, propose un plan de cours, rédige leçons, emails et pages ; ne produit que des brouillons.
- Duplication en un clic d'un cours.

Côté administration
- Universal Inbox : toutes les conversations de l'agent IA y arrivent, un humain peut reprendre la main.
- Serveur MCP pour piloter le compte depuis un assistant IA externe.
- Export CSV des résultats de quiz.

Limites : la fonctionnalité « Assessments » historique a été retirée au profit des quiz ; impossible de verrouiller une leçon ou un quiz isolé (seulement un module) ; les agents IA sont payants en supplément.

À retenir : la boîte de réception unifiée avec reprise humaine des conversations IA ; la citation de l'horodatage vidéo dans les réponses ; les questions « non notées » dans un quiz noté.

Sources
- https://www.kajabi.com/updates
- https://www.kajabi.com/updates/cycles/westwind/
- https://www.kajabi.com/blog/what-is-kajabi-expert-agents
- https://help.kajabi.com/articles/products/courses/course-quizzes
- https://help.kajabi.com/articles/products/courses/course-modules
- https://help.kajabi.com/articles/products/courses/lock-content-in-your-course-product
- https://kajabi.com/features/communities
- https://help.kajabi.com/articles/products/community/create-a-community-challenge
- https://www.learningrevolution.net/kajabi-ai/

### 2.4 Podia

Positionnement : tout-en-un simple pour créateurs, reconstruit autour de la communauté en juin 2026. Plans Mover 49 $/mois (5 % de commission), Shaker 99 $, Earthquaker 179 $ ; plus de plan gratuit. Confiance : élevée pour les prix et les cours (pages officielles).

Côté apprenant
- Fil d'accueil unique où apparaissent discussions, nouveautés, nouveaux produits et événements.
- Tableau de bord avec tous les cours achetés, progression et prochaine étape.
- Fil de commentaires optionnel dans la leçon.
- Leçons d'aperçu gratuites avant achat.
- Certificats de complétion automatiques et personnalisables.

Côté enseignant
- Types de leçon : vidéo/audio, texte enrichi, fichier, contenu intégré (1 900+ embeds), quiz.
- Quiz QCM ou réponse écrite, avec note de passage qui déverrouille la leçon suivante ; consultation des tentatives par étudiant.
- Drip, date de démarrage future, leçons verrouillées, durée d'accès limitée, nombre de places limité, pré-lancement et liste d'attente, cohortes.
- Podia Agent : transforme des notes en brouillon de cours ou ajoute une leçon ; demande une validation avant toute publication ou envoi.

Côté administration
- Analytique : taux de complétion par leçon et par quiz, points de décrochage, vue par étudiant.
- Import CSV pour donner accès en masse ; licences groupées pour équipes et écoles.

À retenir : un seul espace partagé créateur/membre au lieu de deux interfaces séparées ; l'approbation explicite avant qu'un agent IA publie quoi que ce soit.

Sources
- https://www.podia.com/pricing
- https://www.podia.com/online-courses
- https://www.podia.com/articles/meet-the-new-podia
- https://help.podia.com/en/articles/14046432-what-changes-in-the-new-podia

### 2.5 LearnWorlds

Positionnement : le LMS le plus riche pédagogiquement de cette famille (évaluations, vidéo interactive, SCORM, marque blanche), avec une offre « High Volume & Corporate ». Confiance : élevée (pages produit et changelog officiels).

Côté apprenant
- Lecteur de cours avec chemin de navigation latéral, habillages (« skins »), navigation libre ou séquentielle, barre de progression.
- Vidéo interactive : questions et notes à des horodatages précis.
- Examens avec chronomètre mesuré côté serveur et reprise automatique si l'apprenant quitte la page.
- Feedback IA à la soumission, puis « Feedback Assistant » : l'apprenant pose des questions de suivi sous chaque réponse corrigée (nombre limité par l'enseignant).
- Learner AI Agent : tuteur dont l'admin règle les connaissances, les consignes et l'approche pédagogique (octobre 2026, plan Corporate).
- Certificats avec identifiant et lien public de vérification.
- Accessibilité clavier et lecteur d'écran étendue aux examens et certificats (novembre 2026).

Côté enseignant
- 16 types de questions : QCM, vrai/faux, appariement, ordonnancement, texte à trous, réponse courte, devoir texte ou fichier, enregistrement audio/vidéo, devoir corrigé par IA, dialogue guidé par IA.
- Trois formats : examen noté, auto-évaluation (pas de note, corrigé affiché, reprises), formulaire/sondage.
- Banque de questions réutilisable ; import depuis un autre test ou un tableur ; « Import & Sync » garde les copies liées à l'original.
- Ordre aléatoire, retour en arrière interdit, nombre de tentatives, note de passage.
- Correction IA d'un devoir texte selon un barème rédigé par l'enseignant ; bascule en correction manuelle si les crédits IA sont épuisés.
- Génération de questions depuis des fichiers, du texte collé ou le contenu du cours, avec réponses et feedback ; édition par requête unique avec résumé des changements et restauration de la version précédente en un clic.
- Réglage du feedback IA : focus, type, longueur, sévérité, ton.
- IA pendant l'examen réglable : désactivée, indices sans réponse, ou réponses.
- Générateur de plan de cours avec paramètres (nombre de sections, activités par section, niveau, public, ton, approche pédagogique) et itération : régénérer, proposer une alternative, changer le type d'une activité, reformuler.
- Review Center pour corriger, rédiger ou régénérer un feedback.
- Étiquetage des apprenants selon leurs réponses ; variables de personnalisation (nom, score).

Côté administration
- 17 rôles prédéfinis, classés en 4 niveaux selon la page produit (administratif, pédagogique, reporting, gestion), et 60+ permissions ; outils « Compare » et « Simulate » pour vérifier un rôle avant de l'attribuer.
- Rôles pédagogiques distincts : créateur de cours, instructeur (cours assignés seulement), assistant (correction seulement).
- Groupes d'utilisateurs avec gestionnaire dédié, navigation de site et inscriptions propres au groupe ; sièges pour le B2B.
- Carnet de notes par cours, export des résultats.
- Marque blanche, constructeur de site, application mobile brandée, clonage d'école.
- Serveur MCP (lecture seule possible, connexions révocables).

À retenir : c'est la référence pour notre module quiz. En particulier le triptyque examen / auto-évaluation / sondage, la banque de questions synchronisée, la boucle d'itération IA avec résumé des changements et annulation, et le réglage du niveau d'aide de l'IA pendant l'épreuve.

Sources
- https://www.learnworlds.com/features/
- https://www.learnworlds.com/assessment-builder/
- https://www.learnworlds.com/ai-assistant/
- https://www.learnworlds.com/whats-new/
- https://www.learnworlds.com/product/features/custom-user-roles/
- https://www.learnworlds.com/product/updates/user-groups/
- https://support.learnworlds.com/support/solutions/articles/12000053451-how-to-customize-your-course-player-and-course-navigation
- https://www.learnworlds.com/interactive-video
- https://thenextweb.com/news/learnworlds-lets-you-build-a-full-online-course-business-with-ai

### 2.6 Systeme.io

Positionnement : outil marketing tout-en-un (tunnels, email, automatisations, affiliation) d'origine française, où la formation est un module parmi d'autres. Plan gratuit réel : 1 formation, 2 000 contacts ; Startup 17 €/mois, Webinar 47 €, Illimité 97 €. Confiance : élevée pour le périmètre, faible pour le détail des quiz.

Côté apprenant
- Espace membre sobre : modules, chapitres, vidéos, PDF, audio.
- Chapitres verrouillés tant que les précédents ne sont pas terminés.

Côté enseignant
- Éditeur glisser-déposer de modules et chapitres.
- Vidéo hébergée ou intégrée (YouTube, Vimeo, Wistia).
- Drip avec délai entre chapitres.
- Quiz à choix multiples auto-corrigés dans n'importe quel module.
- Packs de formations.
- Pas de génération native de certificats (indiqué par l'éditeur).

Côté administration
- Automatisations déclencheur > condition > action (par exemple « fin de formation » > ajout d'un tag > inscription à une autre formation).
- Suivi de progression par étudiant.
- Sous-comptes pour agences, marque blanche.
- Toutes les fonctionnalités sur tous les plans ; seules les limites changent.

À retenir : le modèle « tout est inclus, seules les limites montent », et le moteur d'automatisation déclencheur/condition/action branché sur les événements pédagogiques.

Sources
- https://systeme.io/fr/online-courses
- https://systeme.io/fr/features
- https://lesmakers.fr/avis-systemeio/
- https://www.lafabriquedunet.fr/logiciel/system-io

### 2.7 Skool

Positionnement : communauté gamifiée avec un espace de cours volontairement minimal. Hobby 9 $/mois (10 % de commission), Pro 99 $/mois (2,9 %). Confiance : élevée pour les mécaniques (aide officielle), moyenne pour les prix.

Côté apprenant
- Même interface pour tous les groupes ; la page fonctionnalités officielle liste Community, Classroom, Calendar, Gamification, Members, Leaderboards, Chat, Search et Notifications (la disposition exacte en onglets n'a pas été vérifiée sur un compte).
- Points : 1 point par « like » reçu sur un post ou un commentaire.
- 9 niveaux aux seuils 0, 5, 20, 65, 155, 515, 2 015, 8 015 et 33 015 points.
- Cours verrouillés visibles dans la liste, avec la condition de déblocage.
- Calendrier dans le fuseau du membre, rappels par email.
- Annuaire des membres, suivi et messagerie directe.

Côté enseignant
- Cours en dossiers et pages (vidéo, texte, fichiers).
- 5 modes d'accès par cours : ouvert, déblocage par niveau, achat unique, déblocage temporel (N jours après l'arrivée), privé ; combinables avec des paliers d'abonnement.
- Appels en direct intégrés ou lien Zoom.

Côté administration
- Suivi des paiements, échecs et renouvellements.
- Admins supplémentaires sur Pro.
- Annuaire public « Discovery » et avis des membres (août 2026).

Limites : ni quiz, ni devoirs, ni certificats ; personnalisation réduite au logo et à la couverture ; pas de domaine personnalisé.

À retenir : un périmètre fonctionnel très court et identique partout ; le contenu bonus débloqué par niveau ; montrer les cours verrouillés plutôt que les cacher.

Sources
- https://www.skool.com/features
- https://help.skool.com/article/145-how-does-level-locked-courses-work
- https://help.skool.com/article/23-how-to-set-permissions-for-a-course
- https://www.learningrevolution.net/skool-review/

### 2.8 Circle

Positionnement : plateforme communautaire premium (espaces, événements, cours, email) avec une forte couche IA en 2026. Prix annuels (source tierce) : Professional 89 $/mois, Business 199 $, Scale 419 $, Plus sur devis. Confiance : élevée (changelog officiel 2026).

Côté apprenant
- Barre latérale d'espaces regroupés ; un cours est un type d'espace à côté des discussions, du chat et des événements.
- Checklist « Get Started » web et mobile (août 2026).
- Chapitres vidéo générés par IA (octobre 2026).
- Avatars : agents IA côté membre, qui répondent dans le ton du créateur et passent la main à un humain selon des règles.
- Points, niveaux, badges, classements ; carte interactive des membres.
- Salles en direct avec sous-groupes (jusqu'à 10).

Côté enseignant
- Constructeur de cours redessiné avec parcours visuels et vue curriculum (juin-juillet 2026).
- Sections et leçons (vidéo, audio, texte, fichiers), drip, quiz, cohortes.
- Circle AI : génère un cours depuis une idée ou transforme un webinaire enregistré en cours ; convertit un cours autonome en cohorte.
- Enregistrement d'écran intégré jusqu'à 30 minutes (mars 2026).

Côté administration
- Workflows visuels avec branches SI/SINON : accueil, relance des inactifs, placement en cohorte, attribution de badges.
- Bots : agents côté admin qui exécutent des tâches récurrentes planifiées, avec étapes d'approbation.
- Tableau de bord des agents IA : engagement et taux de résolution.
- Attribution manuelle de points et remises à zéro planifiées pour les défis.
- Marque blanche (domaine, CSS/JS, thèmes), application brandée sur Plus.
- 2FA, serveur MCP.

Limites : pas de certificats natifs ni de devoirs corrigés (source tierce) ; les agents IA sont réservés aux plans supérieurs.

À retenir : la séparation Bots (admin, planifiés) / Avatars (membres, conversationnels) ; les workflows à branches sur événements pédagogiques ; les remises à zéro de points pour relancer une saison.

Sources
- https://circle.so/_llms/product.md
- https://circle.so/product-updates
- https://circle.so/platform/courses
- https://www.learningrevolution.net/circle-review/

### 2.9 Maven

Positionnement : place de marché de cours en cohorte, en direct, donnés par des praticiens ; l'expert garde 90 % des ventes. Confiance : élevée pour le portail étudiant (aide officielle), mais la plupart des notes produit datent de 2024-2025.

Côté apprenant
- Accueil organisé par semaine : chaque module regroupe leçons, ressources, événements et projets sur une frise hebdomadaire.
- Navigation gauche : Home, Inbox, People, Channels.
- Écran de bienvenue avec compte à rebours avant l'ouverture du portail ; modules non publiés affichés avec cadenas et date.
- Événements : bouton « Join » à l'approche de l'heure, puis bouton d'enregistrement après la session.
- Projets soumis dans un canal public dédié, avec retours des pairs et de l'instructeur.
- Réflexions automatiques à trois moments : objectifs avant le cours, bilan à mi-parcours, synthèse finale.
- Rappels email 24 h avant une échéance ; résumé de la boîte de réception deux fois par jour au plus.
- Annuaire de la cohorte avec lien LinkedIn et message direct.
- Abonnement au calendrier en un clic.

Côté enseignant
- Syllabus : leçons, projets, événements, réflexions ; sections avant, pendant et après le cours calculées à partir des dates.
- Date de publication par module ; échéances suggérées par leçon.
- « Lightning Lessons » gratuites pour valider la demande et alimenter la liste email.
- Page de vente avec syllabus connecté et aperçus gratuits, emails planifiés, cohortes privées, achats d'équipe.
- Checklist de lancement de cours.

Côté administration (plateforme)
- Garantie de remboursement jusqu'à mi-parcours.
- Règle éditoriale : les vidéos ne peuvent pas être majoritairement générées par IA.
- Données d'attribution : comment chaque étudiant a découvert le cours.

À retenir : la frise hebdomadaire comme page d'accueil d'un cours daté ; les trois réflexions automatiques ; un canal de discussion par projet.

Sources
- https://maven.com/teach
- https://maven.com/resources
- https://help.maven.com/en/articles/9081204-student-home
- https://help.maven.com/en/articles/5597459-syllabus
- https://help.maven.com/en/articles/12240853-maven-instructor-policy-guidebook
- https://skillscouter.com/maven-review/

### 2.10 SchoolMaker (FR)

Positionnement : plateforme française pour vendre des programmes structurés et accompagnés plutôt que de simples vidéos ; 1 800+ experts annoncés. Lite 39 $/mois, Starter 119 $, Pro 199 $, Business 299 $ ; aucune commission. Confiance : élevée pour les fonctionnalités (site officiel + test Digitiz).

Côté apprenant
- Chaque leçon se termine par des étapes à valider : case à cocher, texte, lien, fichier, quiz, formulaire ou message dans la communauté.
- Devoirs rendus, puis acceptés ou renvoyés par l'enseignant.
- « Réussites » qui débloquent des badges (juin 2026) ; points, niveaux et classement.
- Une question posée sous une leçon remonte dans la communauté avec le chemin exact de la leçon.
- Coachs IA accessibles selon l'offre achetée.
- Application web installable (PWA) au nom et au logo de l'école.

Côté enseignant
- Programme > sections > leçons (vidéo, audio, PDF, texte, embeds) ; drip ou progression bloquante ; import SCORM.
- Tableau des corrections qui centralise tous les devoirs ; relance email d'un élève bloqué.
- Consultations : les questions des élèves sont regroupées et traitées dans une seule vidéo, chaque question reçoit un repère horaire, les vidéos sont archivées par thème.
- Génération d'un quiz depuis une leçon.
- Coach IA configuré en moins de deux minutes : consignes + formations et documents de référence ; peut être assigné à la correction d'une étape.
- Lecture des conversations élèves/coach pour repérer les points de blocage.
- Collecte automatisée de témoignages.

Côté administration
- Modérateurs à permissions fines, comptes d'équipe.
- Exports du temps passé, de la progression et de l'historique de connexion, utiles aux dossiers CPF et Qualiopi.
- Limite d'appareils par compte contre le partage d'identifiants.
- API, webhooks, serveur MCP (octobre 2026) ; clé OpenAI ou OpenRouter personnelle possible.
- Personnalisation volontairement limitée : logo, visuels, une couleur principale.

À retenir : l'étape à valider comme unité d'action ; la question sous leçon qui devient un post contextualisé ; les consultations vidéo horodatées ; les exports Qualiopi, pertinents pour le marché français.

Sources
- https://schoolmaker.com/
- https://schoolmaker.com/fr/fonctionnalites/coach-ia.md
- https://schoolmaker.com/fr/releases/ai-coach-update
- https://digitiz.fr/schoolmaker/
- https://www.lafabriquedunet.fr/logiciel/schoolmaker

### 2.11 Didask (FR)

Positionnement : écosystème français LMS + LXP + outil auteur + coach IA pour l'entreprise, fondé sur les sciences cognitives. Tarif sur devis (un site tiers cite 10 000 € HT par an pour 50 apprenants, non confirmé). Confiance : élevée pour le modèle de contenu (glossaire officiel).

Côté apprenant
- Granules de 1 à 3 minutes ; modules de 10 à 15 minutes centrés sur un objectif.
- Espace personnel : formations assignées, progression, certificats ; onglet Formations avec cartes et filtres.
- Test de positionnement qui pré-valide les modules déjà maîtrisés.
- Entraînement de fin de module généré par IA en trois formats : Flash, Standard, Approfondi.
- Flashcards, micro-défis (3 à 5 actions pratiques par module), « message clé » à acquitter avant de continuer.
- Assistant d'apprentissage dans le cours ; coach IA hors cours ; indice de fiabilité indiquant si la réponse vient de la base de connaissances ou du modèle.
- Mise en situation conversationnelle avec bouton « arrêter et générer le feedback ».

Côté enseignant
- Deux familles de granules : information (texte, image, liste, vidéo, audio, dialogue, document, embed) et exercice.
- 6 types d'exercices : QCM, ordonnancement, catégorisation, matrice, image interactive, question ouverte (corrigée par IA à partir d'une réponse modèle).
- Génération IA d'un granule ou d'une séquence depuis des PDF, vidéos ou transcriptions, en mode « Preserve » (garde la structure source) ou « Rethink » (restructure librement).
- Narrateur et protagonistes récurrents dans les cours générés.
- Assistant de rédaction (reformuler, raccourcir, développer) ; traduction IA avec export XLIFF.
- Commentaires de relecture sur les granules et statuts de conception : en cours, à valider, validé.
- Module d'évaluation / examen final sans feedback immédiat et avec score minimal.

Côté administration
- Rôles : admin, auteur, coach (plateforme, espace ou groupe), manager, apprenant, chacun avec un périmètre.
- Espaces de formation étanches (par filiale, par client) ; groupes ; affectations avec dates et échéance ; relances automatiques.
- Licences réutilisables ou crédits à usage unique.
- Statistiques : décrochage par granule, temps d'engagement actif (pause automatique après 15 minutes d'inactivité), rapport d'activité et attestation administrative pour les financeurs.
- SSO (SAML, OIDC), MFA par email, API publique, SCORM Connect, champs personnalisés.
- Couleurs de thème, bannière et étiquettes de thème pour le catalogue.

À retenir : le granule court avec un seul objectif ; les modes Preserve/Rethink de génération ; le test de positionnement ; le circuit de relecture avant publication ; l'espace de formation étanche comme modèle de multi-école.

Sources
- https://www.didask.com/
- https://didask.com/en
- https://help.didask.com/en/articles/775274-didask-glossary-understanding-platform-vocabulary
- https://help.didask.com/en/articles/428468-choosing-the-right-exercise-granule-type
- https://www.capterra.com/reviews/231817/Didask

---

## 3. Enseignements transversaux

1. L'IA créateur est devenue un standard, et le différenciateur est la boucle d'itération. Teachable, Thinkific, LearnWorlds et SchoolMaker génèrent un brouillon de quiz depuis une leçon ou une description. Seule LearnWorlds documente une vraie itération : modification par requête, résumé des changements, restauration de la version précédente. Aucune ne publie sans validation humaine.
2. Le tuteur IA dans la leçon s'est généralisé en 2026 (Thinkific Thinker, Kajabi Teaching Assistant, LearnWorlds Learner Agent, Circle Avatars, SchoolMaker, Didask). Les garde-fous communs : périmètre de connaissances choisi par l'enseignant, quota par apprenant, comportement réglable pendant les évaluations, conversations lisibles par l'enseignant.
3. Les conversations IA sont une source d'analytique. Kajabi les verse dans une boîte de réception avec reprise humaine, SchoolMaker s'en sert pour repérer les blocages, Circle mesure le taux de résolution.
4. La question contextualisée est le bon modèle de Q&R : discussion par leçon reliée à la communauté (Thinkific), question sous leçon remontée avec son chemin (SchoolMaker), question sur le texte surligné (Thinkific). Aucune des sources lues ne décrit un choix public/privé par question : c'est une place à prendre.
5. Trois niveaux de quiz coexistent : auto-évaluation formative, examen noté, sondage. Les options attendues sont la banque de questions, le tirage aléatoire, la note de passage, le nombre de tentatives, le chronomètre côté serveur et le quiz comme verrou de progression.
6. Le verrouillage de progression suit quatre mécaniques : ordre imposé, drip (date fixe ou N jours après inscription), prérequis (quiz réussi, devoir approuvé), et niveau de gamification (Skool).
7. La page d'accueil étudiant converge vers : « reprendre où j'en étais », checklist de démarrage, prochaines échéances et événements, série hebdomadaire.
8. La gamification efficace reste légère : points, niveaux, classement, badges, séries. Circle ajoute les remises à zéro par saison.
9. Le multi-marque existe à trois granularités : par cours (Thinkific), par groupe avec catalogue et accueil dédiés (Thinkific Plus, LearnWorlds), par espace étanche (Didask). Les éléments de marque retenus partout sont le logo, une couleur principale et une ou deux polices.
10. Les rôles pédagogiques utiles sont au nombre de trois (créateur de cours, instructeur sur cours assignés, assistant correcteur), plus un gestionnaire de groupe et un rôle en lecture seule.
11. Les outils de support en masse réduisent la charge admin : marquer comme terminé, réinitialiser la progression, inscrire à plusieurs cours, désactiver un compte sans le supprimer, journal d'activité.
12. Pour le marché français : exports de temps passé et d'assiduité (CPF, Qualiopi), hébergement en Europe, interface en français.
13. La connexion sociale Google, Facebook, LinkedIn et Apple est confirmée chez Thinkific, avec un second écran pour compléter le profil.

---

## 4. Recommandations pour notre plateforme

Priorité haute
- Modèle de contenu : Cursus > Cours > Module > Leçon > Blocs. Blocs : texte enrichi, code, vidéo, audio, PDF en diapositives, embed, quiz, devoir, sondage, événement en direct, message clé.
- Quiz : trois modes (auto-évaluation, examen, sondage) ; types QCM, choix multiple, vrai/faux, ordonnancement, appariement, texte à trous, réponse courte, question ouverte, exercice de code ; banque de questions ; tirage aléatoire ; note de passage ; tentatives ; chronomètre serveur.
- Atelier IA de quiz : sources (leçon, texte collé, fichier), paramètres (nombre, difficulté, types), puis itération par consigne avec différentiel, acceptation question par question et annulation.
- Q&R par leçon avec choix public/privé à la publication, réponse de l'enseignant, promotion d'une question en FAQ du cours.
- Branding par école : logo, couleur principale, polices, bannière ; appliqué au catalogue, au lecteur et aux certificats sans dupliquer le contenu.
- Accueil étudiant : reprise, checklist de démarrage, échéances, série hebdomadaire.
- Connexion Google, LinkedIn, Facebook, Apple avec écran de complétion de profil.

Priorité moyenne
- Règles de progression par cours : ordre imposé, drip, quiz ou devoir prérequis.
- Tuteur IA dans la leçon : question sur une sélection de texte, revue post-quiz, quota par étudiant, réglage pendant les examens.
- Centre de correction unique pour les devoirs, avec correction IA sur barème.
- Rôles : admin, créateur de cours, instructeur, assistant, gestionnaire d'école, étudiant.
- Actions en masse et journal d'activité.
- Certificats avec identifiant et page publique de vérification.

Priorité basse
- Gamification : points, niveaux, badges, classement par saison.
- Mode cohorte : frise hebdomadaire, réflexions avant / pendant / après, canal par projet.
- Test de positionnement, flashcards, entraînement de fin de module en trois durées.
- Exports d'assiduité pour Qualiopi.
- Circuit de relecture des contenus (en cours, à valider, validé).
