# Benchmark fonctionnel — LMS académiques, LMS d'entreprise et outils français pour organismes de formation

> Famille étudiée : Moodle (5.1 / 5.2), Canvas, Google Classroom, Blackboard Ultra, Open edX (Ulmo / Verawood), 360Learning, Docebo, TalentLMS, Articulate Rise, Chamilo 2.0, Claroline Connect, Digiforma, Dendreo, et le cadre Qualiopi (émargement, assiduité, attestations, suivi).
>
> Date du relevé : 10 décembre 2026. Objectif : alimenter la conception d'une plateforme de formation en informatique (espaces étudiant / enseignant / admin, cursus composés de cours, éditeur de cours par blocs, quiz avec génération assistée par IA, FAQ et questions publiques/privées, branding par école).

## 0. Méthode et limites

- 14 recherches web exécutées, puis lecture directe des pages officielles (produit, tarifs, documentation, notes de version) : une trentaine de pages lues. Le quota de recherche de la session (partagé entre agents) a été atteint en cours de route ; la suite du travail s'est faite uniquement par lecture directe d'URL officielles déjà identifiées.
- Niveau de preuve indiqué dans chaque fiche :
  - **[V]** = vérifié dans cette session sur une source citée (liens en fin de fiche et en section 9).
  - **[C]** = connaissance produit générale (documentation historique des éditeurs), **non re-vérifiée dans cette session**. À confirmer avant de s'en servir comme argument.
- Pages non lues (protection anti-robot ou erreur serveur) : guides utilisateur Articulate (community.articulate.com), aide Anthology (help.anthology.com, page AI Design Assistant), FAQ Centre Inffo sur la FOAD, page Qualiopi du ministère du Travail, guide de lecture Qualiopi AFNOR (le lien renvoie désormais vers la page d'accueil). Pour ces sujets, les informations viennent de sources secondaires citées (universités, FFFOD, éditeurs) ou sont marquées [C].
- Les chiffres commerciaux (nombre de clients, taux de satisfaction, « 3x plus rapide ») sont des déclarations des éditeurs, non vérifiées de façon indépendante.

---

## 1. Synthèse exécutive — ce qu'il faut retenir pour notre plateforme

1. **La génération de quiz par IA est devenue une fonction standard en 2026**, et tous les éditeurs convergent vers le même flux : *choisir le contexte source* (contenu du cours, documents) → *régler quelques paramètres* (nombre, types, difficulté ou niveau de Bloom) → *générer* → *écran de relecture* où l'enseignant sélectionne, édite ou régénère → *ajout à une banque de questions*. La relecture humaine est partout obligatoire et rappelée dans l'interface (Canvas, Blackboard, Open edX, Chamilo, Rise, Docebo).
2. **La limite la plus fréquente : un seul type de question généré** (QCM à réponse unique chez Canvas et Open edX). Générer plusieurs types (QCM, réponses multiples, vrai/faux, texte à trous, appariement, ordre) avec feedback par réponse est un vrai différenciateur — Rise, Docebo et Blackboard le font en partie.
3. **Les garde-fous IA côté admin sont attendus** : activation par site / cours / activité (Moodle 5.1), consignes globales imposées à toute génération (« prompt management » de 360Learning, profils de prompts d'Open edX), plafonds d'usage pour maîtriser le coût (Chamilo), tuteur IA désactivé pendant les examens (Chamilo), étiquetage du contenu généré.
4. **Structure de contenu à 3–4 niveaux partout** : Programme/Parcours → Cours → Section/Module → Leçon/Unité → Blocs. Les « parcours » sont des suites ordonnées de cours avec déverrouillage séquentiel, échéances et certificat (TalentLMS Learning Paths, Moodle Workplace Programs, Docebo, 360Learning Paths).
5. **Réutiliser un même contenu dans plusieurs cours sans le dupliquer** est le sujet de fond d'Open edX (bibliothèques de contenu avec synchronisation et aperçu des changements côte à côte) et de Canvas (Blueprint courses). C'est exactement notre besoin « un seul cours pour deux écoles ».
6. **Le branding multi-école existe sous trois formes** : sous-portails avec thème propre (TalentLMS Branches, Moodle Workplace tenants, Docebo Extended Enterprise), profils de marque appliqués au contenu (Articulate Brands, thèmes Docebo Creator), et jetons de design (Open edX design tokens). La bonne combinaison pour nous : jetons CSS par école + contenu unique.
7. **Questions des étudiants** : trois modèles complémentaires — commentaire privé enseignant/étudiant vs commentaire de classe (Google Classroom), forum contextualisé à chaque étape du cours avec votes et résolution par lot (360Learning), forum Questions/Réponses (Moodle). L'IA commence à rédiger des brouillons de réponse que l'enseignant valide (Blackboard AVA).
8. **Le signal qualité remonté par les apprenants** (réactions « utile / confus / obsolète » sur chaque activité → score de pertinence visible des auteurs, 360Learning) est simple à implémenter et très utile pour faire vivre un catalogue.
9. **Le lecteur de leçon gagnant** : index du cours dans un tiroir latéral repliable avec état d'achèvement, contenu centré, « précédent / suivant » permanent, bouton d'achèvement en pied collant, vérifications de connaissances non notées intercalées (Moodle 5.2, Open edX, Blackboard Ultra, Rise).
10. **Tableau de bord étudiant** : reprise en un clic, échéances à venir, progression par cours ; **tableau de bord enseignant** : vue d'ensemble des activités, étudiants en difficulté, questions ouvertes à traiter (Google Classroom 2026, Moodle 5.1, Blackboard).
11. **Pour un usage par des organismes de formation français**, il faut produire des preuves : test de positionnement, objectifs évaluables, traçabilité des connexions et du temps par activité, évaluations jalonnées, relances en cas d'inactivité, satisfaction, attestation d'assiduité / certificat de réalisation, émargement horodaté par créneau pour le synchrone (Digiforma, Dendreo, recommandations FFFOD).
12. **Les outils d'étude générés pour l'étudiant** (fiches mémo, quiz d'entraînement à la volée, assistant ancré dans le contenu de l'unité) sont la nouveauté 2026 côté apprenant (Canvas IgniteAI Study Tools, Open edX Verawood, Google NotebookLM dans Classroom, TalentLMS AI Coach).

---

## 2. Tableau comparatif rapide

| Plateforme | Cible | Modèle | Structure de contenu | IA quiz (2026) | Q&R étudiants | Branding multi-entité |
|---|---|---|---|---|---|---|
| Moodle 5.x | Universités, écoles, OF | Open source (GPL), auto-hébergé ou MoodleCloud | Cours → sections → sous-sections → activités | Sous-système IA (texte, image, résumé, explication) ; pas de génération de questions dans le cœur relevée [V] | Forums dont type Q&R ; réponses privées [C] | Thèmes ; multi-tenant via Moodle Workplace |
| Canvas | Universités, K-12 | SaaS, 3 niveaux (Core / Plus / Next) | Cours → modules → éléments | IgniteAI Question Authoring : QCM dans New Quizzes [V] | Discussions (résumés IA), messagerie | Sous-comptes, thème par compte [C] |
| Google Classroom | K-12, supérieur | Gratuit avec Workspace for Education | Classe → thèmes → devoirs/supports | Gemini : quiz depuis niveau + sujet, export Forms [V] | Commentaires privés / de classe [C] | Aucun |
| Blackboard Ultra | Universités | SaaS (Anthology) | Cours → modules d'apprentissage/dossiers → éléments | AI Design Assistant : 1–20 questions, types, complexité, contexte [V] | Messages + brouillon de réponse AVA [V] | Hiérarchie institutionnelle |
| Open edX | MOOC, universités | Open source (AGPL) | Cours → section → sous-section → unité → composants | Verawood : QCM générés depuis l'unité, relus, versés en bibliothèque [V] | Forum par unité, assistant IA par unité [V] | Jetons de design, emplacements de plugins [V] |
| 360Learning | Entreprises | SaaS, 8 $/utilisateur/mois (Team) | Parcours → cours → activités | Questions suggérées, cours générés depuis documents [V] | Forum à chaque étape, votes, mention d'experts [V] | Groupes, personnalisation avancée |
| Docebo | Grandes entreprises | SaaS sur devis | Plans de formation → cours → objets | Creator : cours + vérifications depuis un document [V] | Communities, Knowledge | Extended Enterprise, thèmes |
| TalentLMS | PME | SaaS, de 0 à 449 $/mois | Parcours → cours → unités | AI Test Creator, TalentCraft [V] | Discussions | Branches (sous-portails brandés) [V] |
| Articulate Rise | Concepteurs pédagogiques | Abonnement auteur | Cours → leçons → blocs | Quiz et knowledge checks générés (4 types) [V] | Non (outil auteur) | Brands (logo, polices, couleurs) [V] |
| Chamilo 2.0 | Écoles, OF, secteur public | Open source | Cours/sessions → parcours → outils | Générateur d'exercices + correction IA [V] | Forums | Thèmes de couleurs |
| Claroline Connect | Écoles, associations, OF | Open source + offre éditeur | Espaces d'activités → ressources (« grains ») | Non relevé | Forums [C] | Bureau et onglets personnalisables [V] |
| Digiforma | Organismes de formation FR | SaaS | Programme → module → étapes → activités | Assistant Pétronille (administratif, pas d'évaluation) [V] | Forum, messagerie | Identité visuelle de l'OF |
| Dendreo | Organismes de formation FR | SaaS | Modules composés, LMS tiers connectés | Quiz depuis un document (option Quiz Pro) [V] | — | Marque blanche des extranets |

---

## 3. LMS académiques

### 3.1 Moodle (5.1 et 5.2)

**Positionnement.** LMS open source de référence dans l'enseignement supérieur et la formation ; extrêmement configurable, écosystème de plugins. Moodle 5.1 est sorti en octobre 2025 ; la documentation 5.2 est en ligne (page « New features » éditée en juin 2026). Moodle Workplace est la déclinaison entreprise (multi-tenant, programmes, catalogue).

**Côté apprenant**
- Tableau de bord 5.2 : le bloc « Vue d'ensemble des cours » est ajouté par défaut, le calendrier passe dans le tiroir de blocs [V].
- Page d'activité 5.2 : le titre du cours reste visible dans l'index et renvoie à l'accueil du cours ; dates, critères et bouton d'achèvement sont regroupés en haut de page [V].
- Contenu restreint 5.2 : pages dédiées expliquant clairement les conditions d'accès [V].
- Sous-système IA : actions « résumer » et « expliquer » sur le contenu du cours [V].
- Forums Q&R 5.2 : les réponses des participants s'affichent immédiatement [V].
- Application mobile, badges, suivi d'achèvement, carnet de notes [C].

**Côté enseignant**
- Sélecteur d'activités 5.1 regroupé par finalité : évaluation, collaboration, communication, ressources, contenu interactif ; indication « notable ou non » [V].
- Page « Vue d'ensemble des activités » 5.1 : dates et informations pour Choix, Forum, Glossaire, H5P, Leçon, SCORM, Quiz ; la vue enseignant montre par exemple le nombre de discussions et de messages [V].
- IA activable ou désactivable par cours et par activité (5.1) [V].
- Devoirs : panneau de correction redimensionnable, journalisation du téléchargement des fichiers de feedback (5.1) ; correcteurs multiples avec calcul automatique ou manuel de la note finale (5.2) [V].
- Banque de questions 5.2 : catégories repliables, glisser-déposer, renommage en place, compteur de questions, déplacement d'une catégorie entière vers une autre banque [V].
- 17 types de questions standard : calculée (3 variantes), glisser-déposer dans le texte / marqueurs / sur image, description, composition, appariement, Cloze (réponses intégrées), choix multiple, ordonnancement, réponse courte, numérique, appariement aléatoire, sélection de mots manquants, vrai/faux [V].
- Comportements de question : feedback différé, mode adaptatif, interactif à essais multiples (indices, pénalité), feedback immédiat, notation avec indication de certitude (CBM), questions conditionnelles [V].
- Édition de cours : actions en lot (disponibilité, duplication, déplacement, suppression), duplication de sous-sections, permaliens d'activité et de section, pied de page collant pour les boutons d'envoi (5.2) [V].
- Inscription manuelle : ajout direct à un groupe et date de début (5.1) [V].

**Côté administration**
- Fournisseurs IA : OpenAI, Azure AI, Ollama, DeepSeek (5.1), Google Gemini et Amazon Bedrock dans le cœur (5.2) ; emplacements (« placements ») configurables ; réglages sous Administration > Général > IA [V].
- Report Builder, filtres, planification ; page de connexion redessinée et personnalisable (message et image), écrans MFA rafraîchis (5.2) [V].
- Moodle Workplace 5.2 : catalogue où l'on s'inscrit à un Programme entier, programmes mis en avant, recherche unifiée cours + programmes avec filtres (champs personnalisés, catégories, tags, formateurs), champs personnalisés partagés [V]. Multi-tenant avec branding par tenant, certifications, règles dynamiques [C].
- Base technique 5.2 : fondations React, Moodle Design System en paquet NPM, OpenTelemetry [V].

**Idées différenciantes à reprendre**
- Notation avec degré de certitude (CBM) : l'étudiant indique sa confiance, la note est pondérée. Très adapté à l'auto-évaluation en informatique.
- Mode « interactif à essais multiples » avec indices progressifs et pénalité.
- Interrupteur IA à trois niveaux (site, cours, activité).
- Pages explicites « pourquoi ce contenu est verrouillé ».
- Vue d'ensemble des activités pour l'enseignant (une ligne par activité, avec ce qui attend une action).

**Notes UX.** Page de cours en trois zones : index du cours à gauche (tiroir défilant et repliable, position courante surlignée), contenu central par sections repliables, tiroir de blocs à droite masqué par défaut. Navigation secondaire par onglets en haut du cours, avec un menu « Plus ». Bascule « Mode édition » en haut à droite. Les sous-sections sont devenues des ancres dans la page de section, avec titres et séparateurs plutôt que des cadres. Police de base passée à 16 px. Défauts connus : densité de réglages, formulaires longs.

**Sources.** [New features 5.1](https://docs.moodle.org/501/en/New_features) · [New for teachers 5.1](https://docs.moodle.org/501/en/New_for_teachers) · [New features 5.2](https://docs.moodle.org/502/en/New_features) · [AI subsystem](https://docs.moodle.org/501/en/AI_subsystem) · [Question types](https://docs.moodle.org/502/en/Question_types) · [Question behaviours](https://docs.moodle.org/502/en/Question_behaviours) · [Course homepage](https://docs.moodle.org/502/en/Course_homepage) · [Workplace new features](https://docs.moodle.org/502/en/Moodle_Workplace_new_features) · [Notes 5.1 développeurs](https://moodledev.io/general/releases/5.1)

---

### 3.2 Canvas LMS (Instructure)

**Positionnement.** LMS SaaS dominant dans le supérieur nord-américain. Depuis 2026, trois niveaux : **Canvas Core** (tous les clients), **Canvas Plus** (Studio vidéo interactive, Impact, analytique Intelligent Insights), **Canvas Next** (ajoute IgniteAI Agent, Ask Your Data, Study Tools) [V]. Cycle de versions mensuel avec notes détaillées.

**Côté apprenant**
- **IgniteAI Study Tools** (disponibilité générale en mai 2026, Canvas Next, opt-in au niveau compte et cours) : l'étudiant transforme le contenu du cours (texte des fichiers et pages) en fiches mémo, quiz d'entraînement et aides à l'étude, sans quitter Canvas [V].
- Applications mobiles gratuites (étudiant, enseignant, parent) : notes, remise de devoirs, liste de tâches, calendrier, messagerie, discussions, quiz [V].
- New Quizzes : consultation des résultats même après la date limite avec navigateur verrouillé (nov. 2026) [V].
- Tableau de bord en cartes de cours avec liste « À faire », modules avec prérequis et conditions d'achèvement, parcours conditionnels (Mastery Paths) [C].

**Côté enseignant**
- **IgniteAI Question Authoring for Quizzes** (aperçu depuis le 13 décembre 2025, tous clients) : bouton « Generate with AI » dans la fenêtre de création de question de New Quizzes ; génère des QCM alignés sur des objectifs ; options avancées « Depth of knowledge » et « Bloom's taxonomy » ; désactivé par défaut ; activable au niveau compte racine, sous-compte ou cours. Limites signalées par les utilisateurs : QCM uniquement, pas encore disponible depuis la banque d'items, rattachement manuel à une banque [V].
- **Grading Assistance pour SpeedGrader** : propose notes et commentaires pour les travaux écrits à partir de la grille d'évaluation ; validation enseignant obligatoire ; limites documentées (ne vérifie pas les faits ni les sources, non adapté aux réponses objectives) [V].
- **Rubric Generator**, **résumés et « insights » de discussions**, **traductions** (discussions, annonces, messagerie), **texte alternatif d'images par IA** dans le vérificateur d'accessibilité [V].
- **IgniteAI Agent** (aperçu depuis janvier 2026) : exécute des tâches en plusieurs étapes à partir d'une consigne — réorganiser les modules, décaler des échéances en lot, redessiner des pages [V].
- SpeedGrader (correction, commentaires, annotation), carnet de notes, « Message Students Who… » (message ciblé selon un critère défini par l'enseignant) [V].
- New Quizzes : enquêtes comme type de quiz, banques d'items [V].

**Côté administration**
- Blueprint courses : un cours maître poussé vers des cours enfants en un clic [V].
- Chaque fonction IA est une « feature option » activable par niveau (compte, sous-compte, cours) ; fiches « AI Nutrition Facts » par fonction [V].
- Canvas Data (données événementielles), rapports intégrés, Ask Your Data (Next) [V].
- Impact : check-lists d'accueil, visites guidées, enquêtes en temps réel [V].
- Plus de 1 000 intégrations ; conformité WCAG 2.1 AA visée sur toute la gamme [V].

**Idées différenciantes à reprendre**
- « Message aux étudiants qui… » (n'ont pas rendu, ont moins de X %) directement depuis le carnet de notes.
- Fiche de transparence par fonction IA (modèle, données utilisées, limites).
- Cours maître → cours enfants synchronisés.
- Outils d'étude générés par l'étudiant à partir du cours, dans un cadre contrôlé par l'établissement.
- Agent qui applique des modifications en lot sur la structure d'un cours.

**Notes UX.** Navigation globale verticale à gauche (compte, tableau de bord, cours, calendrier, boîte de réception), menu du cours en seconde colonne, contenu au centre, barre « À faire » à droite [C]. La page « Modules » sert de table des matières séquentielle avec boutons précédent/suivant en bas de chaque élément [C]. Les notes de version distinguent rôles concernés, option à activer et « zones touchées » — bon modèle pour notre propre journal des changements.

**Sources.** [New & Next avril 2026](https://www.instructure.com/resources/blog/what-we-shared-april-2026-new-next-showcase) · [Question Authoring](https://community.instructure.com/en/discussion/664351/igniteai-question-authoring-for-quizzes) · [Study Tools](https://community.instructure.com/en/discussion/665991/igniteai-study-tools-feature-overview) · [Notes de version 21/03/2026](https://community.instructure.com/en/kb/articles/664347-canvas-release-notes-2026-03-21) · [Notes de version 21/11/2026](https://community.instructure.com/en/kb/articles/665154-canvas-release-notes-2026-11-21) · [Page produit Canvas](https://www.instructure.com/canvas)

---

### 3.3 Google Classroom

**Positionnement.** Outil de gestion de classe gratuit, intégré à Google Workspace for Education (Docs, Drive, Forms, Meet, Calendar). Très simple, peu structurant : pas de notion de cursus ni d'éditeur de leçons. Les fonctions avancées demandent Education Plus ou des modules complémentaires.

**Côté apprenant**
- Suivi du travail, remise de devoirs, rapports d'originalité, feedback et notes, échanges dans le flux de la classe [V].
- Nouvelle page d'accueil 2026 avec échéances à venir [V].
- Onglet Gemini étudiant (y compris mobile) avec invites de démarrage et carnets de notes de classe ; carnets d'étude NotebookLM et « Gems » ancrés dans les supports choisis par l'enseignant (modèles : partenaire d'étude, « Quiz me », brainstorming, lien avec le réel) [V].
- Questions interactives dans les vidéos YouTube, « practice sets » avec feedback en temps réel [V].
- Enregistrement audio, vidéo et écran joint aux devoirs et au feedback [V].
- Commentaires privés adressés à l'enseignant sur un devoir, distincts des commentaires de classe visibles par tous [C].

**Côté enseignant**
- **Gemini in Classroom** (gratuit pour les comptes Education, « plus de 30 fonctions ») : plan de cours à partir d'un niveau et d'un sujet, **quiz aligné sur des objectifs exportable vers Google Forms**, générateur de grilles d'évaluation, accroches, idées de projets, traitement des idées reçues ; juin 2026 : visuels (infographie, bande dessinée, schéma de concept), présentations et activités interactives ; conversion d'un fichier en grille d'évaluation [V].
- Google conseille explicitement de relire les productions avant de les assigner [V].
- Onglet « Analytics » par classe : performance et engagement, signalement des étudiants qui manquent régulièrement des devoirs ou progressent, rappels rapides depuis la page Travaux [V].
- Étiquetage des devoirs par référentiel de compétences et analyse par compétence (pilote) [V].
- Banques de commentaires réutilisables, notation en lot, périodes et barèmes de notation, synchronisation avec le SIS [V].
- Aperçu de l'usage que font les étudiants des Gems et de NotebookLM (pilote) [V].

**Côté administration**
- Activation de Gemini par l'admin, restrictions par âge (réservé aux utilisateurs vérifiés enseignants et majeurs pour la génération) [V].
- Tableau de bord d'engagement pour les responsables, export des journaux vers BigQuery, « visites de classe » temporaires pour les encadrants [V].
- Serveur MCP Classroom annoncé pour que des plateformes tierces lisent le contexte de classe [V].

**Idées différenciantes à reprendre**
- Double canal commentaire privé / commentaire de classe sur chaque élément.
- L'enseignant choisit les supports qui servent de base à l'IA côté étudiant.
- Invites de démarrage contextualisées plutôt qu'une zone de saisie vide.
- Résumés hebdomadaires par e-mail (ici pour les tuteurs légaux ; transposable aux financeurs ou tuteurs d'entreprise).

**Notes UX.** Quatre onglets par classe : Flux, Travaux et devoirs, Personnes, Notes [C] (+ Analytics et Gemini depuis 2025-2026 [V]). Page d'accueil en cartes de classes colorées. Création en un bouton « Créer » avec peu de types (devoir, devoir avec quiz, question, support). Onboarding par code de classe ou lien d'invitation [C]. Très faible charge cognitive : la référence pour la simplicité.

**Sources.** [BETT 2026](https://blog.google/products-and-platforms/products/education/bett-2026-gemini-classroom-updates/) · [Gemini in Classroom](https://blog.google/products-and-platforms/products/education/classroom-ai-features/) · [Mises à jour juin 2026](https://workspaceupdates.googleblog.com/2026/06/updates-to-gemini-in-google-classroom.html) · [ISTE 2026](https://blog.google/products-and-platforms/products/education/iste-2026-educator-updates/) · [Page produit](https://edu.google.com/intl/ALL_us/workspace-for-education/products/classroom/) · [À propos de Classroom](https://support.google.com/edu/classroom/answer/6020279?hl=en)

---

### 3.4 Blackboard Ultra (Anthology)

**Positionnement.** LMS universitaire historique, refondu en « Ultra Course View ». Versions mensuelles numérotées (4000.x). Premier à avoir intégré une IA générative de conception de cours (AI Design Assistant, sur Azure OpenAI). AVA (assistant virtuel) devient un produit sous licence séparée après le 30 juin 2026 [V].

**Côté apprenant**
- **AI Conversation** : activité de questionnement socratique ou de jeu de rôle avec un persona IA configuré par l'enseignant, suivie d'une réflexion ; le tout est notable [V].
- **AVA AI Playground** (mai 2026) : espace d'exploration de modèles IA géré par l'établissement, trois invites suggérées selon le cours, sans lien avec les notes [V].
- Table des matières des modules d'apprentissage toujours active ; recherche de cours dans le sélecteur de cours [V].
- Alertes d'expiration de badges (Open Badges 3.0) à 90, 30 et 7 jours [V].
- Vidéo : sous-titrage et transcription automatiques, descriptions audio horodatées [V].

**Côté enseignant**
- **AI Design Assistant** — entrées communes : description, éléments du cours à utiliser comme contexte (sélecteur de contexte), curseur de complexité à 10 niveaux, niveau cognitif, types de questions, nombre (1 à 20). Génère : structure de cours (modules avec titres, descriptions, images), questions de test, banques de questions, vérifications de connaissances dans un document, sujets de discussion et de journal, consignes de devoir, grilles d'évaluation (pourcentage, points, plages), images [V].
- Flux de relecture commun : générer → sélectionner les propositions → ajouter au cours → éditer → enregistrer → vérifier avant publication [V].
- **AVA Responses** (déc. 2025) : quand un étudiant écrit à l'enseignant, AVA cherche dans le cours du point de vue de l'étudiant et rédige un brouillon de réponse (échéances, notes, contenu visible, progression) ; l'enseignant relit ; réponse automatique possible mais désactivée par défaut [V].
- **AVA Assisted Feedback** : feedback suggéré à partir de la grille [V].
- Conditions de publication fondées sur « non ouvert / ouvert ou commencé / marqué terminé », y compris pour des éléments non évalués (parcours de maîtrise) [V].
- Feedback audio/vidéo enregistré dans l'éditeur de correction ; gestion des groupes refondue (manuel, automatique, auto-inscription, import CSV) [V].

**Côté administration**
- Activation des fonctions IA globalement ou par nœud de la hiérarchie institutionnelle ; visibilité de l'outil Discussions pilotable [V].
- Synchronisation programmes / matières / types de périodes depuis le SIS ; annulation de tâches en file ; déconnexion globale SAML [V].
- Chiffres éditeur (avril 2026) : 840+ établissements, 8,1 M de tâches assistées par IA, 96 % d'enseignants déclarant gagner du temps [V, déclaratif].

**Idées différenciantes à reprendre**
- **Sélecteur de contexte** : l'enseignant coche les documents du cours qui alimentent la génération.
- **Curseur de complexité** + conseil « demandez-en plus que nécessaire, puis triez ».
- **Brouillon de réponse IA aux questions des étudiants**, validé par l'enseignant.
- Activité « conversation avec un persona IA » (entretien technique simulé, client fictif, revue de code).
- Conditions de déblocage sur simple ouverture d'un contenu.

**Notes UX.** Navigation de base hors cours (flux d'activité, cours, calendrier, messages, notes) ; à l'intérieur d'un cours, une seule page « Contenu du cours » en plan vertical, limitée à deux niveaux d'imbrication (modules d'apprentissage, dossiers) [C]. Les éléments s'ouvrent en panneau superposé, ce qui garde le plan en arrière-plan [C]. Les documents Ultra sont composés de blocs en colonnes, avec vérifications de connaissances intégrées (une par document recommandée pour l'accessibilité) [V].

**Sources.** [Notes mai 2026 (4000.15)](https://help.anthology.com/blackboard/administrator/en/whats-new/2026-archived-release-notes/may-2026-release-notes--4000-15-.html) · [Nouveautés décembre 2025](https://www.blackboard.com/blog/whats-new-in-blackboard-december-2025) · [AI Design Assistant](https://www.blackboard.com/ai-design-assistant) · [Guide Southampton](https://elearn.soton.ac.uk/knowledge-base/bb-ai-design-assistant) · [Mises à jour février 2026 (Southampton)](https://elearn.soton.ac.uk/knowledge-base/blackboard-ultra-updates-february-2026/)

---

### 3.5 Open edX (Ulmo, janvier 2026 ; Verawood, mi-2026)

**Positionnement.** Plateforme open source née pour les MOOC (edX), deux versions nommées par an. Séparation nette entre **Studio** (création) et le **LMS** (apprentissage). Front-ends modulaires (MFE). Certifiée LTI Advantage Complete [V].

**Côté apprenant**
- **Assistant IA par unité** (Verawood) : panneau de discussion dans l'unité, réponses ancrées dans le contenu de l'unité, contexte conservé sur plusieurs tours ; l'opérateur décide des cours et unités concernés et des consignes [V].
- Catalogue de cours redessiné et thémable (Ulmo) [V].
- Notifications sur nouveaux messages de forum et annonces, dans la plateforme et par e-mail ; rappels d'évaluation par les pairs et e-mails de synthèse (Verawood) [V].
- Mobile (Ulmo) : accueil du cours en carrousel (progression, vidéos, devoirs, notes), onglet Contenu filtrable, page Progression dédiée [V].
- Signets, notes et surlignage, recherche dans un cours ou dans tous, page de progression, certificats et badges, équipes, évaluation par les pairs (ORA), examens chronométrés ou surveillés [V — sommaire du guide apprenant].

**Côté enseignant / auteur**
- **AI Question Builder** (Verawood) : dans la barre latérale de Studio, génère des QCM à partir du contenu d'une unité ; écran de relecture plein écran pour lire et modifier chaque question ; régénération avec le même prompt ; enregistrement dans une bibliothèque de contenu pour réutilisation [V].
- **Bibliothèques de contenu** (Ulmo) : on y crée désormais sections, sous-sections, unités et blocs ; réutilisation dans plusieurs cours ; **synchronisation avec aperçu côte à côte** des changements, que l'auteur accepte ou ignore ; collections, tags, recherche ; historique de versions (Verawood) [V].
- **Rôles de bibliothèque** : Admin, Auteur, Contributeur, Utilisateur [V].
- **Barre latérale Studio** (Verawood), redimensionnable, à cinq modes : Info (statut de publication, dates, notation, visibilité, aperçu), Ajouter (nouveau composant ou contenu de bibliothèque), Aligner (tags et acquis d'apprentissage), Aide, Analytique [V].
- **Tableau de bord instructeur** refondu : tables triables et recherchables, onglets Accueil, Inscriptions, Équipe du cours, Notation, Extensions de dates, Téléchargements de données [V].
- Tags à tout niveau, taxonomies éditables dans la plateforme ; configurations LTI réutilisables [V].

**Côté administration**
- **Cadre d'extensions IA** : fournisseurs OpenAI, Anthropic ou modèles auto-hébergés (Ollama, vLLM) ; profils, périmètres et gabarits de prompts ; onglet « Workflows » montrant aux auteurs chaque profil actif, où il s'exécute et son prompt ; édition du prompt par l'auteur si l'admin l'autorise, avec indication du nombre de profils qui partagent le gabarit [V].
- **Jetons de design** obligatoires pour le thème (Ulmo) ; emplacements de plugins front-end supplémentaires [V].
- Console d'administration unifiée des accès (qui a accès à quoi) [V].
- Acceptation d'un accord de droits d'auteur avant tout dépôt de fichier [V].

**Idées différenciantes à reprendre**
- **Bibliothèque + synchronisation avec diff** : la meilleure réponse au besoin « un même cours servi à plusieurs écoles ».
- Questions générées versées dans une banque relue, pas directement dans le quiz.
- Gabarits de prompts visibles et éditables par cours, avec portée affichée.
- Barre latérale contextuelle unique côté auteur.
- Thème par jetons de design.

**Notes UX.** Hiérarchie stricte Cours → Section → Sous-section → Unité → Composants. Lecteur d'apprentissage : fil d'Ariane, bandeau horizontal des unités de la sous-section avec icône par type et coche d'achèvement, boutons Précédent / Suivant en haut et en bas, plan du cours en panneau latéral [C]. Accueil du cours : plan repliable, bouton « Reprendre le cours », dates importantes, objectif hebdomadaire [C]. Onglets Cours, Progression, Dates, Discussion [C].

**Sources.** [Ulmo — vue d'ensemble](https://docs.openedx.org/en/latest/community/release_notes/ulmo/ulmo_marketing_notes.html) · [Ulmo — bibliothèques](https://docs.openedx.org/en/latest/community/release_notes/ulmo/ulmo_libraries.html) · [Verawood — vue d'ensemble](https://docs.openedx.org/en/latest/community/release_notes/verawood/verawood_marketing_notes.html) · [Verawood — extensions IA](https://docs.openedx.org/en/latest/community/release_notes/verawood/ai_extension_framework.html) · [Verawood — barre latérale Studio](https://docs.openedx.org/en/latest/community/release_notes/verawood/studio_sidebar.html) · [Verawood — tableau de bord instructeur](https://docs.openedx.org/en/latest/community/release_notes/verawood/new_instructor_dashboard.html) · [Guide apprenant](https://docs.openedx.org/en/latest/learners/index.html)

---

## 4. LMS d'entreprise et outil auteur

### 4.1 360Learning

**Positionnement.** « LMS piloté par l'IA » fondé sur l'apprentissage collaboratif : les experts métier créent eux-mêmes les cours, l'équipe formation gouverne. Tarifs : Team à 8 $ par utilisateur et par mois (jusqu'à 100 utilisateurs, sans engagement), Business et Enterprise sur devis [V].

**Côté apprenant**
- **Forum de discussion à chaque étape du cours** : poser une question, répondre, voter pour les meilleures réponses (qui remontent), mentionner un expert ou un groupe ; la réponse reste visible pour les apprenants suivants [V].
- **Réactions** sur chaque activité : utile / confus / obsolète ; en fin de cours, question de pertinence en un clic [V].
- Compagnon IA (coaching adaptatif), jeu de rôle IA, coaching vidéo [V].
- Application mobile, gamification, recommandations [V].

**Côté enseignant / auteur**
- **Générateur de cours** : titre, objectif et/ou public cible → l'IA affine la consigne et produit un cours ; **conversion d'un document en cours** avec activités et points clés (environ 2 minutes annoncées) ; génération de parcours et de catalogues par métier et compétence [V].
- **Questions suggérées** : propositions dans plusieurs formats, chacune avec bonnes et mauvaises réponses éditables ; plus de dix formats (ouverte, QCM, opinion, classement, zone à cliquer sur image) [V].
- **Co-création** : invitation de co-auteurs, commentaires internes privés entre auteurs, notification quand des apprenants interagissent avec le contenu [V].
- **Score de pertinence / de réactions** par cours dans le tableau de bord : repérer les cours à corriger et les auteurs performants [V].
- Tableau de bord des questions ouvertes, résolution par lot [V].
- Médias intégrables depuis 100+ partenaires (YouTube, Vimeo, Drive…) ; SCORM [V].

**Côté administration**
- **Gestion des prompts** : culture d'entreprise, pédagogie et exigences de conformité que toute génération IA doit respecter [V].
- IA agentique pour inscriptions, traductions et catalogue ; synchronisation SIRH (Workday, SAP) ; serveur MCP ; SSO ; RGPD, ISO 27001, SOC 2 Type II [V].
- Tableaux de bord temps réel (achèvement, engagement, retours) ; reporting d'audit [V].
- Chiffre éditeur : 25 % des cours créés avec l'IA auteur [V, déclaratif].

**Idées différenciantes à reprendre**
- Réactions par activité → score de pertinence → file de travail pour l'auteur.
- Forum contextualisé à l'étape, avec votes, mention d'expert et résolution par lot.
- Consignes pédagogiques globales appliquées à toute génération.
- Commentaires internes entre co-auteurs, séparés des échanges avec les apprenants.

**Notes UX.** Lecteur de cours linéaire, une activité par écran, panneau de discussion attaché à l'activité courante [C]. Accueil en fil d'actualité et parcours assignés [C]. Critique récurrente des utilisateurs (G2) : qualité inégale selon les contributeurs internes, d'où l'importance des gabarits et de la gouvernance [V].

**Sources.** [Accueil FR](https://www.360learning.com/fr/) · [Outil auteur](https://360learning.com/blog/product-authoring-tool/) · [Forum de discussion](https://360learning.com/blog/discussion-forum/) · [Score de réactions](https://support.360learning.com/hc/en-us/articles/360056263611) · [Score de pertinence](https://360learning.com/blog/relevance-score-common-training-problems/) · [Tarifs](https://360learning.com/pricing/) · [Analyse Brandon Hall](https://brandonhall.com/collaborative-learning-has-grown-up-and-360learning-is-proof/)

---

### 4.2 Docebo

**Positionnement.** LMS d'entreprise pour grands comptes (salariés, clients, partenaires, adhérents sur une même plateforme), fortement orienté IA et intégrations. Tarifs sur devis.

**Côté apprenant**
- Assistant IA, **Knowledge** (réponses vérifiées tirées des contenus de l'organisation, reliées aux formations), **Roleplay** (conversations d'entraînement avec feedback), **Companion** (aide dans les outils de travail du navigateur) [V].
- Communities, gamification, mobile, lecteur de cours avec choix de la langue [V].

**Côté enseignant / auteur — Docebo Creator**
- Entrée : une consigne, un document (PDF, doc) ou les deux ; sortie : cours structuré avec leçons, images (extraites du document ou générées) et vérifications de connaissances [V].
- Types de vérification : choix multiple, choix unique, vrai/faux, texte à trous, paires à associer ; l'auteur choisit type et quantité ; réglage du seuil de réussite, du nombre de tentatives et des règles de feedback [V].
- **Creator Games** : sept types de jeux (scénarios, mots croisés, Wordle…) qui renvoient score et réussite/échec ; zones cliquables, fiches mémo, accordéons [V].
- Canevas en glisser-déposer ; outils IA par bloc (reformuler, développer, résumer, texte alternatif) ; duplication d'écran ; navigation libre ou séquentielle ; aperçu multi-appareil [V].
- Narration générée avec script éditable écran par écran [V].
- **Traduction en un clic** (45 ou 46 langues selon les pages), chaque traduction restant liée à sa source [V].
- Brouillon tant que non publié ; publication vers Docebo ou export SCORM 1.2 / 2004 [V]. Limites annoncées : pas encore d'export xAPI ou PDF ni d'analytique par question [V].

**Côté administration**
- **Agents** préconstruits (création de cours depuis des sources, support apprenant, pratique après cours, sourcing de contenus tiers) ; serveur MCP vers ChatGPT, Claude, Copilot, Gemini [V].
- Skills Intelligence (inférence des compétences, écarts) ; Advanced Analytics ; certifications ; e-commerce ; Headless Learning (option payante) ; Extended Enterprise ; éditeur d'application mobile [V].
- Gouvernance : accès par rôle, pistes d'audit, journal complet des requêtes, réponses et actions d'agents ; ISO 27001, SOC 2 Type II ; les données client n'entraînent pas les modèles [V].

**Idées différenciantes à reprendre**
- Mini-jeux d'évaluation qui remontent un score (mots croisés de vocabulaire technique, Wordle de commandes).
- Traductions liées à la source, avec propagation des mises à jour.
- Thèmes réutilisables : modifier le thème met à jour toute la bibliothèque.
- Journal d'audit de toutes les actions IA.

**Notes UX.** Pages d'accueil composées de widgets par audience, catalogue en cartes, lecteur plein écran [C]. Creator : canevas par écrans plutôt que page défilante [V].

**Sources.** [Produits Docebo](https://www.docebo.com/products/) · [Creator](https://www.docebo.com/shape/) · [Assistant IA](https://www.docebo.com/products/ai-assistant/) · [Agents et Knowledge (IT Brief)](https://itbrief.com.au/story/docebo-launches-ai-agents-knowledge-search-for-learn)

---

### 4.3 TalentLMS

**Positionnement.** LMS SaaS simple pour PME, prise en main rapide. Tarifs mensuels affichés : Free (0 $, jusqu'à 5 utilisateurs), Core 119 $, Grow 229 $, Pro 449 $, Enterprise sur devis ; −20 % en annuel [V].

**Côté apprenant**
- **AI Coach** : explications, résumés et questions d'entraînement en temps réel ; **Learning Playground** : espace de pratique autonome avec quatre outils (conversation, scénarios) [V].
- Parcours d'apprentissage, gamification (badges, points, niveaux, récompenses, classements), discussions, certificats, applications mobiles avec accès hors ligne [V].

**Côté enseignant**
- **TalentCraft** : génère cours complets, fiches mémo, résumés et visuels à partir d'une idée ; **AI Test Creator** : convertit un contenu en test ou en fiches mémo, modifiables ensuite ; **Content Companion** : réécriture, raccourcissement, clarté ; traduction IA (40+ langues) ; génération de vignettes [V].
- Quiz, enquêtes, devoirs ; sessions avec formateur (présentiel ou visio) ; SCORM, xAPI, cmi5, LTI 1.3 [V].

**Côté administration**
- **Branches** : environnements séparés par équipe ou client, chacun avec portail brandé, contenus et utilisateurs propres (1 branche en Core, 3 en Grow, 15 en Pro, illimité en Enterprise) [V].
- Domaine personnalisé, constructeur de page d'accueil, marque blanche, application mobile personnalisée [V].
- Types d'utilisateurs (admin, instructeur, apprenant) + rôles et permissions personnalisés ; groupes ; actions de masse [V].
- **Automatisations** déclenchées par événement (achèvement, expiration, inactivité) ; notifications e-mail [V].
- Rapports temps réel, planifiés, personnalisés ; **Timeline** : journal exportable des actions pour les audits [V].
- **Skills** : organiser la formation par compétence [V].
- Crédits IA par plan (5 000 une fois en Core, 10 000 / mois en Grow, 15 000 / mois en Pro) [V].

**Idées différenciantes à reprendre**
- Branches = le modèle le plus direct pour notre « branding par école ».
- Un compte, plusieurs rôles (basculer admin / instructeur / apprenant) [C].
- Automatisations sur inactivité (relance) et expiration de certificat.
- Quota de crédits IA par plan, visible par l'admin.

**Notes UX.** Interface épurée, tableau de bord par rôle avec bascule de rôle dans l'en-tête [C]. Le plan gratuit permet de tester sans carte — utile pour comparer notre parcours d'onboarding.

**Sources.** [Fonctionnalités](https://www.talentlms.com/features) · [Tarifs](https://www.talentlms.com/prices) · [Plan gratuit](https://www.talentlms.com/free-lms)

---

### 4.4 Articulate Rise (Articulate 360)

**Positionnement.** Outil auteur web, pas un LMS : on y construit des cours responsives en empilant des blocs, puis on exporte (SCORM, xAPI, cmi5) ou on diffuse via Reach. Référence du marché pour l'éditeur par blocs.

**Côté apprenant (expérience produite)**
- Cours responsive par conception (ordinateur, tablette, mobile) [V].
- Blocs interactifs : tri, graphique annoté, processus, chronologie, accordéon, scénario ; vérifications de connaissances non notées ; quiz notés [V].

**Côté auteur**
- Familles de blocs : texte, déclaration, citation, liste, image, galerie, multimédia, interactif, vérification de connaissances, graphique, séparateur / bouton « continuer » [C] ; blocs IA (bloc, image, audio, avatar) [V] ; **bloc Enquête** (bêta, résultats résumés par IA) [V].
- **AI Assistant** : brouillon de cours depuis documents, liens et enregistrements (Word, Google Drive, OneDrive) ; **génération de quiz** (Ajouter du contenu > Quiz > Générer, avec sujet ciblé, objectif d'apprentissage et niveau de difficulté facultatifs) ; **génération de vérifications de connaissances** en quatre types : choix multiple, réponses multiples, texte à trous, appariement ; feedback et barème générés ; conversion d'un bloc en un autre type ; ajustement du ton et de la lisibilité ; plan de cours et leçon de synthèse [V].
- Mises à jour IA en lot (formulation, ton, grammaire) avec revue et approbation avant application [V].
- Banques de questions partagées, tirage aléatoire par apprenant [V].
- **Brands** : polices, couleurs et logos définis pour toute l'équipe et appliqués à tous les contenus ; gabarits de blocs partagés [V].
- Collaboration : plusieurs auteurs sur des leçons différentes en parallèle ; dossiers d'équipe avec permissions ; revue avec commentaires en contexte, tâches et notifications [V].
- Hyperliens vers d'autres leçons ou blocs ; **Connected Packages** : mettre à jour un contenu déjà publié dans un LMS sans le recharger [V].
- Localisation : glossaires, registre de formalité, traduction multi-format [V].
- Connexion à Claude ou ChatGPT pour commencer un cours dans l'assistant et le finir dans Rise [V].

**Idées différenciantes à reprendre**
- Bibliothèque de blocs par famille, insertion entre deux blocs par un « + ».
- Bloc « Continuer » qui masque la suite tant que l'interaction précédente n'est pas terminée.
- Vérification de connaissances non notée intercalée dans la leçon, distincte du quiz noté de fin.
- Conversion d'un bloc en un autre type sans ressaisie.
- Profil de marque appliqué à tous les cours d'une équipe.

**Notes UX.** Leçon = une page défilante de blocs en pleine largeur ; barre latérale gauche avec plan du cours et pourcentage de progression ; éditeur « ce que vous voyez est ce que l'apprenant verra », réglages du bloc dans un panneau latéral [C].

**Sources.** [Page Rise](https://www.articulate.com/360/rise/) · [Évaluations](https://www.articulate.com/features/assessments/) · [Nouveautés octobre 2026](https://www.articulate.com/360/whats-new) · [Guide IA quiz (non lu directement, résumé par la recherche)](https://community.articulate.com/kb/user-guides/ai-assistant-building-effective-quizzes-and-knowledge-checks/1197629)

---

## 5. LMS open source francophones

### 5.1 Chamilo LMS 2.0

**Positionnement.** LMS open source d'origine belge, répandu dans les écoles, le secteur public et l'Amérique latine. Gouvernance reprise par BeezNest Belgium le 1er janvier 2026 après la dissolution de l'association Chamilo. La version 2.0 est une réécriture (Vue 3 + PrimeVue, API REST) [V].

**Côté apprenant**
- **Tuteur IA par cours**, disponible en continu, **désactivé pendant les examens** [V].
- Interface pensée pour smartphone et tablette, moins de rechargements de page [V].
- Parcours, exercices, forums, devoirs, certificats, « roue des compétences », réseau social interne [C].

**Côté enseignant**
- Sept outils IA configurables par cours : tuteur, **générateur d'exercices** (QCM et exercices, peut corriger des réponses ouvertes, relecture avant publication), **générateur de parcours** à partir d'objectifs, **correction IA** des rendus ouverts (décision finale à l'enseignant), générateur de termes de glossaire, générateur d'images, générateur de vidéos [V].
- Classes virtuelles BigBlueButton et Zoom planifiées depuis Chamilo ; édition de documents bureautiques via OnlyOffice ; gestion de salles pour le présentiel [V].

**Côté administration**
- Fournisseurs IA : OpenAI, Gemini, Mistral, DeepSeek, Grok ou modèle auto-hébergé compatible ; activation globale ou par cours ; **plafonds d'usage** pour maîtriser les coûts d'API [V].
- API REST (API Platform, JWT, documentation OpenAPI) ; OAuth2 (Azure AD, Keycloak), LDAP, CAS, **SCIM** ; LTI 1.3 ; xAPI ; stockage Azure Blob, S3, Google Cloud [V].
- Thèmes de couleurs à la marque [V] ; sessions (cohortes datées regroupant plusieurs cours) [C].

**Idées différenciantes à reprendre**
- Tuteur IA coupé automatiquement pendant les évaluations.
- Plafonds de consommation IA configurables.
- Glossaire du cours généré à partir du contenu.
- Notion de « session » : une promotion datée qui regroupe plusieurs cours avec un tuteur.

**Notes UX.** Menu principal rétractable à gauche, nouvelles icônes, accueil du cours en grille d'outils [V pour le menu ; C pour la grille].

**Sources.** [Chamilo 2.0 — vue d'ensemble (BeezNest)](https://beeznest.com/nl/node/1802) · [Gouvernance](https://chamilo.org/en/chamilo-lms/) · [Annonce Interoperable Europe](https://interoperable-europe.ec.europa.eu/collection/education-culture-and-sport/solution/chamilo-lms/discussion/chamilo-20-exciting-announcement-edtech-community)

### 5.2 Claroline Connect

**Positionnement.** LMS/LCMS open source francophone (éditeur : Sinfony Digital), présenté comme une LXP centrée sur l'apprenant, la collaboration et la pédagogie hybride. Références affichées : MFR, Fédération française de natation, HEPN, Canton de Vaud. Tarifs sur devis [V].

**Côté apprenant**
- **Bureau** personnel à la connexion, composé de widgets : espaces d'activités, cours, badges, prochains événements, derniers articles, favoris [V].
- Vue de progression, parcours individualisés [V] ; application responsive avec option hors ligne [V, source secondaire].

**Côté enseignant**
- **Espaces d'activités** qui remplacent la notion de « cours » : formation, mais aussi animation de communauté, conception entre formateurs, partage [V].
- Gestionnaire de ressources par « grains pédagogiques » réutilisables, structure à trois niveaux [V].
- Outils Cours et Parcours par étapes ; tests et évaluations ; suivi de progression ; SCORM [V, sources secondaires]. Quiz riches, forum, wiki, dépôt de travaux avec correction par les pairs, badges [C].

**Côté administration**
- Onglets du bureau personnalisables avec image de couverture, logo, couleurs et messages de l'organisation [V].

**Idées différenciantes à reprendre**
- Accueil composé de widgets par rôle ou par école.
- Même conteneur pour cours et communautés.
- Granularité fine des ressources, pensée pour la réutilisation.

**Notes UX.** Très modulaire ; la contrepartie est une prise en main plus longue qu'un outil prescriptif [C].

**Sources.** [Site Claroline](https://www.claroline.com/) · [Structure](https://www.claroline.com/structure) · [Capterra FR](https://www.capterra.fr/software/162688/claroline-connect) · [Guide technique](https://claroline.github.io/Claroline)

---

## 6. Outils français pour organismes de formation

### 6.1 Digiforma

**Positionnement.** Logiciel de gestion tout-en-un pour organismes de formation (administratif, commercial, qualité, e-learning). L'éditeur annonce plus de 2 millions de stagiaires passés par ses extranets [V].

**Côté apprenant (Espace Apprenant / extranet)**
- Accès aux contenus à tout moment ; **connexion par QR code sans identifiant** ; forum entre apprenants ; réception des attestations et documents [V].
- Modules e-learning en **étapes** contenant des activités : classe virtuelle, vidéo, quiz, SCORM, image, fichier, ressource web, contenus externes (Google Docs/Sheets, Prezi, Genially, Kahoot), productions notées par l'intervenant [V].
- **Tests de positionnement** à l'entrée, en cours ou en fin de formation ; **Quiz Live** en salle ou en visio avec classement, podium et répartition des réponses [V].
- Émargement sur smartphone ou tablette [V].

**Côté formateur**
- **Cockpit formateur** : agenda, émargements, suivi des apprenants, quiz live, messagerie [V].
- Suivi par apprenant : appréciations, évaluations complétées, taux de progression, heures de présence ; absence ou abandon enregistré en un clic avec date de reprise [V].
- Objectifs pédagogiques par programme → tableau de suivi par apprenant, chaque objectif évalué individuellement [V].

**Côté administration**
- **Traçabilité e-learning automatique** : connexions, déconnexions, durée passée sur chaque activité, adresses IP [V].
- **Attestations d'assiduité** générées en quelques secondes ; attestations, certificats et bilans des acquis téléchargeables en masse (ZIP), envoyés par e-mail ou via l'Espace Apprenant [V].
- Génération automatique de devis, conventions, convocations, attestations, BPF ; modèles aux couleurs de l'organisme ; envois et relances programmés [V].
- Émargement sécurisé, signature électronique avec double authentification ; multi-centres ; SSO et 2FA [V].
- Exports EDOF, Passeport de prévention ; facturation électronique, rapprochement bancaire, paiement en ligne ; CRM ; catalogue en ligne et WordPress [V].
- **Assistant IA Pétronille** (modèle Mistral hébergé en Europe) : structure des programmes, planifie des sessions, importe des apprenants, **analyse les sessions au regard des indicateurs Qualiopi** ; chaque action est résumée et soumise à validation ; **n'évalue pas les apprenants** (pour rester hors de la catégorie « haut risque ») ; agit dans les droits de l'utilisateur [V].

**Idées différenciantes à reprendre**
- Connexion par QR code pour les sessions en salle.
- Journal d'assiduité (connexions + durée par activité) et attestation en un clic.
- Tableau « objectifs pédagogiques × apprenant ».
- Quiz en direct avec podium.
- Assistant qui audite un dossier de session contre les indicateurs Qualiopi.

**Sources.** [Fonctionnalités](https://www.digiforma.com/fonctionnalites/) · [E-learning](https://www.digiforma.com/fonctionnalites/elearning/) · [Plateforme e-learning](https://www.digiforma.com/plateforme-e-learning/) · [Suivi des apprenants](https://www.digiforma.com/fonctionnalites/suivi-des-apprenants/) · [Émargement numérique](https://www.digiforma.com/solution-emargement-numerique/) · [Assistant Pétronille](https://www.digiforma.com/fonctionnalites/assistant-ia-petronille/)

### 6.2 Dendreo

**Positionnement.** Logiciel de gestion pour organismes de formation, centré sur le planning, l'administratif et la conformité ; le e-learning passe surtout par des connecteurs vers des LMS tiers (Moodle, 360Learning, Thinkific, Rise Up, Dokeos, connecteur universel) [V].

**Côté apprenant (extranet participant)**
- Planning et prochains créneaux, parcours de formation, documents (supports, attestations), notifications [V].
- **Émargement électronique**, signature de convention / devis / contrat, paiement en ligne, questionnaires de satisfaction, **auto-positionnement avant et après la formation**, dépôt de documents, classe virtuelle Dendreo Live avec émargement et replays [V].

**Côté formateur**
- Extranet formateur ; suivi en direct des signatures ; certification des présences en un clic ; contre-signature du formateur ; **prolongation** pour les retardataires avec justificatif tracé [V].
- Quiz et QCM créés dans Dendreo, y compris **à partir d'un document** ; diffusion par extranet, e-mail ou QR code ; option Quiz Pro à 49 € HT / mois (pondération, médias, nouveaux types, création depuis PDF, Word, PowerPoint, Excel) [V].

**Côté administration**
- **Émargement par créneau**, signatures chiffrées et horodatées, archivage en coffre-fort électronique, hébergement en France ; feuilles aux couleurs de l'organisme [V].
- Grille de travail Qualiopi pré-remplie, questionnaires de satisfaction automatisés, suivi des incidents et réclamations, recueil des besoins et attentes (indicateur 10), BPF automatique [V].
- Planning visuel avec détection de conflits, salles, check-lists, tâches ; CRM, devis, facturation, financeurs (OPCO, France Travail, CDC), synchronisation EDOF, suivi de la sous-traitance CPF [V].
- Marque blanche (logo, couleurs, nom de domaine) ; 2FA, SSO ; API REST et bac à sable ; assistant DendroBot dans l'interface [V].

**Idées différenciantes à reprendre**
- Auto-positionnement avant / après pour mesurer la progression perçue.
- Créneaux d'émargement avec prolongation justifiée.
- Check-lists de processus par session.
- Connecteur LMS universel : penser notre plateforme comme connectable à ces outils de gestion (API, webhooks).

**Sources.** [Fonctionnalités](https://www.dendreo.com/fonctionnalites) · [Émargements électroniques](https://www.dendreo.com/logiciel-de-gestion/emargements-electroniques) · [Extranet participant](https://www.dendreo.com/logiciel-de-gestion/extranet-stagiaire) · [Quiz et questionnaires](https://www.dendreo.com/logiciel-de-gestion/quiz-et-questionnaires)

### 6.3 Qualiopi et formation à distance — ce que la plateforme doit savoir prouver

Qualiopi est la certification qualité exigée des prestataires de formation qui veulent accéder aux fonds publics ou mutualisés ; son référentiel compte 7 critères et 32 indicateurs. Pour la formation à distance, la feuille d'émargement est remplacée par des **justificatifs d'assiduité** (article D6353-4 du Code du travail) : travaux réalisés, données de suivi et d'accompagnement, évaluations qui jalonnent ou terminent la formation [V]. Un projet de révision du référentiel pour fin 2026 a été évoqué, mais seulement par une source non officielle : à vérifier au Journal officiel.

Recommandations du FFFOD (guide « Qualiopi et la formation multimodale », janvier 2023), traduites en fonctions :

| Indicateur | Preuve recommandée à distance [V] | Fonction à prévoir |
|---|---|---|
| 1 — information du public | Programme indiquant les activités à distance et leurs durées moyennes, ressources et mode d'accès, assistance technique et pédagogique, évaluations ; vérification des compétences et outils numériques nécessaires | Fiche cours publique complète (prérequis, objectifs, durée, modalités, évaluation, accessibilité, contact) ; test « êtes-vous prêt techniquement ? » |
| 6 — contenus et modalités | Précision de l'articulation entre modalités | Type et durée estimée sur chaque leçon (synchrone / asynchrone) |
| 8 — positionnement à l'entrée | Procédure de validation des compétences numériques ; quiz, QCM, exercices d'entrée | Test de positionnement par cours / parcours, résultat conservé |
| 9 — conditions de déroulement | Modalités d'accès au LMS, assistance, obligations d'assiduité à distance | Page d'accueil apprenant + règlement accepté à l'inscription |
| 10 — adaptation et suivi | Charte tutorale ; traçabilité de l'accompagnement (forums, e-mails), activités personnalisées | Historique des échanges enseignant-étudiant exportable ; parcours adaptables |
| 11 — évaluation des acquis | Traçabilité d'évaluations régulières, jalons tout au long du parcours | Quiz par module, historique des tentatives, bilan des acquis par objectif |
| 12 — engagement, abandons | Justificatifs de travaux et d'implication ; procédure de suivi-relance | Détection d'inactivité, relances automatiques journalisées |
| 13 — alternance | Livret d'apprentissage en ligne partagé avec l'entreprise | (V2) accès tuteur d'entreprise en lecture |
| 19 — ressources pédagogiques | Mesures d'appropriation de l'outil : tutoriels, assistance | Visite guidée, centre d'aide, contact support |
| 30 à 32 — appréciations, réclamations, amélioration | Pas de spécificité à distance (questionnaires, traitement des réclamations) | Enquête à chaud et à froid, formulaire de réclamation avec suivi, score de pertinence |

Pour les séquences **synchrones**, la pratique observée chez Digiforma et Dendreo est l'émargement dématérialisé par créneau (QR code, lien dans l'espace apprenant, contre-signature du formateur, horodatage) [V].

**Sources.** [Guide FFFOD 2023 (PDF)](https://rh.newstank.fr/file/public/d2776dbfa7631ebd1180b90881b0ae37/qualiopi-formation-multimodale-elements-preuves-fffod-janvier-2023.pdf) · [Pièces justificatives FOAD (C3 Formation)](https://www.cpformation.com/quelles-pieces-justificatives-fournir-pour-les-foad/) · [Feuille d'émargement (Certiforma)](https://certiforma.fr/modele-feuille-emargement-formation/) · [FAQ Centre Inffo (non lue : erreur serveur)](https://www.centre-inffo.fr/helpie_faq/comment-justifier-la-realisation-dune-action-de-formation-en-foad)

---

## 7. Zooms transversaux

### 7.1 Génération de quiz par IA — comparatif des flux

| Produit | Source du contexte | Paramètres | Types générés | Relecture / itération | Destination |
|---|---|---|---|---|---|
| Blackboard AI Design Assistant | Description + éléments du cours cochés | Complexité (10 niveaux), nombre (1–20), types | Plusieurs types | Sélection des propositions, édition, régénération | Test ou banque |
| Canvas IgniteAI | Contenu fourni + objectifs | Profondeur de connaissance, Bloom | QCM seulement | Édition dans New Quizzes | Quiz (banque : manuel) |
| Open edX Verawood | Contenu de l'unité | Gabarit de prompt (profil) | QCM seulement | Écran plein écran, édition, régénération | Bibliothèque de contenu |
| Articulate Rise | Contenu du cours | Sujet ciblé, objectif, difficulté | 4 types | Édition bloc par bloc | Quiz ou vérification intégrée |
| Docebo Creator | Document et/ou consigne | Type et quantité, seuil, tentatives | 5 types | Édition sur canevas | Leçon |
| Google Classroom | Niveau + sujet (ou fichiers Drive dans Forms) | — | Questions Forms | Édition dans Forms | Google Forms |
| 360Learning | Contenu du cours | — | Plusieurs formats | Bonnes et mauvaises réponses éditables | Cours |
| Chamilo 2.0 | Contenu / objectifs | Par cours, plafonds | QCM et exercices | Relecture avant publication | Exercices |
| TalentLMS | Contenu du cours | — | Tests ou fiches mémo | Édition | Test |

**Flux recommandé pour notre plateforme**
1. L'enseignant ouvre « Générer des questions » depuis un quiz ou la banque.
2. Il coche les leçons sources (par défaut : la leçon ou le module courant) et peut coller un texte ou un énoncé.
3. Il règle : nombre (1 à 20), types (QCM, réponses multiples, vrai/faux, texte à trous, appariement, ordre, lecture de code « que retourne ce programme ? »), difficulté ou niveau de Bloom, langue.
4. Génération en flux continu vers un **écran de relecture** : chaque proposition montre énoncé, réponses, bonne réponse, explication et l'extrait source qui la justifie.
5. Actions par question : garder, rejeter, modifier à la main, « reformuler », « plus difficile », « autre distracteur », ou consigne libre. Action globale : « en générer d'autres en évitant les doublons ».
6. Les questions gardées vont en **banque** avec les métadonnées (leçon source, objectif, difficulté, origine IA, relecteur, date) ; rien n'est publié sans validation.
7. Côté admin : fournisseur et modèle, consignes globales par école, plafond mensuel, journal des générations.

### 7.2 FAQ, questions publiques et privées

| Modèle | Référence | À retenir |
|---|---|---|
| Commentaire privé vs commentaire de classe | Google Classroom | Choix de visibilité au moment de poser la question |
| Forum contextualisé à l'étape, votes, mention d'expert, résolution par lot | 360Learning | Q&R attachée à la leçon, tableau des questions ouvertes côté enseignant |
| Forum Questions/Réponses | Moodle | Type de forum dédié ; réponses visibles immédiatement (5.2) |
| Brouillon de réponse IA validé par l'enseignant | Blackboard AVA | Réponse ancrée dans le contenu visible par l'étudiant, auto-réponse désactivée par défaut |
| Assistant ancré dans l'unité | Open edX Verawood | Répond sans quitter la page, périmètre contrôlé |

**Conception recommandée.** Sur chaque leçon : onglets « FAQ » (curatée par l'enseignant) et « Questions » ; à la saisie, l'étudiant choisit *publique* (visible de la promotion) ou *privée* (enseignants uniquement), avec option d'anonymat vis-à-vis des pairs ; recherche de questions similaires avant envoi ; votes ; statut *ouverte / répondue / résolue* ; l'enseignant peut **promouvoir une question en FAQ** (leçon ou cours) en un clic, et rendre publique une question privée après anonymisation ; boîte de réception enseignant filtrable par cours, avec brouillon de réponse IA facultatif.

### 7.3 Cursus, parcours et réutilisation

- Parcours = suite ordonnée de cours avec déverrouillage, échéance et certificat (TalentLMS, Moodle Workplace, Docebo, 360Learning).
- Catalogue où l'on s'inscrit à un programme entier, programmes mis en avant, filtres (Moodle Workplace 5.2).
- Promotion datée regroupant plusieurs cours (sessions Chamilo, sessions Digiforma).
- Contenu partagé : bibliothèque + synchronisation avec diff (Open edX), cours maître (Canvas Blueprint).
- **Pour nous** : `Programme → Cours → Module → Leçon → Blocs`, un cours pouvant appartenir à plusieurs programmes ; un programme est rattaché à une ou plusieurs écoles avec son habillage ; le cours canonique est unique, et chaque école peut masquer ou réordonner des modules sans dupliquer le contenu.

### 7.4 Éditeur de cours par blocs

- Référence : Rise (pile de blocs, bibliothèque par famille, « continuer », conversion de type).
- Documents Ultra de Blackboard : blocs en colonnes, vérification de connaissances intégrée.
- Docebo Creator : outils IA par bloc (reformuler, développer, résumer).
- Open edX : barre latérale contextuelle (Info / Ajouter / Aligner / Aide / Analytique).
- **Blocs à prévoir pour l'informatique** : texte riche, titre, encadré (astuce, attention, à retenir), code avec coloration et copie, code exécutable (bac à sable), terminal simulé, image annotée, vidéo, accordéon, onglets (par exemple un même exemple en plusieurs langages), étapes, chronologie, tableau, schéma, fichier à télécharger, intégration externe, vérification de connaissances, fiche mémo, exercice à trous dans du code, glossaire, séparateur « continuer », FAQ.

### 7.5 Branding par école

| Mécanisme | Référence | Application |
|---|---|---|
| Sous-portail avec thème, contenus et utilisateurs propres | TalentLMS Branches, Moodle Workplace, Docebo Extended Enterprise | Une « école » = un espace avec sous-domaine ou chemin dédié |
| Profil de marque (logo, polices, couleurs) appliqué à tous les contenus | Articulate Brands, thèmes Docebo Creator | Thème appliqué au lecteur de cours, aux certificats, aux e-mails |
| Jetons de design | Open edX | Variables CSS par école |
| Page de connexion personnalisable | Moodle 5.2 | Message et image par école |
| Documents générés aux couleurs de l'organisme | Digiforma, Dendreo | Attestations et certificats brandés |

### 7.6 Tableaux de bord

- **Étudiant** : bouton « Reprendre », échéances à venir, progression par cours, dernières réponses à ses questions, série de jours actifs, badges (Google Classroom 2026, Open edX, Moodle 5.2, TalentLMS).
- **Enseignant** : vue d'ensemble des activités, questions ouvertes, étudiants inactifs ou en difficulté, message ciblé, score de pertinence des leçons (Moodle 5.1, Google Analytics, Canvas, 360Learning).
- **Admin** : utilisateurs et rôles, écoles et thèmes, catalogue, rapports planifiés, journal d'audit, consommation IA (TalentLMS Timeline, Docebo, Chamilo).

---

## 8. Recommandations priorisées

### Socle (première version)
1. Modèle `Programme → Cours → Module → Leçon → Blocs`, cours réutilisable dans plusieurs programmes.
2. Lecteur de leçon : index latéral repliable avec coches, précédent / suivant, « marquer comme terminé » en pied collant, vérifications non notées intercalées, reprise au dernier point.
3. Éditeur par blocs avec bibliothèque par famille et aperçu apprenant.
4. Quiz : au moins QCM, réponses multiples, vrai/faux, texte à trous, appariement, ordre ; banque de questions ; tirage aléatoire ; feedback par réponse ; modes « feedback immédiat » et « feedback différé ».
5. Génération IA de questions selon le flux 7.1, avec écran de relecture et itération par question.
6. FAQ par leçon et par cours + questions publiques / privées selon 7.2.
7. Trois espaces (étudiant, enseignant, admin) avec bascule de rôle dans l'en-tête.
8. Thème par école via variables CSS ; logo, couleurs, police, page de connexion, certificat.
9. Tableaux de bord 7.6 dans leur version minimale.

### Deuxième vague
10. Réactions par leçon (utile / confus / obsolète) et score de pertinence côté auteur.
11. Brouillon de réponse IA aux questions des étudiants, validé par l'enseignant.
12. Outils d'étude à la demande pour l'étudiant : fiches mémo et quiz d'entraînement générés depuis la leçon.
13. Notation avec degré de certitude et mode « essais multiples avec indices ».
14. Test de positionnement, relances d'inactivité, enquêtes de satisfaction, attestation d'assiduité et certificat de réalisation en PDF.
15. Message ciblé « aux étudiants qui… ».
16. Journal d'audit, plafonds et journal des usages IA, interrupteur IA par cours.

### Bonus
17. Mini-jeux d'évaluation (mots croisés de vocabulaire, devinette de commande, tri d'étapes d'algorithme).
18. Quiz en direct avec classement pour les sessions synchrones.
19. Conversation avec un persona IA (entretien technique simulé, revue de code).
20. Tuteur IA par leçon, coupé pendant les évaluations.
21. Émargement par QR code pour les séances en présentiel ou en visio.
22. Synchronisation avec aperçu des différences quand un cours canonique évolue et qu'une école en utilise une variante.
23. Glossaire généré à partir du contenu du cours.

### Écueils observés à éviter
- Excès de réglages par activité (Moodle).
- Niveaux d'imbrication illimités : limiter à deux niveaux sous le cours (Blackboard Ultra, Moodle sans sous-sous-sections).
- IA cantonnée aux QCM (Canvas, Open edX).
- Questions générées publiées directement sans passer par une banque relue.
- Qualité de contenu inégale sans gabarits ni consignes communes (retours d'utilisateurs 360Learning).
- Fonctions IA facturées à part après une période gratuite (AVA de Blackboard, niveaux Canvas) : prévoir un fonctionnement dégradé sans IA.

---

## 9. Sources consultées (10 décembre 2026)

**Moodle** — https://docs.moodle.org/501/en/New_features · https://docs.moodle.org/501/en/New_for_teachers · https://docs.moodle.org/502/en/New_features · https://docs.moodle.org/501/en/AI_subsystem · https://docs.moodle.org/502/en/Question_types · https://docs.moodle.org/502/en/Question_behaviours · https://docs.moodle.org/502/en/Course_homepage · https://docs.moodle.org/502/en/Moodle_Workplace_new_features · https://moodledev.io/general/releases/5.1

**Canvas** — https://www.instructure.com/canvas · https://www.instructure.com/resources/blog/what-we-shared-april-2026-new-next-showcase · https://community.instructure.com/en/discussion/664351/igniteai-question-authoring-for-quizzes · https://community.instructure.com/en/discussion/665991/igniteai-study-tools-feature-overview · https://community.instructure.com/en/kb/articles/664347-canvas-release-notes-2026-03-21 · https://community.instructure.com/en/kb/articles/665154-canvas-release-notes-2026-11-21

**Google Classroom** — https://blog.google/products-and-platforms/products/education/bett-2026-gemini-classroom-updates/ · https://blog.google/products-and-platforms/products/education/classroom-ai-features/ · https://workspaceupdates.googleblog.com/2026/06/updates-to-gemini-in-google-classroom.html · https://blog.google/products-and-platforms/products/education/iste-2026-educator-updates/ · https://edu.google.com/intl/ALL_us/workspace-for-education/products/classroom/ · https://support.google.com/edu/classroom/answer/6020279?hl=en

**Blackboard** — https://help.anthology.com/blackboard/administrator/en/whats-new/2026-archived-release-notes/may-2026-release-notes--4000-15-.html · https://www.blackboard.com/blog/whats-new-in-blackboard-december-2025 · https://www.blackboard.com/ai-design-assistant · https://elearn.soton.ac.uk/knowledge-base/bb-ai-design-assistant · https://elearn.soton.ac.uk/knowledge-base/blackboard-ultra-updates-february-2026/

**Open edX** — https://docs.openedx.org/en/latest/community/release_notes/ulmo/ulmo_marketing_notes.html · https://docs.openedx.org/en/latest/community/release_notes/ulmo/ulmo_libraries.html · https://docs.openedx.org/en/latest/community/release_notes/verawood/verawood_marketing_notes.html · https://docs.openedx.org/en/latest/community/release_notes/verawood/ai_extension_framework.html · https://docs.openedx.org/en/latest/community/release_notes/verawood/studio_sidebar.html · https://docs.openedx.org/en/latest/community/release_notes/verawood/new_instructor_dashboard.html · https://docs.openedx.org/en/latest/learners/index.html

**360Learning** — https://www.360learning.com/fr/ · https://360learning.com/blog/product-authoring-tool/ · https://360learning.com/blog/discussion-forum/ · https://support.360learning.com/hc/en-us/articles/360056263611 · https://360learning.com/blog/relevance-score-common-training-problems/ · https://360learning.com/pricing/ · https://brandonhall.com/collaborative-learning-has-grown-up-and-360learning-is-proof/

**Docebo** — https://www.docebo.com/products/ · https://www.docebo.com/shape/ · https://www.docebo.com/products/ai-assistant/ · https://itbrief.com.au/story/docebo-launches-ai-agents-knowledge-search-for-learn

**TalentLMS** — https://www.talentlms.com/features · https://www.talentlms.com/prices · https://www.talentlms.com/free-lms

**Articulate Rise** — https://www.articulate.com/360/rise/ · https://www.articulate.com/features/assessments/ · https://www.articulate.com/360/whats-new

**Chamilo** — https://beeznest.com/nl/node/1802 · https://chamilo.org/en/chamilo-lms/ · https://interoperable-europe.ec.europa.eu/collection/education-culture-and-sport/solution/chamilo-lms/discussion/chamilo-20-exciting-announcement-edtech-community

**Claroline** — https://www.claroline.com/ · https://www.claroline.com/structure · https://www.capterra.fr/software/162688/claroline-connect · https://claroline.github.io/Claroline

**Digiforma** — https://www.digiforma.com/fonctionnalites/ · https://www.digiforma.com/fonctionnalites/elearning/ · https://www.digiforma.com/plateforme-e-learning/ · https://www.digiforma.com/fonctionnalites/suivi-des-apprenants/ · https://www.digiforma.com/solution-emargement-numerique/ · https://www.digiforma.com/fonctionnalites/assistant-ia-petronille/

**Dendreo** — https://www.dendreo.com/fonctionnalites · https://www.dendreo.com/logiciel-de-gestion/emargements-electroniques · https://www.dendreo.com/logiciel-de-gestion/extranet-stagiaire · https://www.dendreo.com/logiciel-de-gestion/quiz-et-questionnaires

**Qualiopi / FOAD** — https://rh.newstank.fr/file/public/d2776dbfa7631ebd1180b90881b0ae37/qualiopi-formation-multimodale-elements-preuves-fffod-janvier-2023.pdf · https://www.cpformation.com/quelles-pieces-justificatives-fournir-pour-les-foad/ · https://certiforma.fr/modele-feuille-emargement-formation/
