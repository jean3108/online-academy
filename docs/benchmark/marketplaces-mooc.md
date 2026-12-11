# Benchmark fonctionnel — Places de marché et MOOC

Famille étudiée : Udemy, Coursera, edX (et le moteur Open edX), FUN MOOC, OpenClassrooms, LinkedIn Learning, Domestika, MasterClass, Skillshare.

Date de la recherche : 10 décembre 2026.

Objectif : nourrir la conception d'une plateforme de formation en informatique avec espaces étudiant / enseignant / admin, cursus composés de cours, éditeur de cours par blocs, quiz (dont génération assistée par IA), FAQ et questions publiques/privées, branding par école.

---

## 1. Méthode et limites

- Une trentaine de recherches web et une quarantaine de lectures de pages (pages produit, notes de version, centres d'aide, blogs officiels, communiqués).
- Niveau de preuve indiqué dans chaque fiche :
  - **[lu]** : page officielle lue directement pendant cette session.
  - **[résumé]** : page officielle inaccessible en lecture directe (protection anti-robot), contenu connu seulement par l'extrait/résumé du moteur de recherche.
  - **[tiers]** : source tierce (revue, presse, blog). À prendre comme indicatif.
  - **[non revérifié]** : connaissance générale du produit, non reconfirmée sur une source lue pendant cette session. Utile pour l'UX, à ne pas citer comme fait daté.
- Sites qui ont refusé la lecture directe (HTTP 403, page de vérification) : `teach.udemy.com`, `support.udemy.com`, `about.udemy.com`, `blog.udemy.com`, `www.udemy.com`, `business-support.udemy.com`, `support.coursera.org`, `support.edx.org`, `www.domestika.org`, `www.masterclass.com` (hors `oncall.masterclass.com`), `help.skillshare.com`, `www.classcentral.com`, `www.businesswire.com`. Je n'ai pas cherché à contourner ces protections. Conséquence : les fiches Udemy, Domestika et MasterClass reposent davantage sur des résumés et des sources tierces que les autres.
- Aucun compte n'a été créé : les écrans connectés (lecteur de leçon, tableaux de bord) ne sont pas observés en direct. Les notes UX correspondantes sont marquées [non revérifié] quand elles ne viennent pas d'une source lue.

Fait structurant de 2026 : **Coursera et Udemy ont fusionné**. Accord annoncé le 17 décembre 2025, clôture le 11 mai 2026, opération tout en actions (0,8 action Coursera par action Udemy), les deux marques continuent d'exister côte à côte et une plateforme commune « Project Helix » est annoncée pour le premier semestre 2027 [résumé, presse + lu pour Helix].

---

## 2. Synthèse comparative

| Plateforme | Modèle | Unité pédagogique | Regroupement (cursus) | Évaluation | Aide à l'apprenant | Qui crée le contenu |
|---|---|---|---|---|---|---|
| Udemy | Place de marché ouverte, achat à l'unité + abonnement + offre entreprise | Cours = sections > « lectures » (vidéo, article), quiz, exercices de code, devoirs, tests blancs | Learning paths (surtout offre Business) | Quiz, tests blancs (jusqu'à 250 questions), exercices de code, Role Play noté | Q&A par cours, assistant IA ancré dans le cours | Tout instructeur, auto-publication |
| Coursera | Catalogue de partenaires (universités, entreprises), abonnement Coursera Plus, diplômes | Cours = modules > items (vidéo, lecture, quiz, devoir, lab, Dialogue, Role Play) | Specializations, Professional Certificates, AI Series, diplômes | Quiz, devoirs notés par les pairs ou par IA, labs notés, Role Play noté | Coach (tuteur IA), forums | Partenaires sélectionnés ; Course Builder pour les clients |
| edX | Catalogue universitaire, piste audit gratuite / piste vérifiée payante | Cours = sections > sous-sections > unités > composants | Professional Certificates, MicroMasters, exec ed, diplômes | Problèmes auto-corrigés, ORA (pairs/staff), examens chronométrés/surveillés | Xpert (assistant IA), forums | Universités partenaires via Studio |
| FUN MOOC | Plateforme publique française (GIP), MOOC gratuits en sessions | Cours Open edX | Collections, micro-certifications (7 à 30 h) | Évaluations en session, examen surveillé pour le certificat payant | Forum animé par l'équipe pédagogique | Établissements d'enseignement supérieur |
| OpenClassrooms | Cours gratuits + parcours diplômants avec mentorat | Cours = parties > chapitres (texte + vidéo courte) + quiz | Parcours = suite de projets professionnalisants | Quiz (seuil 70 %), projets soutenus à l'oral, jury | Mentor hebdomadaire, forums, conseillers | Équipe interne et experts |
| LinkedIn Learning | Abonnement, catalogue produit en studio | Cours = chapitres > vidéos courtes, quiz de chapitre, fichiers d'exercice | Learning paths, Professional Certificates, AI Skill Pathways | Quiz de chapitre, examens de certificat, défis de code, Role Play | Coaching IA, Q&A sur la page du cours | Instructeurs recrutés sur candidature, production LinkedIn |
| Domestika | Cours créatifs produits en interne, achat à l'unité + Plus + crédits | Cours = unités > leçons + ressources | Spécialisations, cours guidés | Projet final (pas de note) | Communauté et forum par cours, « AI Tutor » | Créatifs sélectionnés, production Domestika |
| MasterClass | Abonnement annuel, célébrités, production cinéma | Classe = moins de 20 leçons de 2 à 20 min + guide PDF | Playlists, Sessions, cours à certificat payants | Aucune dans l'abonnement ; projet de synthèse dans les cours à certificat | On Call (coachs IA voix/texte, jeux de rôle) | Experts célèbres, production MasterClass |
| Skillshare | Abonnement annuel, créatif | Classe = courts chapitres vidéo + projet | Learning Paths | Projet de classe partagé en galerie | Discussions par classe, communauté | Tout enseignant (avec seuils d'éligibilité aux revenus) |

---

## 3. Fiches détaillées

### 3.1 Udemy

URL : https://www.udemy.com

**Positionnement.** Place de marché ouverte : n'importe quel expert publie un cours vidéo, Udemy apporte l'audience. Trois canaux : vente à l'unité, abonnement, offre entreprise (Udemy Business). Depuis mai 2026, Udemy fait partie du groupe Coursera [résumé presse].

**Côté apprenant**
- Lecteur de cours avec Q&A par cours, notes horodatées privées (cliquer sur l'horodatage ramène au moment de la vidéo ; les autres apprenants voient qu'il existe des notes à un endroit mais pas leur contenu ni leur auteur), transcription, réglage de vitesse, raccourcis clavier [résumé du centre d'aide Udemy].
- Assistant IA intégré au lecteur : répond aux questions à partir du contenu de l'instructeur, résume une leçon ou le cours, recommande des cours ; l'icône de l'assistant, en haut à droite du lecteur, sert aussi de point d'entrée vers le Q&A humain [résumé].
- Tests blancs avec explications de réponses, exercices de code, devoirs [résumé].
- Role Play : conversation à deux entre l'apprenant et un personnage IA (recruteur, client, manager). Avant de démarrer, l'apprenant voit le scénario, le personnage et les objectifs de la « réunion » ; le retour par objectif n'est visible qu'une fois la session terminée ; option notée avec score chiffré [résumé].
- Microlearning IA : transformation des cours longs en unités courtes (vidéos brèves + quiz + activités), sur web et mobile, déploiement par phases en 2026 [tiers + résumé].
- Labs cloud dans le cours (AWS, AWS Bedrock, Azure, Azure OpenAI) [lu, blog Coursera du 8 juillet 2026].

**Côté enseignant**
- Éditeur de programme : sections, puis éléments de type leçon vidéo, article, quiz, exercice de code, devoir, test blanc ; onglets séparés pour sous-titres et accessibilité [résumé].
- Seuils de publication : au moins 30 minutes de vidéo et 5 leçons distinctes ; un article compte 1 minute pour 240 mots ; quiz, tests et exercices ne comptent pas dans la durée [résumé].
- Tests blancs jusqu'à 250 questions, avec génération par IA de l'explication de chaque réponse : l'instructeur accepte, modifie, rejette ou régénère [résumé].
- Réponses Q&A rédigées avec l'aide de l'IA, étiquetées « Generated with AI » [résumé].
- « AI Assistant Insights » (onglet Communication du tableau de bord) : regroupe en thèmes récurrents les questions posées à l'assistant, avec exemples paraphrasés pour préserver l'anonymat ; même logique pour « Q&A Insights », filtrable par cours et par période [résumé].
- Création de Role Play : scénario, personnage (nom, apparence, voix, personnalité, première réplique), durée, objectifs. Limites signalées par des instructeurs : pas d'instructions cachées au personnage, pas d'analytique dédiée (abandon, complétion) [résumé + forum].
- Microlearning : l'instructeur relit, édite et approuve les contenus courts générés à partir de ses cours [tiers].
- Feuille de route annoncée fin 2025 pour 2026 : « Instructor Subscriptions » (sessions live, formats courts, communauté) [résumé].
- Rémunération : 37 % des ventes sans coupon instructeur, 97 % avec coupon ou lien de l'instructeur ; abonnement : enveloppe de 15 % du revenu d'abonnement depuis janvier 2026, répartie au prorata des minutes consommées [résumé du centre d'aide].
- Règle qualité : les cours entièrement générés par IA sont refusés ; l'IA peut assister mais pas remplacer l'expertise [résumé].

**Côté administration (Udemy Business)**
- Parcours d'apprentissage mêlant contenus Udemy, ressources internes et externes ; assignation avec échéance, parcours publics ou privés, suivi [résumé].
- Cours propriétaires hébergés, groupes d'utilisateurs, SSO et SCIM (plan Enterprise) [résumé].
- Plan Team : parcours générés par IA, assignation de cours/parcours/évaluations, plus de 500 évaluations de compétences ; bibliothèque et taxonomie de compétences [lu, 8 juillet 2026].
- Skills Insights Hub : vue unique engagement / progression des compétences / résultats, avec recommandations générées [lu, Helix].
- Connecteurs IA : un outil tiers (Gong, Claude, Copilot, ChatGPT, Gemini) peut déclencher la création d'un Role Play prêt à l'emploi ; connexion MCP d'entreprise [lu, Helix].

**Idées différenciantes à reprendre**
- Thématisation automatique des questions d'étudiants pour l'enseignant (ce que les étudiants ne comprennent pas, par cours et par période).
- Génération IA limitée à un périmètre étroit et toujours relue : explication de réponse avec accepter / modifier / rejeter / régénérer.
- Réponse Q&A pré-rédigée par IA avec étiquette visible.
- Double taux de commission selon l'origine de la vente (inutile ici, mais le principe « lien de l'enseignant » sert au suivi d'attribution par école).
- Seuils de qualité explicites avant publication (checklist).

**Notes UX**
- Page cours orientée conversion : titre, promesse, note, nombre d'inscrits, « ce que vous apprendrez » en liste à puces, programme en accordéon avec durées, prérequis, bio instructeur, avis [non revérifié].
- Lecteur : vidéo à gauche, programme en colonne à droite avec cases cochées, onglets sous la vidéo (aperçu, Q&A, notes, annonces, avis, outils) [non revérifié] ; vitesse en bas à gauche du lecteur, assistant IA en haut à droite [résumé].

Sources : https://support.udemy.com/hc/en-us/articles/229605008 · https://support.udemy.com/hc/articles/115008041788-Create-a-Practice-Test · https://support.udemy.com/hc/en-us/articles/30104923177879-AI-Assistant-Insights-for-Instructors-Frequently-Asked-Questions · https://support.udemy.com/hc/en-us/articles/30999984483607-Course-Quality-Checklist-Use-of-AI · https://support.udemy.com/hc/en-us/sections/206457187-Course-player · https://teach.udemy.com/genai-program/ · https://teach.udemy.com/ai-supported-qa/ · https://teach.udemy.com/frequently-asked-questions-role-play/ · https://support.udemy.com/hc/en-us/articles/31519972848791-Instructors-Creating-a-Role-Play-for-your-course · https://www.edtechinnovationhub.com/news/udemy-launches-ai-powered-microlearning-to-make-existing-courses-into-adaptive-short-form-experiences · https://www.businesswire.com/news/home/20251212480068/en/ · https://blog.coursera.org/accelerating-product-and-platform-innovations-across-coursera-and-udemy/ · https://blog.coursera.org/announcing-project-helix/ · https://business.udemy.com/user-management/

---

### 3.2 Coursera

URL : https://www.coursera.org

**Positionnement.** Catalogue de cours, certificats professionnels et diplômes créés par des universités et des entreprises. La page d'accueil affiche « 310M+ learners », « 350+ leading universities and companies » et « 10,000+ courses with a subscription » avec essai gratuit de 7 jours [lu, page d'accueil, décembre 2026].

**Côté apprenant**
- Coach : assistant IA ancré dans le contenu du cours. Chiffres publiés par Coursera en septembre 2024 : plus d'un million d'apprenants aidés, +9,5 % de réussite au quiz au premier essai, +11,6 % de leçons terminées par heure [lu].
- Dialogue (dialogue socratique avec l'IA, réponse orale possible par reconnaissance vocale) et Role Play avec personnages IA parlants [lu, 8 juillet 2026].
- Labs et Role Play notés par IA (pilote), comme preuve de compétence appliquée [lu].
- Notation IA des devoirs « évalués par les pairs » : note et retour en environ 1 minute contre environ 15 heures avec les pairs ; taux de réussite au premier essai de 72 % contre 88 % ; 90 % de pouces levés ; possibilité de repasser en correction humaine (7 % le font) ; exclu des cursus à crédits [lu].
- Recommandation « prochaine étape » après un cours ou une Specialization ; mode sombre ; lecture audio des contenus texte avec enchaînement automatique [lu].
- Notes : bouton « Save Note » sous la vidéo, surlignage dans la transcription, transcription cliquable pour sauter à un passage, recherche dans le cours [résumé, billets de blog anciens].
- Ollie (juin 2026) : application mobile de microlearning pour les abonnés Coursera Plus. Vidéos d'environ 90 secondes, exercices de rappel actif (association, QCM), chat IA, leçons générées sur l'actualité, points, séries, badges, classements, mode écoute mains libres [lu].
- AI Series (novembre 2026) : 12 plans d'apprentissage sur l'IA par métier [lu, liste du blog].
- Présence dans les assistants : application dans ChatGPT (octobre 2025), agent dans Microsoft 365 Copilot (mars 2026), connecteur pour Claude (juin 2026) [lu, liste du blog].

**Côté enseignant / créateur**
- Course Builder : outil d'écriture assisté par IA. Génère plan, descriptions et objectifs à partir des entrées de l'auteur ; recommande des contenus du catalogue ; permet de mélanger modules d'experts et contenus propres ; génère des questions d'évaluation modifiables ; cours privés sur invitation. Pilote : 88 % d'auteurs satisfaits, 95 % d'apprenants satisfaits [lu].
- Import de contenus existants (Common Cartridge), questions notées par IA (rédaction, code, vidéo) avec grilles générées [résumé].
- Coach pour l'instruction interactive : l'enseignant configure une activité en précisant objectifs d'apprentissage, style d'enseignement, critères d'évaluation et fichiers de contexte [lu].
- Role Play noté : l'auteur fixe les objectifs sur lesquels l'apprenant est évalué [lu, Helix].

**Côté administration**
- Admin Home : tableau de bord repensé (utilisation, engagement, compétences) [lu].
- Admin AI : questions en langage naturel sur les données d'apprentissage, réponses avec tendances et actions recommandées [lu].
- Intégrité : « AI Browser Deterrence » détecte par apprentissage automatique des schémas suspects (temps de complétion impossibles, frappe de type robot) et pose un signalement dans le carnet de notes ; examen oral IA (« Viva », bêta) qui génère des questions de suivi sur un rendu écrit [lu pour le premier, résumé pour le second].
- Intégrations Workday et Degreed ; connexion MCP d'entreprise [lu].
- Project Helix (aperçu le 9 septembre 2026, disponibilité large prévue au premier semestre 2027) : parcours adaptatifs générés à partir d'objectifs exprimés en langage naturel, vérification des compétences, dossier de compétences portable [lu].

**Idées différenciantes à reprendre**
- Question d'accueil en un clic : « What brings you to Coursera today? » avec quatre réponses (démarrer ma carrière, changer de carrière, progresser dans mon poste, explorer hors travail) [lu].
- Dialogue socratique configuré par l'enseignant avec objectifs et critères.
- Correction IA sur grille de l'enseignant avec bascule vers un humain.
- Questions générées par IA mais toujours éditables.
- Signalement d'intégrité discret dans le carnet de notes plutôt que blocage.
- Révision espacée en micro-sessions avec séries et badges.

**Notes UX**
- Cours découpé en modules (anciennement semaines) ; chaque item porte un type et une durée estimée ; navigation latérale par module ; onglets notes, forums, notes personnelles ; bouton pour recaler les échéances [non revérifié].
- Page d'accueil : carrousels « populaires », « nouveautés », catégories, recherches tendance, FAQ en accordéon en bas de page [lu].

Sources : https://www.coursera.org/ · https://blog.coursera.org/category/product-news/ · https://blog.coursera.org/accelerating-product-and-platform-innovations-across-coursera-and-udemy/ · https://blog.coursera.org/announcing-project-helix/ · https://blog.coursera.org/introducing-ollie-a-new-microlearning-app-for-coursera-plus · https://blog.coursera.org/announcing-ai-powered-capabilities-enabling-educators-to-use-coursera-coach-to-deliver-interactive-personalized-instruction · https://blog.coursera.org/ai-grading-in-peer-reviews-enhancing-courseras-learning-experience-with-faster-high-quality-feedback · https://www.coursera.org/business/course-builder · https://www.coursera.org/campus/course-builder · https://www.coursera.org/campus/academic-integrity · https://axios.com/2026/05/11/coursera-udemy-ai-skills

---

### 3.3 edX et le moteur Open edX

URL : https://www.edx.org — moteur : https://openedx.org

**Positionnement.** Catalogue universitaire (fondé par le MIT et Harvard, exploité par 2U). edX annonce 100 millions d'apprenants en 2026 [résumé]. Le logiciel Open edX est libre et sert de moteur à edX, FUN MOOC et de nombreuses universités ; c'est la référence la plus proche de notre besoin côté auteur et administration.

**Côté apprenant (edX)**
- Deux pistes : audit gratuit avec accès temporaire ; piste vérifiée avec devoirs notés, certificat et accès illimité. Cours à partir de 50 $ environ, certificats professionnels (2 à 10 mois) à partir de 500 $ environ, formation des cadres à partir de 2 500 $ environ [lu].
- Xpert : assistant IA en chat dans les cours, présent dans plus de 3 000 cours et programmes, plus de 7 500 questions par jour [résumé].
- Application edX dans ChatGPT pour chercher et comparer des programmes (mai 2026) [résumé].

**Côté apprenant (Open edX, guide de l'apprenant)** [lu, table des matières]
- Tableau de bord, profil, prérequis et examens d'entrée, reprise du cours, indicateurs et page de progression, notes et certificats, badges.
- Discussions, équipes, wiki, recherche dans un cours ou dans tous ses cours.
- Signets ; notes avec surlignage de passages, recherche dans les notes, raccourcis clavier.
- Examens chronométrés et surveillés ; évaluations à réponse ouverte avec étapes d'évaluation par les pairs.
- Notifications avec préférences.
- Version Ulmo (janvier 2026) : nouvelles pages catalogue thématisables, notifications d'activité en plateforme et par courriel, mobile avec carrousel d'accueil (progression, vidéos, devoirs, notes) et page de progression dédiée [lu].
- Version Verawood (30 juillet 2026) : assistant IA dans l'unité, qui répond à partir du contenu de cette unité, configurable avec OpenAI, Anthropic ou un modèle auto-hébergé ; rappels pour les évaluations ouvertes ; courriels de synthèse pour réduire le bruit [lu].

**Côté enseignant / auteur (Open edX Studio)**
- Types de problèmes de base : choix unique, choix multiple, liste déroulante, saisie numérique, saisie texte. Avancés : JavaScript personnalisé, entrée évaluée en Python, expression mathématique. Outils : glisser-déposer, correcteur externe, composant LTI, évaluation à réponse ouverte (pairs / staff), instruction par les pairs, sondage, enquête, nuage de mots [lu].
- Bibliothèques de contenu : construire des sections entières une fois et les réutiliser dans plusieurs cours, avec synchronisation qui montre visuellement les changements avant de les appliquer ; rôles Admin / Auteur / Contributeur / Utilisateur par bibliothèque (Ulmo) [lu].
- Verawood : **génération de questions à choix multiples par IA directement dans Studio, relues par l'auteur et enregistrées dans une bibliothèque pour réutilisation** ; cadre d'extensions IA ouvert ; barre latérale contextuelle redimensionnable (détails, ajout de contenu, insertion depuis une bibliothèque, tags, analytique) ; historique des versions avec comparaison côte à côte ; visibilité sur les cours affectés avant publication [lu].
- Tags et taxonomies éditables dans la plateforme ; blocs LTI duplicables ; configurations LTI réutilisables [lu].
- Tableau de bord instructeur modernisé : tableaux triables et recherchables, onglets, intitulés clarifiés (Course Team, Enrollments, Grading) [lu].

**Côté administration (Open edX)**
- Console d'administration : assigner des rôles (Course Admin, Course Staff) à plusieurs utilisateurs sur plusieurs organisations, cours et bibliothèques en une action ; audit de qui a accès à quoi [lu].
- Thématisation par « design tokens » (obligatoire à partir d'Ulmo), emplacements de plugins front [lu].
- Aspects : analytique des inscriptions, progression, résultats, forums, engagement vidéo ; entrepôt de données et LRS ; certificats ; inscription en masse [lu].
- Accord à accepter avant tout téléversement dans Studio, avec nouvelle demande à chaque mise à jour de l'accord [lu].
- Prévu pour Willow (décembre 2026) : parcours modulaires empilables (microcertifications), référentiels de compétences rattachés aux évaluations, rôle lecture seule en Studio, Open edX comme fournisseur LTI [lu].

**Idées différenciantes à reprendre**
- Banque de questions partagée : toute question générée ou écrite va dans une bibliothèque réutilisable entre cours et entre écoles.
- Synchronisation bibliothèque vers cours avec aperçu des différences : c'est le mécanisme qui permet un cours unique servi à plusieurs écoles.
- Assistant IA borné à l'unité affichée, avec choix du fournisseur de modèle.
- Thème par jetons de design : base technique du branding par école.
- Hiérarchie de rôles fine et console d'audit des accès.
- Piste gratuite / piste certifiante sur le même cours.

**Notes UX**
- Hiérarchie cours > section > sous-section > unité > composant ; une unité est une page verticale de blocs [lu, docs].
- Lecteur : bandeau horizontal de navigation entre unités avec icône par type, bouton de reprise, onglets Cours / Progression / Dates / Discussion, objectif hebdomadaire [non revérifié].

Sources : https://www.edx.org/verified-certificate · https://www.edx.org/resources/edx-reaches-100m-learners · https://press.edx.org/edx-chatgpt-app-online-university-program-discovery · https://press.edx.org/ai-innovations-on-edx-demand-and-outcomes · https://openedx.org/the-platform · https://docs.openedx.org/en/latest/community/release_notes/verawood/verawood_marketing_notes.html · https://docs.openedx.org/en/latest/community/release_notes/verawood.html · https://docs.openedx.org/en/latest/community/release_notes/ulmo/ulmo_marketing_notes.html · https://docs.openedx.org/en/latest/educators/references/course_development/exercise_tools/guide_problem_types.html · https://docs.openedx.org/en/latest/learners/index.html

---

### 3.4 FUN MOOC

URL : https://www.fun-mooc.fr

**Positionnement.** Plateforme publique française opérée par le groupement d'intérêt public France Université Numérique. Cours créés par les établissements d'enseignement supérieur et leurs partenaires. Portail propulsé par Richie, LMS Open edX [lu].

**Côté apprenant** [lu, FAQ officielle]
- MOOC gratuits, en session programmée ou à son rythme. Trois sorties possibles : badge de suivi gratuit (Open Badge, sous réserve du score minimal, variable selon le cours), certificat payant optionnel, ou simple auto-formation.
- Certificat payant : inscription au certificat à l'intérieur du cours, examen en ligne surveillé ou devoir avec vérification d'identité, validation par l'équipe pédagogique. Le cours reste gratuit, seul le certificat est payant. Paiement par carte uniquement.
- Micro-certifications : formations professionnelles payantes de 7 à 30 heures, repérées par un label, combinables en parcours plus longs.
- Cycle de vie d'un cours rendu visible : ouvert aux inscriptions, à venir (seule la date de début s'affiche), archivé (contenu consultable mais forum et évaluations fermés, plus de badge), « sans animation » (inscription possible mais sans suivi, évaluation ni badge).
- Forum par cours, animé par l'équipe pédagogique ; c'est aussi le canal de support.
- Onglet Progression ; sous-titres français et/ou anglais de plus en plus fréquents.

**Côté enseignant**
- Création dans Open edX Studio (voir 3.3).
- Équipes pédagogiques des établissements ; FUN propose aussi des plateformes sur mesure (ex. FUN Campus) et un accompagnement [lu, page À propos].

**Côté administration**
- Richie (CMS open source, Django CMS + React, licence MIT) : catalogue multilingue, moteur de recherche avec autosuggestion et filtres avancés, personnalisation des couleurs et styles, droits d'accès et modération par organisation / cours / catégorie, synchronisation avec un ou plusieurs LMS (Open edX, Moodle) [lu].
- Pages organisation : chaque établissement a sa page et ses cours [lu, page d'accueil].
- Parcours d'achat de micro-certification : choix de la formation, signature du contrat en ligne, validation de documents, puis accès au tableau de bord [résumé d'un atelier].

**Idées différenciantes à reprendre**
- Séparation nette portail (catalogue, marque, pages école) et moteur de cours.
- Statuts de session explicites sur chaque carte de cours.
- Gratuit par défaut, certification en option.
- Badges ouverts (Open Badges) plutôt que PDF seul.
- Format micro-certification de 7 à 30 heures, empilable.
- Collections thématiques transverses aux établissements.

**Notes UX**
- Accueil : slogan, champ de recherche central, bouton « explorer le catalogue », derniers cours en cartes (titre, établissement, code, statut), actualités, thématiques, collections, établissements [lu].
- Point de vigilance : des avis d'utilisateurs signalent une panne de connexion d'environ une semaine fin mars 2026 lors d'un changement de service d'identification [tiers, Trustpilot]. La migration d'authentification est un risque produit réel.

Sources : https://www.fun-mooc.fr/en/ · https://www.fun-mooc.fr/en/faq/ · https://www.fun-mooc.fr/fr/a-propos/ · https://richie.education/ · https://www.enseignementsup-recherche.gouv.fr/fr/fun-mooc-90272 · https://fr-be.trustpilot.com/review/www.fun-mooc.fr

---

### 3.5 OpenClassrooms

URL : https://openclassrooms.com (redirige désormais vers https://openclassrooms.edu)

**Positionnement.** École en ligne française. Deux étages : cours en libre accès (plus de 500) et parcours diplômants menant à des titres reconnus par l'État, avec mentorat individuel. 46 formations donnent accès à un titre RNCP de niveau 5 à 7 [résumé].

**Côté apprenant**
- Cours : une ou plusieurs parties, alternance de texte, images et vidéos ; vidéos de 10 minutes maximum, 3 à 4 minutes en moyenne, téléchargeables pour le hors-ligne ; 5 à 15 heures de travail par cours [lu].
- Chaque partie d'un cours certifiant se termine par des exercices de deux types : quiz corrigés automatiquement et activités corrigées [lu].
- Règle de réussite : tous les exercices faits et au moins 70 % à chacun, ce qui donne droit à un certificat de réussite [lu].
- Parcours : suite logique de cours, exercices et projets ; certificat de parcours quand tous les certificats de cours et/ou projets sont obtenus [lu].
- Parcours diplômant en six étapes : orientation par un conseiller, date de début libre (pas de rentrée fixe), intégration par webinaire et planning, acquisition des compétences par projets, jury, carrière [lu].
- Projets fondés sur des scénarios professionnels ; cycle : travail avec le mentor, dépôt du livrable, soutenance orale en ligne devant un évaluateur ; projet retravaillé si non validé. Seuls les projets sont obligatoires, les cours sont des ressources [lu + résumé].
- Mentorat : session hebdomadaire en visioconférence de 45 minutes à 1 heure, planifiée par l'étudiant, soirs et week-ends compris [lu + résumé].
- Communauté : réseau social privé étudiants / mentors ; forums liés aux cours (plus de 8 millions de messages) ; regroupement automatique des étudiants ayant commencé au même moment [lu].
- Conseillers qui interviennent en cas de retard [lu].

**Côté enseignant / mentor**
- Espace mentor : planning, dates des soutenances à venir, livrables déposés par les étudiants [résumé].
- Compte rendu obligatoire après chaque session ; il fait partie du dossier de l'étudiant et conditionne la facturation du mentor [résumé].
- Évaluateur distinct du mentor : livrables déposés 48 heures avant, décision rendue sous 24 heures, onglet « Guide mentor » avec les critères d'analyse [résumé].
- Les mentors sont formés par des cours OpenClassrooms dédiés (rôle du mentor, évaluer un travail) [résumé].

**Côté administration**
- Jury de professionnels et de représentants pédagogiques qui examine l'ensemble des soutenances ; en cas de refus, pistes d'amélioration et nouveaux projets [résumé].
- Page publique d'indicateurs de résultats (taux de réussite à la certification : 99,2 % en 2024, 99,8 % en 2025, chiffres auto-déclarés) [résumé].
- Parcours financés par des tiers : pages dédiées par type de financement et par cohorte [résumé].

**Idées différenciantes à reprendre**
- Pédagogie par projet : le projet est l'unité de validation, les cours sont des ressources au service du projet.
- Compétences rattachées aux projets et vérifiées en soutenance.
- Séparation mentor (accompagne) / évaluateur (valide).
- Compte rendu de session structuré, versé au dossier de l'étudiant.
- Entrée permanente, sans rentrée.
- Seuil de réussite simple et lisible (70 % partout).
- Vidéos très courtes enchâssées dans un texte complet, donc cours lisible sans vidéo.

**Notes UX**
- Cours « texte d'abord » : sommaire par parties et chapitres numérotés, quiz en fin de partie, encadré de synthèse en fin de chapitre, durée et difficulté affichées en tête [partiellement lu ; mise en page non revérifiée].
- Tableau de bord de parcours centré sur le projet en cours, la prochaine session de mentorat et l'avancement [non revérifié].

Sources : https://openclassrooms.edu/fr/how-does-it-work · https://openclassrooms.edu/fr/learning-experience · https://openclassrooms.com/fr/p/indicateurs-de-resultats-des-formations · https://openclassrooms.com/fr/courses/7766186-mentorat-explorez-le-role-du-mentor-openclassrooms/7998509-mobilisez-les-piliers-pedagogiques-d-openclassrooms · https://openclassrooms.com/fr/courses/5197181-mentorat-evaluez-le-travail-d-un-etudiant/7195006-appuyez-vous-sur-les-ressources-openclassrooms · https://openclassrooms.com/en/policies/internal-rules-for-students

---

### 3.6 LinkedIn Learning

URL : https://www.linkedin.com/learning

**Positionnement.** Bibliothèque par abonnement de cours vidéo professionnels (22 000 à 24 000 cours selon les pages), adossée au profil et au graphe de compétences LinkedIn. Fort accent entreprise [lu].

**Côté apprenant**
- Historique d'apprentissage pour suivre, revoir et reprendre [lu].
- Par cours : fichiers d'exercice téléchargeables, notes personnelles, quiz de chapitre [lu].
- Certificat de fin de cours ou de parcours, automatique, téléchargeable et ajoutable au profil LinkedIn [lu].
- Parcours d'apprentissage (listes ordonnées par compétence ou objectif), cours enregistrés, suivi de compétences avec recommandations [lu].
- Coaching IA conversationnel avec recommandations selon le rôle et les objectifs, disponible en français ; recherche IA ; explications et points clés générés par cours [lu].
- Role Play : s'entraîner à des conversations réelles (entretien annuel, vente) ; plus de 30 scénarios créés par des instructeurs et intégrés aux cours [lu].
- Pratique du code : GitHub Codespaces et GitHub Models, défis de code, cours à projet ; laboratoires cybersécurité Hack The Box [lu].
- Sous-titres traduits automatiquement : 46 langues au total [lu].
- Formats : audio, texte, « office hours », nano-learning [lu].
- Q&A interactif sur la page du cours avec instructeurs et autres apprenants [résumé].

**Côté enseignant**
- Recrutement sur candidature : profil, langue, expertise, titre de cours avec 3 à 5 objectifs, vidéo d'essai de 1 à 2 minutes. Pas de réponse garantie [lu].
- Production assurée par LinkedIn avec concepteurs pédagogiques, producteurs, réalisateurs, monteurs ; tournage en studio ou à distance ; deux styles (face caméra ou capture d'écran) [lu + résumé].
- Rémunération en redevances, détails non publics [résumé].

**Côté administration**
- Parcours, collections, campagnes ; recommandation ou assignation, y compris de Role Play [lu].
- Téléversement de contenus propres [lu].
- Création de scénarios de Role Play à partir des référentiels de l'organisation ; statistiques d'usage [lu].
- Curation de contenus assistée par IA [lu].
- Intégrations LMS / LXP, Workday, Degreed [lu].
- Career Hub : parcours de carrière, guides de rôle, bourse d'emplois interne, plans de développement générés selon l'objectif de carrière, comparaison des compétences internes aux tendances du marché [lu].
- Petit plan équipe (jusqu'à 20 comptes) avec tableau de bord simple de progression [lu].

**Idées différenciantes à reprendre**
- Certificat ajouté au profil LinkedIn en un clic.
- Bloc de notes par cours et fichiers d'exercice visibles près du nom de l'instructeur.
- Quiz court à chaque chapitre.
- Lien direct objectif de carrière vers plan d'apprentissage généré.
- Bac à sable de code hébergé pour les cours techniques.
- Partage par lien pérenne pour intégrer un cours dans un autre LMS.

**Notes UX**
- Lecteur : icônes en haut à droite (enregistrer, ajouter à une collection ou un parcours, partager) ; en bas à droite (vitesse, sous-titres, réglages, volume, plein écran) [tiers, guide de bibliothèque universitaire].
- Sommaire par chapitres à gauche, onglets aperçu / Q&A / bloc-notes / transcription [non revérifié].
- Accueil : recherche par compétence ou logiciel, recommandations selon l'historique et les compétences suivies [tiers].

Sources : https://www.linkedin.com/help/learning/answer/a705994 · https://business.linkedin.com/learn/compare-plans · https://business.linkedin.com/learn/customer-success-center/product-updates/all-updates/q1-26 · https://business.linkedin.com/learn/customer-success-center/product-updates/all-updates/q4-25 · https://business.linkedin.com/learn/instructors · https://tp.libguides.com/linkedinlearning/features

---

### 3.7 Domestika

URL : https://www.domestika.org

**Positionnement.** Cours créatifs (illustration d'abord, puis design, animation, artisanat, photo) à forte qualité de production, communauté de créatifs. Catalogue majoritairement en espagnol et portugais, sous-titré [tiers]. Fiche fondée surtout sur des sources tierces : le site officiel a refusé la lecture.

**Côté apprenant**
- Chaque cours mène un projet complet du croquis à la pièce finie ; leçons courtes ; ressources téléchargeables (pinceaux, gabarits, fichiers sources) [tiers].
- Sous-titres rédigés par des professionnels, pas automatiques [tiers].
- Communauté par cours : poser des questions, publier son projet, échanger ; l'enseignant peut commenter le projet final [tiers].
- Certificat signé par l'enseignant avec QR code vers le projet final ; sans valeur académique ; pas de notation [tiers].
- Modèle d'accès : achat à l'unité avec accès permanent, remises fréquentes ; abonnement Plus (catalogue tournant annoncé à « plus de 1 000 cours », remise sur les autres cours) ; crédits pour débloquer des cours dans l'application, avec date d'expiration ; Plus 1 mois à 19,99 $ en achat intégré [résumé de la page officielle et de la fiche App Store + tiers].
- « AI Tutor » : assistant conversationnel optionnel mentionné dans les conditions d'utilisation mises à jour en juillet 2026, sans garantie d'exactitude, disponibilité variable selon les pays [résumé].
- Formats « spécialisation » et « cours guidé » visibles au catalogue [résumé].

**Côté enseignant**
- Candidature par proposition de cours ; Domestika prend en charge les coûts de production [résumé de la page officielle].
- Tournage en interne avec équipe dédiée (curateur de contenu, responsable de production, réalisateur, assistant) ; l'enseignant ne téléverse pas ses vidéos [tiers].
- Avance versée après production, puis redevances une fois l'avance récupérée ; prix non fixés par l'enseignant [tiers].

**Côté administration**
- Rien de public sur l'outillage interne. Le modèle est éditorial : sélection, production et tarification centralisées.

**Idées différenciantes à reprendre**
- Un cours = un projet final, publié dans une galerie visible depuis la page du cours.
- Certificat qui pointe (QR code) vers le travail réalisé, donc preuve et pas seulement attestation.
- Structure fixe : unités numérotées, leçons courtes, ressources jointes, unité finale « projet ».
- Sous-titres humains multilingues comme levier de réutilisation d'un même cours.

**Notes UX**
- Page cours : bande-annonce, plan par unités (U1, U2…), projet final, onglets présentation / contenu / communauté / projets [non revérifié].
- La recherche du catalogue est jugée faible par une revue ; la découverte passe par les enseignants [tiers].

Sources : https://www.domestika.org/en/teachers · https://www.domestika.org/en/courses/plus · https://domestika.org/en/terms · https://apps.apple.com/us/app/-/id1444399346 · https://scorebeyond.com/domestika-review/ · https://skillscouter.com/domestika-review/ · https://www.goodreads.com/author_blog_posts/22886701-behind-the-scenes-the-making-of-an-online-course-with-domestika

---

### 3.8 MasterClass

URL : https://www.masterclass.com

**Positionnement.** Abonnement à des classes vidéo de célébrités et d'experts reconnus, production de niveau cinéma. Plus inspirationnel que qualifiant. Fiche fondée sur des sources tierces et sur la page On Call : le site principal a refusé la lecture.

**Côté apprenant**
- Classes de moins de 20 leçons, 2 à 20 minutes par leçon, 2 à 5 heures au total [tiers].
- Guide de classe en PDF (cahier d'exercices avec conseils et exercices, souvent plusieurs dizaines de pages) ; compléments selon la classe (livre de recettes, liste de matériel) [tiers].
- Lecteur : vitesses 0,5x à 2x, HD 1080p, signets horodatés, « My Notes » (pas en plein écran, absent de l'application), tout réuni sur une page « My Progress » [tiers].
- Partage d'une leçon avec accès invité de 14 jours pour le destinataire [tiers].
- Sessions : format plus pratique où l'on produit quelque chose, avec fil communautaire pour publier son travail et recevoir des retours [tiers].
- Playlists : extraits de plusieurs classes regroupés par thème [tiers].
- Application iOS / Android / TV, versions audio des leçons, téléchargement hors-ligne selon le plan [tiers].
- Plans annuels uniquement : Standard 10 $/mois (1 appareil, pas de hors-ligne), Plus 15 $/mois (2 appareils), Premium 20 $/mois (6 appareils) ; même catalogue de 200+ classes [tiers, plusieurs revues concordantes].
- Pas de certificat dans l'abonnement ; cours à certificat vendus séparément (250 à 299 $ selon les sources) avec projet de synthèse, non accrédités [tiers].
- On Call : coachs IA construits avec les experts, en voix ou en texte, pour s'entraîner par jeu de rôle et se faire coacher ; produit distinct, en bêta [lu pour l'accroche, résumé pour le détail].

**Côté enseignant**
- Aucun outil auteur : les experts sont invités, MasterClass produit tout.

**Côté administration**
- Rien de public. Offre entreprise existante, non étudiée.

**Idées différenciantes à reprendre**
- Soin de la production et de la bande-annonce comme premier contact avec un cours.
- Guide PDF téléchargeable par cours (utile pour la révision et l'impression).
- Mode audio des leçons.
- Lien de partage avec accès invité limité dans le temps : bon outil d'acquisition pour une école.
- Page unique « ma progression » qui réunit notes et signets de tous les cours.
- Jeu de rôle vocal avec un expert simulé (entretien technique, soutenance).

**Notes UX**
- À la connexion : recommandations de classes, sessions et playlists ; bibliothèque filtrable par catégorie, format et durée ; filtre personnel en cours / terminées / liste d'attente [tiers].
- Faiblesses relevées : recherche qui mélange classes et leçons ; pas de forum ; application jugée moins aboutie que le web [tiers].

Sources : https://oncall.masterclass.com · https://www.masterclass.com/help-center/oncall/answers/about-master-class-on-call--id--KKfzh9wwSBy9ds4vs6Gnzg · https://onlinecourseing.com/masterclass-review/ · https://www.bloggersideas.com/masterclass-review-worth-it/ · https://www.prosperityforamerica.org/how-much-does-masterclass-cost/

---

### 3.9 Skillshare

URL : https://www.skillshare.com

**Positionnement.** Communauté d'apprentissage créatif par abonnement (illustration, design, photo, vidéo, freelancing). La page tarifs annonce « 11 million+ » membres et « 9,000+ teachers » [lu].

**Côté apprenant**
- Abonnement annuel : 167,88 $ par an, soit 13,99 $ par mois ; essai gratuit puis facturation annuelle [lu].
- Inclus : classes sans publicité, application et hors-ligne, Learning Paths (suites de classes vers un objectif), communauté, « Certificates and Badges » [lu]. Une revue tierce affirme au contraire l'absence de certificat : la page officielle fait foi, mais ces certificats restent des attestations internes.
- Classe découpée en courts chapitres vidéo ; progression synchronisée entre appareils [tiers].
- Page de classe à quatre onglets : About, Reviews, Discussions, Projects & Resources [tiers].
- Galerie de projets d'étudiants, triable par tendance, récence ou votes ; a remplacé les groupes, arrêtés en 2023 [tiers].
- Filtres de catalogue : Originals / Staff Pick, niveau, durée, date [tiers].
- Les ateliers live et cours en cohorte ont été arrêtés [tiers].

**Côté enseignant**
- Publication ouverte ; rémunération par part des minutes regardées dans une enveloppe de redevances ; primes de parrainage ; vente de produits numériques [résumé + tiers].
- Depuis le 1er janvier 2026, seuil minimal d'abonnés pour être éligible aux revenus ; selon Skillshare, 90 % des enseignants qui perdent l'éligibilité gagnaient moins de 5 $ par mois [résumé du centre d'aide].
- Environ 700 « Originals » produits avec des créatifs partenaires sur 30 000+ classes [tiers].

**Côté administration**
- Offre équipes à tarif réduit [lu]. Pas de détail public sur l'outillage.

**Idées différenciantes à reprendre**
- Onglet « Projets et ressources » sur chaque cours : énoncé du projet, fichiers, galerie des rendus.
- Tri de la galerie par votes : reconnaissance entre pairs sans notation.
- Étiquette éditoriale (choix de l'équipe) comme signal de qualité dans un catalogue ouvert.
- Rémunération à la minute regardée : montre qu'il faut mesurer le temps réellement suivi, pas seulement l'inscription.

**Notes UX**
- Parcours de prise en main court : compte, navigation et premier cours en moins de 20 minutes selon une revue [tiers].
- Tableau de bord : listes enregistrées, classes des enseignants suivis, contenus populaires [tiers].

Sources : https://www.skillshare.com/en/pricing · https://help.skillshare.com/hc/en-us/articles/41694886825229-Skillshare-Teacher-Earnings-Update-Effective-January-1-2026 · https://help.skillshare.com/hc/en-us/articles/46487542333837 · https://e-student.org/skillshare-review/

---

## 4. Enseignements transverses

1. **L'IA est partout, mais bornée et relue.** Les usages qui se généralisent en 2026 : assistant ancré dans le contenu de la leçon (Udemy, Coursera Coach, edX Xpert, Open edX Verawood, Domestika), génération de questions éditables (Coursera Course Builder, Open edX Verawood), explication de réponse (Udemy), correction sur grille (Coursera). Dans tous les cas l'enseignant accepte, modifie ou rejette. Udemy refuse les cours entièrement générés.
2. **Le jeu de rôle conversationnel devient un type d'activité standard** (Udemy, Coursera, LinkedIn Learning, MasterClass On Call) : scénario + personnage + objectifs, retour par objectif à la fin. Pour l'informatique : entretien technique, revue de code, soutenance de projet, recueil de besoin client.
3. **La preuve de compétence remplace la complétion** : labs notés en bac à sable, Role Play noté, projets soutenus (OpenClassrooms), certificat pointant vers le projet (Domestika), dossier de compétences portable (Helix), référentiels de compétences (Open edX Willow).
4. **Structure à trois ou quatre niveaux partout** : cursus/parcours > cours > section/partie > leçon/unité, avec des éléments typés et une durée estimée par élément.
5. **Banque de contenus réutilisables** : les bibliothèques Open edX (sections entières réutilisées entre cours, synchronisation avec aperçu des différences) sont la réponse directe au besoin « un seul cours pour plusieurs écoles ».
6. **Branding** : Open edX (jetons de design) et Richie (couleurs, styles, pages organisation) séparent la marque du contenu. Les places de marché grand public n'offrent pas de marque par établissement, sauf pages partenaire (Coursera, FUN).
7. **Les questions des étudiants sont une donnée pédagogique** : Udemy regroupe les questions en thèmes pour l'instructeur ; Coursera recommande des fils de forum ; FUN fait du forum le canal de support. Aucune plateforme étudiée ne met en avant une question privée à l'enseignant dans le fil du cours : c'est un point de différenciation possible.
8. **Microlearning et habitudes** : Ollie (vidéos de 90 secondes, rappel actif, séries, badges, classements), microlearning Udemy, nano-learning LinkedIn. OpenClassrooms plafonne ses vidéos à 10 minutes.
9. **Notes et signets horodatés** sont un standard du lecteur (Udemy, Coursera, LinkedIn, MasterClass, Open edX), privés par défaut.
10. **Gratuit pour apprendre, payant pour certifier** (edX, FUN, OpenClassrooms) reste le modèle le plus lisible pour un public étudiant.
11. **Deux modèles d'offre de contenu** : ouvert (Udemy, Skillshare) avec seuils et étiquettes de qualité a posteriori ; éditorial (LinkedIn, Domestika, MasterClass, OpenClassrooms) avec production centralisée. Une plateforme multi-écoles se situe entre les deux : enseignants habilités par école, relecture avant publication.
12. **L'apprentissage sort de la plateforme** : connecteurs vers ChatGPT, Claude, Copilot et MCP chez Coursera et Udemy.
13. **Risques observés** : migration d'authentification (panne FUN), dégradation perçue quand l'IA remplace les pairs sans recours (Coursera a gardé la bascule vers l'humain), contenus IA de faible qualité (règle Udemy), analytique absente sur les nouvelles activités (Role Play Udemy).

---

## 5. Recommandations pour notre plateforme

### 5.1 Modèle de contenu
- Hiérarchie : **Cursus > Cours > Chapitre > Leçon > Blocs**. Leçon = page verticale de blocs (modèle « unité » Open edX).
- Blocs prioritaires : texte riche, vidéo, code avec coloration, encadré (à retenir / attention), image ou schéma, fichier joint, quiz intégré, exercice de code, FAQ, résumé de fin de leçon. Durée estimée calculée (texte : 240 mots par minute, règle Udemy).
- Un cours appartient à une **bibliothèque commune** et est **rattaché** à un ou plusieurs cursus d'écoles, sans copie. L'école ne possède que l'habillage et l'ordre des cours.
- Banque de questions par cours, réutilisable dans plusieurs quiz.

### 5.2 Espace étudiant
- Question d'accueil en un clic (objectif) puis recommandation d'un cursus.
- Tableau de bord : bouton « reprendre », cursus en cours avec pourcentage, prochaines échéances, série de jours actifs, badges.
- Lecteur : sommaire latéral avec cases cochées, navigation précédent / suivant, notes privées et signets par leçon, recherche dans le cours, mode sombre.
- Quiz : seuil de réussite affiché (70 % par défaut), explication après chaque réponse, nouvelles tentatives.
- Questions : bouton « poser une question » sur chaque leçon avec choix **publique** (visible de la promotion, réponses possibles des pairs) ou **privée** (enseignant seulement). FAQ du cours affichée avant le formulaire pour éviter les doublons.
- Certificat de cours et de cursus, vérifiable par lien public, partageable sur LinkedIn.
- Projet de fin de cours avec galerie des rendus (optionnel selon le cours).

### 5.3 Espace enseignant
- Éditeur par blocs avec glisser-déposer, brouillon / publié, aperçu étudiant.
- **Quiz assisté par IA en boucle de relecture** : générer N questions à partir du contenu de la leçon, puis par question accepter / modifier / régénérer / rejeter, consigne libre pour itérer (« plus difficile », « ajoute une question sur les jointures »). Génération de l'explication de chaque réponse. Rien n'est publié sans validation.
- Boîte de réception des questions avec filtres (cours, publique/privée, sans réponse), brouillon de réponse proposé par l'IA et étiqueté, action « transformer en entrée de FAQ ».
- Vue « thèmes des questions » par cours et par période.
- Statistiques par leçon : taux de complétion, taux de réussite par question de quiz (repérer les questions mal posées).
- Checklist de publication (nombre minimal de leçons, quiz présent, description, objectifs).

### 5.4 Espace admin
- Gestion des écoles : logo, couleurs (jetons de design), nom affiché, page d'accueil d'école, liste des cursus.
- Rôles : admin, enseignant, étudiant ; rattachement d'un enseignant à des cours ; vue d'audit « qui a accès à quoi ».
- Gestion des utilisateurs, inscriptions en masse par fichier, cohortes par école.
- Tableau de bord : inscrits, actifs, complétion par cursus, questions en attente.
- Journal des contenus générés par IA (qui, quand, accepté ou non).

### 5.5 Branding par école
- Thème par variables CSS pilotées par l'école (couleur principale, accent, logo, police de titres), appliqué au portail, au lecteur et aux certificats.
- Le contenu du cours ne contient aucune couleur ni logo en dur.
- URL ou sous-chemin par école ; le même cours s'affiche avec l'habillage de l'école par laquelle l'étudiant est entré.

### 5.6 À garder pour plus tard
- Assistant IA ancré dans la leçon affichée.
- Jeu de rôle (entretien technique, soutenance).
- Bac à sable de code noté sur grille.
- Mentorat avec compte rendu de session.
- Révision espacée mobile, mode audio.
- Open Badges et référentiel de compétences.
- Lien de partage invité limité dans le temps.

---

## 6. Sources principales

Officielles, lues directement
- https://www.coursera.org/
- https://blog.coursera.org/category/product-news/
- https://blog.coursera.org/accelerating-product-and-platform-innovations-across-coursera-and-udemy/
- https://blog.coursera.org/announcing-project-helix/
- https://blog.coursera.org/introducing-ollie-a-new-microlearning-app-for-coursera-plus
- https://blog.coursera.org/announcing-ai-powered-capabilities-enabling-educators-to-use-coursera-coach-to-deliver-interactive-personalized-instruction
- https://blog.coursera.org/ai-grading-in-peer-reviews-enhancing-courseras-learning-experience-with-faster-high-quality-feedback
- https://www.coursera.org/business/course-builder
- https://www.coursera.org/campus/course-builder
- https://www.edx.org/verified-certificate
- https://openedx.org/the-platform
- https://docs.openedx.org/en/latest/community/release_notes/verawood/verawood_marketing_notes.html
- https://docs.openedx.org/en/latest/community/release_notes/ulmo/ulmo_marketing_notes.html
- https://docs.openedx.org/en/latest/educators/references/course_development/exercise_tools/guide_problem_types.html
- https://docs.openedx.org/en/latest/learners/index.html
- https://www.fun-mooc.fr/en/
- https://www.fun-mooc.fr/en/faq/
- https://www.fun-mooc.fr/fr/a-propos/
- https://richie.education/
- https://openclassrooms.edu/fr/how-does-it-work
- https://openclassrooms.edu/fr/learning-experience
- https://www.linkedin.com/help/learning/answer/a705994
- https://business.linkedin.com/learn/compare-plans
- https://business.linkedin.com/learn/customer-success-center/product-updates/all-updates/q1-26
- https://business.linkedin.com/learn/customer-success-center/product-updates/all-updates/q4-25
- https://business.linkedin.com/learn/instructors
- https://www.skillshare.com/en/pricing
- https://oncall.masterclass.com

Officielles, connues par résumé de recherche (lecture directe refusée)
- https://support.udemy.com/hc/en-us/articles/229605008
- https://support.udemy.com/hc/articles/115008041788-Create-a-Practice-Test
- https://support.udemy.com/hc/en-us/articles/30104923177879-AI-Assistant-Insights-for-Instructors-Frequently-Asked-Questions
- https://support.udemy.com/hc/en-us/articles/30999984483607-Course-Quality-Checklist-Use-of-AI
- https://support.udemy.com/hc/en-us/sections/206457187-Course-player
- https://support.udemy.com/hc/en-us/articles/31519972848791-Instructors-Creating-a-Role-Play-for-your-course
- https://teach.udemy.com/genai-program/
- https://teach.udemy.com/ai-supported-qa/
- https://teach.udemy.com/frequently-asked-questions-role-play/
- https://www.businesswire.com/news/home/20251212480068/en/
- https://business.udemy.com/user-management/
- https://press.edx.org/ai-innovations-on-edx-demand-and-outcomes
- https://press.edx.org/edx-chatgpt-app-online-university-program-discovery
- https://www.edx.org/resources/edx-reaches-100m-learners
- https://openclassrooms.com/fr/p/indicateurs-de-resultats-des-formations
- https://www.domestika.org/en/teachers
- https://www.domestika.org/en/courses/plus
- https://domestika.org/en/terms
- https://www.masterclass.com/help-center/oncall/answers/about-master-class-on-call--id--KKfzh9wwSBy9ds4vs6Gnzg
- https://help.skillshare.com/hc/en-us/articles/41694886825229-Skillshare-Teacher-Earnings-Update-Effective-January-1-2026

Tierces
- https://axios.com/2026/05/11/coursera-udemy-ai-skills
- https://techcrunch.com/2025/12/17/coursera-and-udemy-enter-a-merger-agreement-valued-at-around-2-5b
- https://www.edtechinnovationhub.com/news/udemy-launches-ai-powered-microlearning-to-make-existing-courses-into-adaptive-short-form-experiences
- https://dawsonite.dawsoncollege.qc.ca/2026/01/whos-grading-you-on-coursera-the-shift-from-human-peers-to-ai/
- https://tp.libguides.com/linkedinlearning/features
- https://onlinecourseing.com/masterclass-review/
- https://scorebeyond.com/domestika-review/
- https://e-student.org/skillshare-review/
- https://apps.apple.com/us/app/-/id1444399346
- https://fr-be.trustpilot.com/review/www.fun-mooc.fr
