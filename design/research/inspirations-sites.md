# Veille design — plateformes edtech / dev-learning (décembre 2026)

Objectif : nourrir la direction artistique d'une plateforme de formation en ligne en informatique, en français, pour trois publics (étudiants post-bac, adultes en reconversion, lycéens), avec une contrainte forte : des parcours et cours **« brandables »** par école.

## Méthode et limites

- **Observation directe** : chaque site a été chargé dans Chromium (Playwright, viewport 1360 x 850, `deviceScaleFactor` 1, locale `fr-FR`) le 10/12/2026. Pour chaque page : capture du haut de page + 2 à 3 captures après défilement, et extraction des styles calculés (polices, tailles, graisses, interlignage, couleurs de fond dominantes, styles des boutons).
- **Pages vues** : pages d'accueil des 22 sites, plus des pages profondes quand elles sont publiques (fiche cours, parcours, leçon, article, carte de concepts, design system).
- **Captures** : une sélection de 44 captures compressées est dans `design/research/screenshots/` (nommage `site-N.jpg`).
- **Valeurs chiffrées** : les couleurs et tailles ci-dessous sont celles mesurées dans le navigateur (converties en hex). Quand une valeur est donnée « ≈ » elle est estimée à l'œil sur la capture.
- **Ce qui n'a PAS pu être observé** :
  - **Khan Academy** (`khanacademy.org`) et **MasterClass** (`masterclass.com`) bloquent les navigateurs automatisés (page « Client Challenge » / 403). Je n'ai pas contourné ces protections. Pour Khan, je m'appuie sur son design system public **Wonder Blocks** (Storybook + dépôt GitHub) et sur son blog ; pour MasterClass, uniquement sur des sources secondaires (article Creative Boom sur l'identité Gretel). Ces deux fiches sont donc moins fiables que les autres.
  - **Espaces connectés** (dashboards étudiants réels, lecteurs de leçon derrière login) : non visités. Ce que je dis des dashboards vient des captures produit affichées sur les pages marketing ou des pages d'app publiques (Scrimba, Boot.dev, Exercism).
  - **Micro-interactions** : captures statiques, pas de test de survol ni d'animation. Ce qui est noté vient de l'état visible (ombres, bords « 3D », états actifs, transitions de nav au scroll).
- **Changements notables constatés ce jour** :
  - **Frontend Masters s'appelle désormais Master.dev** (`frontendmasters.com` redirige vers `master.dev`).
  - **Arc ferme** : `arc.net` affiche « A farewell to Arc — shutting down in 12 days » (22/12/2026), avec migration vers Dia. La page reste une belle référence typographique.
  - **OpenClassrooms passe en `.edu`** (`openclassrooms.edu`) et se présente comme université américaine accréditée.
  - **Stripe** a abandonné ses boutons pilule : rayon 4 px, graisse 300 partout.

---

## 1. Fiches par site

### 1.1 Brilliant — https://brilliant.org/
Captures : `brilliant-1.jpg`, `brilliant-3.jpg`

- **Hiérarchie** : héros centré, une seule promesse (« Master math and coding, from homework to test day »), sous-titre gris à 40 % d'opacité, deux CTA de segmentation (« I'm a learner » / « I'm a parent or teacher »). Juste en dessous, un éventail de 7 cartes inclinées qui montrent de **vraies leçons interactives** (pas des photos). Ensuite des sections alternées texte / démo sur fond chaud.
- **Typo** : titres en **CoFo Robert** (serif à empattements carrés), 54 px / graisse 500 / interlignage 1.1 / letter-spacing -1 px ; texte en **CoFo Brilliant** (grotesque), 18 px / 27 px. Le contraste serif-titre / sans-texte donne un ton « manuel scolaire moderne ».
- **Palette** : blanc `#FFFFFF`, gris chaud `#F5F3F1` et `#FAF9F8` pour les bandes, noir pur pour le texte, **un seul accent** vert `#29CC57` (foncé `#15B441`). Les illustrations de cours utilisent un bleu roi unique.
- **Composants** : navigation flottante en pilule (rayon 9999 px, ombre `0 4px 10px rgba(0,0,0,.05)`), qui change de CTA au scroll (« Sign in » puis « Get started » noir). Onglets en pilules (noir = actif). CTA principal avec **bord inférieur plus foncé** (effet touche physique).
- **Illustrations** : pictogrammes de cours en volumes géométriques bleus (isométrie simple), mascotte-tuteur IA « Koji » (forme verte minimaliste) présente dans les démos.
- **Dashboard (aperçu marketing)** : carte « Problems solved » avec histogramme hebdomadaire turquoise, sélecteur de profil en pilules, message « Track your progress and know what to practice next ».
- **Pédagogie visible** : « Start at the right level, with a plan that adapts » (test de positionnement), tuteur qui guide sans donner la réponse.
- **A retenir** : fond chaud + un accent + titres serif ; montrer le produit dans le héros ; CTA de segmentation par public.

### 1.2 Duolingo — https://www.duolingo.com/
Captures : `duolingo-1.jpg`, `duolingo-2.jpg`

- **Hiérarchie** : héros ultra-dépouillé — illustration à gauche, phrase + 2 boutons à droite, aucun menu. Barre de langues en bas de l'écran. Puis sections en zigzag avec un titre de 2 à 3 mots en minuscules (« gratuit. fun. efficace. »).
- **Typo** : **duolingo-sans** pour le texte (17 px / 24 px, gris `#777777`), **feather** (arrondie, très grasse) pour les titres de section : 48 px / 700 en vert. Titre du héros volontairement petit (32 px / 700, gris `#4B4B4B`). Boutons en capitales espacées.
- **Palette** : fond blanc pur, vert `#58CC02`, bleu ciel pour les liens (≈ `#1CB0F6`, non mesuré), texte jamais noir (gris `#4B4B4B` / `#3C3C3C`). Les couleurs vives sont réservées aux illustrations.
- **Composants** : boutons « 3D » — rayon ≈ 12–16 px avec un **bord inférieur épais plus foncé** qui simule l'enfoncement ; bouton secondaire blanc à bord gris et texte bleu.
- **Illustrations** : personnages vectoriels à plat, formes rondes, sans contour ; mascotte omniprésente. L'illustration porte toute l'émotion, l'UI reste neutre.
- **A retenir** : texte gris foncé plutôt que noir, boutons à bord inférieur, titres très courts, un seul CTA répété. Le registre très enfantin est à doser pour un public post-bac / reconversion.

### 1.3 Boot.dev — https://www.boot.dev/
Captures : `bootdev-1.jpg`, `bootdev-lesson-1.jpg`, `bootdev-paths-2.jpg`

- **Parti pris** : univers RPG fantasy assumé (logo en bois et or, séparateurs en frise métallique, texture de pierre). C'est le site le plus **différenciant** du panel.
- **Typo** : titres en **Arcuata** (serif médiévale, 48 px / 800), texte en **DM Sans** (16–20 px), code en mono système.
- **Palette** : bleu nuit `#252936`, `#202330`, éditeur `#121620` ; texte `#D7DEE6` / `#E8ECF1` ; accent or `#C18500` (bordure du CTA sur fond brun `#2A1C0C`, avec halo lumineux).
- **Héros** : logo, promesse (« Learn to code, but for real. »), CTA « WRITE SOME CODE » avec micro-texte rassurant « (it takes 2 minutes) », compteur d'étudiants + logos d'employeurs.
- **Lecteur de leçon (public, vu)** : écran scindé 50/50. A gauche : titre, bannière, consigne numérotée (« Assignment »). A droite : éditeur + console. Barre supérieure : **points de progression** de la leçon dans le chapitre, deux menus déroulants (chapitre / leçon), flèche « suivant ». Sous l'éditeur : trois boutons **Submit** (or) / **Run** (gris) / **Solution** (œil). A gauche de la barre : icônes d'inventaire (potions, armures) = gamification.
- **Page parcours (vue)** : liste numérotée de cartes « Course » / « Guided Project », chaque carte détaille ses chapitres en colonnes, date de mise à jour, bouton « Enter Course ». Texte d'en-tête honnête : « 16 courses and 8 projects… about 12 months ».
- **Tuteur IA** : « Boots », ours magicien qui applique la méthode socratique (exemple de dialogue affiché).
- **A retenir** : structure du lecteur (consigne à gauche, code à droite, Run distinct de Submit, points de progression), carte de parcours détaillant les chapitres, mentor IA qui questionne. Le thème fantasy prouve qu'un habillage fort peut se poser sur une structure standard — argument pour notre système de thèmes par école.

### 1.4 Scrimba — https://scrimba.com/
Captures : `scrimba-1.jpg`, `scrimba-course-1.jpg`

- **Parti pris** : le site public **est** l'application. Barre latérale gauche fixe (Home, Topics, Courses, Career Paths, Explain), recherche centrale avec raccourci **⌘K**, onglets « Discover 75 / Started 0 / Completed 0 » dès la page d'accueil.
- **Typo** : `system-ui` uniquement (zéro police à charger) ; h1 48 px / 800 ; corps 14 px ; sous-titre 20 px / graisse 300.
- **Palette** : gris bleuté très clair (≈ `#F4F5F6`), texte ≈ `#1F2226`, CTA bleu vif, badges rectangulaires colorés (PRO, HOT, BETA).
- **Fiche cours (vue)** : titre centré, rangée de **puces de métadonnées** (durée, niveau, gratuit, nombre d'étudiants, langues, certificat), deux cartes « Who it's for » / « What you'll build », puis le sommaire en **timeline verticale** : pastille dépliable, titre de section, compteur `0/20` et durée en puces à droite. Encadré jaune « Get Instant Feedback on your code » (correction par IA).
- **A retenir** : coquille d'application visible sans compte, puces de métadonnées, timeline de sections avec compteur de progression, cartes « Pour qui / Ce que vous construirez ».

### 1.5 Master.dev (ex-Frontend Masters) — https://master.dev/
Capture : `frontendmasters-1.jpg`

- **Héros** : photo plein écran d'un formateur en action, citation d'expert en surimpression, CTA blanc « Get Started with GitHub », deux liens texte (cours / parcours).
- **Typo** : `system-ui`, h1 48 px / 700, corps 16–18 px.
- **Palette** : noir `#111111`, `#222222`, `#333333`, texte `#E6E6E6`, rouge `#C02D28`. Rayon 4 px.
- **A retenir** : la crédibilité passe par les **visages des enseignants** et leurs citations ; connexion par compte développeur (GitHub). Design sobre, peu inspirant visuellement mais très lisible.

### 1.6 Josh W. Comeau — https://www.joyofreact.com/ , https://css-for-js.dev/ , https://www.joshwcomeau.com/
Captures : `joshcomeau-1.jpg`, `joshcomeau-3.jpg`, `joshblog-1.jpg`, `josh-post-2.jpg`, `josh-post-4.jpg`

- **Pages de vente des cours** : fond presque noir (`#0D0F12` ; `#151118` pour CSS for JS), illustration 3D joyeuse, titre en dégradé violet-rose, corps très grand (24 px / 36 px) dans une colonne étroite. Les mots clés sont **entourés, soulignés, ondulés à la main** (SVG) et ponctués d'étincelles jaunes : l'emphase est dessinée, pas seulement mise en gras. CTA jaune vif en pilule. Programme présenté en « Module 1… 6 » puis « Projets » puis « Bonus ».
- **Typo** : **Wotfard** (géométrique chaleureuse) ; h1 65–72 px / 500–600 ; code en Cartograph CF / League Mono ; annotations manuscrites en Sriracha / Caveat.
- **Blog (modèle de lecteur de leçon texte)** : colonne de texte ≈ 720 px, 18 px / 27 px, noir `#0A0C10` ; **sommaire collant à droite** avec section active en couleur et sous-niveaux indentés ; intertitres en capitales espacées rose `#E60067` ; h2 violet-indigo ; blocs de code sur bleu pâle `#E8F1FC` ; **encadré d'aparté** avec bordure gauche + icône posée sur l'angle ; démos interactives sombres avec interrupteurs ; bouton « cœur » avec compteur ; bascules son et thème clair/sombre dans l'en-tête.
- **Palette blog** : ciel `#A0D4EE`, `#B1DFF6`, `#C5EAFC`, bleu nuit `#262D40`, accent orange `#FFB23E`.
- **A retenir** : c'est la meilleure référence pour **le rendu d'un bloc de cours** — encadrés typés, sommaire actif, code lisible, widgets interactifs intégrés au fil du texte, emphase dessinée.

### 1.7 Execute Program — https://www.executeprogram.com/
Captures : `executeprogram-1.jpg`, `ep-lesson-1.jpg`

- **Héros** : trois phrases de deux mots (« Learn it. Code it. Remember it. »), un CTA, une ligne de réassurance. Rien d'autre.
- **Typo** : titres, boutons **et texte des leçons** en **Inconsolata** (monospace) ; interface en **IBM Plex Sans**. h1 48 px / 700.
- **Palette** : lilas grisé `#EDEBF4`, `#F8F8FC`, texte `#3A364E`, titres `#1B192A`, indigo `#4747E6` / `#5540BF`, encadré crème `#FEFBF6` à texte brun `#704B00`, vert de réussite `#267E60`. Rayon 4 px.
- **Leçon (page publique vue)** : colonne unique, code en ligne dans de petites étiquettes blanches bordées, et un **repli statique** de la leçon pour les visiteurs non connectés avec un bouton « Start Interactive Lesson » (bon pour le référencement).
- **Pédagogie** : répétition espacée (« Remember it »).
- **A retenir** : sobriété extrême, identité entièrement portée par la typo mono ; leçon lisible sans compte ; révisions espacées comme fonctionnalité.

### 1.8 Codecademy — https://www.codecademy.com/
Captures : `codecademy-1.jpg`, `codecademy-course-1.jpg`, `codecademy-course-3.jpg`

- **Héros** : photo dans un cadre arrondi, titre posé dessus dans des **étiquettes noires** dont une en mono jaune avec curseur clignotant (« /skills| »), puis carte d'inscription à cheval sur la photo (« Sign up with Google » en premier).
- **Typo** : **Apercu** (h1 76 px / 400) + **Suisse** en mono pour les sur-titres et libellés (« Course », « Skill level », « Time to complete »).
- **Palette** : bleu marine `#10162F`, jaune `#FFD300`, violet électrique `#3A10E5`, beige `#FFF0E5`, jaune pâle `#FFFAE5`, noir. Rayon 4 px.
- **Signature graphique** : bordures noires 1 px, **ombres décalées hachurées** (pas de flou), trames de points en fond. Un style « imprimé technique » très reconnaissable.
- **Fiche cours (vue)** : carte titre + note + bouton « Start » + compteur d'inscrits ; encadré « This course includes » (assistance IA, projets, quiz, certificat) ; **bandeau de 4 faits** : niveau, durée, projets, prérequis ; sommaire en modules dépliables.
- **Lecteur (aperçu marketing)** : trois panneaux — consigne (« Learn »), éditeur, sortie — avec « Get Unstuck » et « Tools » en haut.
- **A retenir** : bandeau des 4 faits, encadré « Ce cours comprend », ombres hachurées comme alternative aux ombres floues, mono pour les libellés.

### 1.9 DataCamp — https://www.datacamp.com/
Captures : `datacamp-1.jpg`, `datacamp-course-1.jpg`

- **Héros** : fond marine avec grille en perspective, promesse à gauche, **formulaire de création de compte directement dans le héros** (« Continue with Google » en vert, puis e-mail). Bandeau de logos de technologies (Python, SQL, Power BI…).
- **Typo** : **Studio Feixen Sans**, h1 48 px / 800 / letter-spacing -1 px.
- **Palette** : marine `#05192D`, `#000820`, `#13253A`, vert néon `#03EF62`, violet `#7933FF`, fond clair `#F7F7FC`. Rayon 4 px.
- **Fiche cours (vue)** : fil d'Ariane, sur-titre « COURSE » en capitales vertes, ligne de métadonnées (niveau, note, avis, date de mise à jour), puces (langage, durée, attestation), puis **bascule flottante « AI Tutor / Classic Format »** : le même cours se suit en mode tuteur IA ou en mode classique.
- **A retenir** : inscription sociale dans le héros, date de mise à jour visible (confiance), deux modes de suivi d'un même contenu.

### 1.10 Educative — https://www.educative.io/
Captures : `educative-1.jpg`, `educative-course-2.jpg`

- **Héros** : carte sombre arrondie, titre avec moitié en dégradé lilas, et surtout **la recherche comme action principale** (champ + « Start learning »), puces de sujets populaires dessous. Décor en **pixel art** (trophée, tasse, horloge).
- **Typo** : Helvetica Neue / Arial, h1 48 px / 700.
- **Palette** : blanc, `#F8F8FF`, héros `#1A191F` / `#0E0D29`, indigo `#4747B3` / `#5553FF`, badge `#EEEEFF`.
- **Fiche cours (vue)** : barre collante (badge « COURSE », titre, « Course Content », « Start Learning ») ; « Learning Roadmap » avec compteur « 14 Lessons • 5 Quizzes », **recherche dans les leçons**, « Expand All », accordéons numérotés avec description d'une ligne et pastille ronde de complétion par leçon.
- **A retenir** : accordéon de programme avec pastilles de complétion et recherche interne ; barre collante avec CTA permanent.

### 1.11 Maven — https://maven.com/
Captures : `maven-1.jpg`, `maven-course-1.jpg`

- **Parti pris** : éditorial premium. Fond marine `#080C28`, fines lignes de grille visibles, titre en **serif très légère** (72 px / graisse 200 / letter-spacing -2.9 px) avec un mot qui change en vert (« Learn GTM »).
- **Typo** : serif de titrage + sans maison ; corps 16–18 px.
- **Palette** : marine `#080C28` / `#101531`, cartes blanches, vert `#057F51` pour « Enroll », gris `#ECEFF5`.
- **Catalogue** : grille de cartes blanches à séparateurs fins, pastille « Live », durée + date de début, avatars des formateurs, **numéro de classement** en filigrane.
- **Fiche cours (vue)** : colonne de contenu + **carte d'inscription collante** à droite (cohorte, dates, prix, bouton) ; « What you'll learn » en accordéons de résultats ; sous-navigation d'ancres (Overview, Instructors, Syllabus, Reviews, FAQs).
- **A retenir** : serif légère pour un ton haut de gamme, carte d'inscription collante, ancres de section, formateurs mis en avant.

### 1.12 Khan Academy — https://www.khanacademy.org/ (non observé en direct)
Capture : `wb-1.jpg` (design system Wonder Blocks)

- **Source** : design system public Wonder Blocks (https://khan.github.io/wonder-blocks/) et blog Khan Academy.
- **Palette (jetons Wonder Blocks)** : bleu `#1865F2`, violet `#9059FF`, vert `#00A60E`, or `#FFB100`, rouge `#D92916`, sarcelle `#14BF96`, bleu foncé `#0B2149`, aubergine `#5F1E5C`, presque-noir `#21242C`, presque-blanc `#F7F8FA`.
- **Système** : jetons sémantiques (Semantic Color, Sizing, Border, Box Shadow, Typography) et **thèmes** commutables dans le Storybook — exactement la mécanique dont nous avons besoin pour le branding par école.
- **Produit (d'après le blog, refonte 2026)** : tableau de bord apprenant centré sur « quoi faire ensuite » (**Learner Queue**), **missions** quotidiennes / hebdomadaires, **gemmes** et **séries hebdomadaires** (plutôt que quotidiennes), défis de classe, tuteur IA Khanmigo intégré, progression vers la maîtrise. Côté enseignant : tableau de bord par tâches fréquentes, rapports (temps, progression, maîtrise, devoirs).
- **A retenir** : séries hebdomadaires (moins punitives), file « à faire ensuite », jetons sémantiques + thèmes.

### 1.13 OpenClassrooms — https://openclassrooms.edu/fr/
Captures : `openclassrooms-1.jpg`, `oc-path-1.jpg`

- **Référence française directe** (ton, vocabulaire, attentes du public).
- **Hiérarchie** : héros crème, titre + une phrase, puis **deux cartes de segmentation** « Étudiants » / « Employeurs » avec liseré dégradé en haut.
- **Typo** : **Inter**, h1 40 px / 700 / 50 px, corps 16 px / 26 px.
- **Palette** : crème `#FFFAEE`, violet `#7451EB`, texte aubergine `#271A38` (jamais noir), pastels d'appui : jaune `#FDFBE0`, lavande `#EBEEFB`, pervenche `#9DA9F3`, bleu `#E6F4FA`, pêche `#FDEFE1`. Rayon 4 px.
- **Page parcours (vue)** : fil d'Ariane, titre métier, encadré gris à deux colonnes « Durée de la formation » / « Durée en alternance », CTA « Démarrer mon inscription » + lien **« Télécharger le programme »**, puis grille d'arguments à pictogrammes (100 % en ligne, projets, accompagnement, diplôme de niveau 6).
- **Illustration** : ruban multicolore + photo détourée ; objet 3D tenu dans une main sur disque de couleur.
- **A retenir** : vocabulaire à reprendre tel quel (parcours, alternance, niveau 6, « Télécharger le programme »), fond crème + violet, texte aubergine.

### 1.14 Coursera — https://www.coursera.org/
Captures : `coursera-1.jpg`, `coursera-course-1.jpg`

- **Hiérarchie** : barre de segmentation tout en haut (personnes / affaires / universités / gouvernements), recherche centrale, carrousel de bannières, puis trois colonnes de listes compactes (logo du partenaire, titre, type, note).
- **Typo** : **Source Sans Pro**, h1 48 px / 600.
- **Palette** : bleu `#0056D2`, bleu nuit `#002457`, fonds `#F2F5FA`, `#E3EEFF`, `#F0F6FF`, texte `#0D0F12`. Rayon 8 px.
- **Fiche cours (vue)** : logo de l'université en tête, « Ce cours fait partie de la Spécialisation… », langue + doublage IA, formateur, gros CTA avec date de début, compteur d'inscrits, puis ligne de faits (modules, note, niveau). **Panneau latéral d'assistant IA** ouvert par défaut : « Est-ce que cela me convient ? » avec questions suggérées en puces.
- **A retenir** : co-branding partenaire en tête de fiche (modèle pour « cours proposé par telle école »), assistant d'orientation avec questions suggérées. Visuellement dense et peu inspirant.

### 1.15 MasterClass — https://www.masterclass.com/ (non observé en direct)

- **Source secondaire uniquement** (Creative Boom, identité par le studio Gretel).
- **Principes rapportés** : esthétique de cinéma, fonds sombres, portraits des instructeurs en grille, mélange de serifs en plusieurs graisses, motif du **tiret bas** du logo décliné dans l'interface, et surtout **une identité visuelle par instructeur** (logo, police, gamme colorée) à l'intérieur d'un système modulaire commun.
- **A retenir** : le principe « un système, une identité par cours » est exactement notre besoin de branding par école. A vérifier à l'œil par un humain avant de s'en inspirer plus loin.

### 1.16 Domestika — https://www.domestika.org/fr
Capture : `domestika-1.jpg`

- **Hiérarchie** : bandeau promotionnel rouge avec compte à rebours, nav noire avec recherche, carrousel de héros en dégradé bleu, puis **puces de catégories avec vignette ronde** (Illustration, Craft, Écriture…).
- **Typo** : polices système, titres 22–32 px / 500.
- **Palette** : noir `#171717`, rouge-orangé `#E02900`, gris `#F2F2F2` / `#FAFAFA`. Boutons d'inscription en pilule.
- **A retenir** : puces de catégories illustrées, fiche héros avec note + effectif + nombre de professeurs. Les prix barrés à -99 % et le compte à rebours sont à éviter (ton peu crédible pour une école).

### 1.17 Exercism — https://exercism.org/
Captures : `exercism-1.jpg`, `exercism-concepts-1.jpg`, `exercism-concepts-2.jpg`, `exercism-track-2.jpg`

- **Site entièrement traduit en français**, avec tutoiement (« Deviens vraiment bon en programmation. »).
- **Typo** : **Poppins** (h1 48 px / 700, corps 14–18 px) + Source Code Pro.
- **Palette** : fond `#FBFCFE`, bleu-violet très foncé `#130B43` pour les titres, texte `#3F3A5A`, violet `#604FCD`, lilas `#F2F0FC`, bleu pâle `#E1EBFF`. Un mot du titre est **surligné au feutre jaune**. Boutons à ombre courte colorée.
- **Illustrations** : personnages au trait épais, icônes de langages dans des **hexagones**, pictogrammes dans des hexagones au trait.
- **Carte de concepts (vue)** : arbre de cartes blanches reliées par des **courbes en pointillés** ; chaque carte a un monogramme, un titre et une rangée de pastilles (une par exercice). C'est la visualisation de prérequis la plus claire du panel.
- **Page langage (vue)** : en-tête avec onglets à icône (A propos / Apprentissage / Entraînement), effectifs (apprenants, contributeurs, mentors).
- **Dashboard (aperçu marketing)** : statut d'exercice, itérations, bandeau « Tu es accompagné par un mentor », solutions de la communauté.
- **A retenir** : carte de concepts en arbre, surlignage feutre, hexagones, mentorat humain visible, ton français tutoyé.

### 1.18 Linear — https://linear.app/
Captures : `linear-1.jpg`, `linear-3.jpg`

- **Typo** : **Inter Variable** avec graisses intermédiaires (510 pour les boutons, 590 pour les titres) ; h1 44 px / 590 / interlignage 1.0 ; mono Berkeley Mono.
- **Palette** : `#08090A`, `#0F1011`, `#101112`, texte `#F7F8F8`, accent indigo `#5E6AD2`, bordures `rgba(255,255,255,.08)`.
- **Rigueur** : héros aligné à gauche, l'interface réelle en dessous (barre latérale, fil d'Ariane, onglets en puces, statuts à pictogrammes). Grille de 3 cellules séparées par des filets de 1 px ; légendes « **Mot-clé.** suite en gris » (gras blanc + gris sur la même ligne).
- **A retenir pour l'espace admin / enseignant** : densité maîtrisée, filets 1 px plutôt qu'ombres, puces d'onglets, statuts par pictogramme, graisses 510/590.

### 1.19 Vercel — https://vercel.com/ (+ Geist : https://vercel.com/geist/introduction)
Capture : `vercel-1.jpg`

- **Typo** : **Geist Sans / Geist Mono** (libres, licence OFL) ; h1 64 px / 400 / letter-spacing **-3.84 px** (-6 %) ; boutons 14 px / 500.
- **Palette** : `#FAFAFA`, blanc, `#171717`, gris `#666666` ; pas de couleur de marque — noir et blanc, la couleur est réservée aux états.
- **Composants** : boutons hauteur ≈ 32–40 px, rayon 6 px en nav et pilule dans le héros ; pastille « New » bleu pâle + lien.
- **A retenir** : titres légers très resserrés, monochrome + couleur sémantique seulement, Geist comme option de police gratuite.

### 1.20 Stripe — https://stripe.com/fr
Capture : `stripe-1.jpg`

- **Typo** : **Söhne** en graisse **300** partout (h1 40 px / 300 / -0.8 px ; h2 32 px / 300) : élégance par la légèreté, pas par la taille.
- **Palette** : blanc, `#F8FAFD`, `#E5EDF5`, marine `#061B31`, ardoise `#64748D`, « blurple » `#533AFD`, vert `#00D66F`, pêche `#FFE5DA`. Dégradés maillés orange-violet uniquement dans les cartes de chiffres.
- **Composants** : boutons rayon 4 px (plein blurple / contour), listes à coches rondes pêche, cartes de statistique avec grand chiffre (« 3,8 % ») sur dégradé.
- **Localisation** : la page française est soignée (espace avant « % », guillemets, etc.).
- **A retenir** : cartes « grand chiffre » pour les statistiques d'un tableau de bord, soin typographique du français, couleur réservée à des zones précises.

### 1.21 Notion — https://www.notion.com/
Capture : `notion-1.jpg`

- **Typo** : titrage en **Die Grotesk** 80 px / 500 ; texte NotionInter 16–18 px ; citation en serif dans le pied de page.
- **Palette** : blanc, gris chaud `#F6F5F4` / `#F5F4F2`, texte `rgba(0,0,0,.95)`, boutons pilule noir / gris chaud. Aucune couleur de marque.
- **A retenir** : gris **chauds** plutôt que froids, un titre énorme + deux boutons, logo centré dans la nav. Bon modèle pour l'éditeur de cours par blocs (principe Notion : `/` pour insérer un bloc).

### 1.22 Arc — https://arc.net/ (page d'adieu)
Capture : `arc-1.jpg`

- **Typo** : serif **Exposure** 76 px / 600 / letter-spacing -4.3 px pour les titres ; ABC Oracle pour le texte (28 px / graisse 350) ; ABC Favorit Mono.
- **Palette** : noir `#0B0B0B` / blanc ; signatures manuscrites en filigrane ; **bord festonné** entre la section noire et la blanche ; frise chronologique verticale à points.
- **A retenir** : séparateurs de section non rectilignes (feston, vague), serif très resserrée, frise chronologique — utile pour une page « parcours ».

### 1.23 Raycast — https://www.raycast.com/
Captures : `raycast-1.jpg`, `raycast-3.jpg`

- **Typo** : **Inter**, h1 64 px / 600 / -1.28 px ; corps 18 px avec letter-spacing +0.2 px.
- **Palette** : `#07080A`, surfaces `rgba(255,255,255,.02–.05)`, boutons clairs `#E6E6E6` rayon 8 px avec **double anneau + halo** (`0 0 0 2px rgba(0,0,0,.5), 0 0 14px rgba(255,255,255,.19)`), accent rouge en traînées diagonales.
- **Composants** : nav en panneau de verre arrondi, dock d'icônes avec info-bulle, touches de clavier dessinées (⌘ K), palette de commandes.
- **A retenir** : palette de commandes ⌘K, représentation des raccourcis clavier, surfaces translucides à très faible opacité pour un thème sombre.

---

## 2. Tableau comparatif rapide

| Site | Fond | Accent(s) | Titres | Texte | Rayon bouton | Registre |
|---|---|---|---|---|---|---|
| Brilliant | `#FFFFFF` / `#F5F3F1` | `#29CC57` | CoFo Robert (serif carrée) 54/500 | CoFo Brilliant 18 | pilule | chaleureux, scolaire moderne |
| Duolingo | `#FFFFFF` | `#58CC02` | feather 48/700 | duolingo-sans 17 | ≈ 12–16 + bord bas | ludique |
| Boot.dev | `#252936` | `#C18500` | Arcuata 48/800 | DM Sans 16–20 | 2 / pilule | jeu de rôle |
| Scrimba | ≈ `#F4F5F6` | bleu vif | system-ui 48/800 | system-ui 14 | ≈ 4 | application |
| Master.dev | `#111111` | `#C02D28` | system-ui 48/700 | system-ui 16–18 | 4 | sobre, expert |
| Josh Comeau | `#0D0F12` / blanc | jaune, `#E60067`, violet | Wotfard 65/600 | Wotfard 18–24 | 4 / pilule | artisanal, joyeux |
| Execute Program | `#EDEBF4` | `#4747E6` | Inconsolata 48/700 | IBM Plex Sans 16 | 4 | minimal, terminal |
| Codecademy | `#10162F` / `#FFF0E5` | `#FFD300`, `#3A10E5` | Apercu 76/400 | Apercu 16 | 4 | imprimé technique |
| DataCamp | `#05192D` | `#03EF62`, `#7933FF` | Studio Feixen 48/800 | idem 16 | 4 | tech, néon |
| Educative | blanc / `#1A191F` | `#5553FF` | Helvetica Neue 48/700 | idem 14–16 | 4–12 | utilitaire + pixel art |
| Maven | `#080C28` | `#057F51` | serif légère 72/200 | sans 16–18 | 8 | éditorial premium |
| Khan (jetons) | `#F7F8FA` | `#1865F2`, `#9059FF`, `#FFB100` | non vérifié | non vérifié | non vérifié | institutionnel bienveillant |
| OpenClassrooms | `#FFFAEE` | `#7451EB` | Inter 40/700 | Inter 16 | 4 | école française |
| Coursera | blanc / `#F2F5FA` | `#0056D2` | Source Sans 48/600 | idem 16 | 8 | catalogue universitaire |
| Domestika | blanc / `#171717` | `#E02900` | système 22–32/500 | système 16 | pilule | créatif, promo |
| Exercism | `#FBFCFE` | `#604FCD`, feutre jaune | Poppins 48/700 | Poppins 14–18 | 5–8 | communautaire |
| Linear | `#08090A` | `#5E6AD2` | Inter 44/590 | Inter 14–16 | pilule | outil pro |
| Vercel | `#FAFAFA` | aucun (noir) | Geist 64/400 | Geist 14–16 | 6 / pilule | monochrome |
| Stripe | blanc / `#F8FAFD` | `#533AFD` | Söhne 40/300 | Söhne 16 | 4 | finance élégante |
| Notion | blanc / `#F6F5F4` | aucun (noir) | Die Grotesk 80/500 | Inter 16–18 | pilule | calme |
| Arc | `#0B0B0B` / blanc | — | Exposure 76/600 | ABC Oracle 28 | pilule | éditorial, émotion |
| Raycast | `#07080A` | rouge | Inter 64/600 | Inter 18 | 8 | sombre, précis |

---

## 3. Constantes observées (ce que font presque tous les bons)

1. **Une promesse, un CTA, la preuve dessous.** Héros = 1 titre (≤ 10 mots) + 1 phrase + 1 ou 2 boutons, puis logos / compteur d'apprenants. Les meilleurs montrent **le produit lui-même** dans le héros (Brilliant, Linear, Scrimba) plutôt qu'une photo de banque d'images.
2. **Un seul accent saturé** sur une base neutre. Brilliant (vert), OpenClassrooms (violet), Stripe (blurple), DataCamp (vert néon). Les palettes multicolores sont réservées aux illustrations et aux états (réussi / en cours / à faire).
3. **Neutres teintés, texte jamais noir pur** : aubergine `#271A38` (OpenClassrooms), bleu-violet `#130B43` (Exercism), marine `#10162F` (Codecademy), gris `#4B4B4B` (Duolingo). Fonds clairs **chauds** (`#F5F3F1`, `#FFFAEE`, `#F6F5F4`) pour les produits grand public ; froids pour les outils.
4. **Une paire typographique contrastée** : titre de caractère (serif, mono ou display) + sans neutre pour le texte. Les sites 100 % sans neutre (Coursera, Educative, Master.dev) sont les moins mémorables.
5. **Titres resserrés** : letter-spacing négatif (-1 % à -6 %) et interlignage 1.0–1.15 au-dessus de 40 px ; corps 16–18 px avec interlignage 1.5–1.6 ; leçons à 18 px.
6. **Rayons** : deux écoles — pilule (Brilliant, Notion, Linear) pour le grand public, 4 px (Stripe, Codecademy, DataCamp, OpenClassrooms) pour le sérieux. Aucun bon site ne mélange plus de deux rayons.
7. **Mono pour les métadonnées** : libellés « Course », « Skill level », durées, compteurs en monospace (Codecademy, Execute Program, Vercel). Cela signale « informatique » sans illustration.
8. **Fiche cours standardisée** : titre → 1 phrase → ligne de faits (niveau, durée, projets, prérequis, mise à jour) → CTA → « Ce que vous apprendrez » → programme en accordéon avec compteurs → formateur → FAQ. Carte d'inscription collante à droite sur grand écran (Maven, Educative).
9. **Lecteur de code en panneaux** : consigne à gauche, éditeur à droite, sortie en bas ou en 3e colonne ; « Exécuter » séparé de « Valider » ; progression en points ou en barre fine en haut ; navigation chapitre / leçon par menus (Boot.dev, Codecademy).
10. **Lecteur de texte en colonne unique** : ≈ 65–75 caractères par ligne, sommaire collant avec section active, encadrés typés, code sur fond pâle, widgets interactifs au fil du texte (Josh Comeau, Execute Program).
11. **Tuteur IA partout en 2026**, avec la même promesse : il **guide sans donner la réponse** (Koji chez Brilliant, Boots chez Boot.dev, Khanmigo, « AI Tutor » DataCamp, assistant Coursera, feedback IA Scrimba). Il a un nom et un visage ; il propose des questions suggérées.
12. **Inscription sociale d'abord** : « Continuer avec Google » est le premier bouton, parfois dans le héros (DataCamp, Codecademy) ; GitHub pour les publics développeurs (Master.dev).
13. **Gamification mesurée** : séries **hebdomadaires** (Khan), points de progression, compteurs `0/20`, badges. Le registre RPG (Boot.dev) ou enfantin (Duolingo) fonctionne mais segmente le public.
14. **Recherche + ⌘K** comme navigation principale dans les catalogues (Scrimba, Educative, Raycast).

## 4. Ce qu'il faut éviter (vu sur le panel)

- Bandeaux promotionnels avec compte à rebours et prix barrés (Domestika -99 %, Codecademy, DataCamp, Educative) : ils occupent 70–80 px en haut de page et décrédibilisent une offre d'école.
- Carrousels de héros (Coursera, Domestika) : la promesse se dilue.
- Fenêtres surgissantes empilées (cookies + offre + assistant) : sur Coursera, le panneau IA couvre un tiers de la fiche cours à l'arrivée.
- Sans-serif système sans aucun élément de caractère : lisible mais anonyme.
- Thèmes très narratifs imposés à tous (fantasy, mascotte enfantine) pour un public mixte lycéens / adultes en reconversion.

---

## 5. Recommandations pour notre plateforme

### 5.1 Direction principale proposée : « Atelier clair »
Croisement Brilliant + OpenClassrooms + Josh Comeau, avec la rigueur Linear/Vercel dans les espaces enseignant et admin.

- **Fonds** : blanc cassé chaud (famille `#FAF8F5` / `#F5F3F1`), cartes blanches, filets 1 px ; mode sombre dérivé (famille `#0D0F12` / `#15171C`).
- **Texte** : encre teintée (famille aubergine / bleu nuit, type `#1F1B2E`), secondaire à ≈ 60 %.
- **Accent** : **un** accent de marque défini par jeton (`--brand`), par défaut un violet-indigo (famille `#5B4BDB`–`#7451EB`, cohérent avec les attentes françaises installées par OpenClassrooms et avec Exercism). Couleurs d'état séparées : réussite vert, attention ambre, erreur rouge, info bleu.
- **Typo (gratuite, accents français complets)** :
  - Titres : une display de caractère — options à maquetter : **Bricolage Grotesque**, **Fraunces** (serif douce, proche de l'esprit Brilliant) ou **Instrument Serif**.
  - Texte et interface : **Inter** ou **Geist Sans**.
  - Code et métadonnées : **JetBrains Mono** ou **Geist Mono**.
  - Echelle : h1 48–56 px / 600 / -2 % ; h2 32 px ; corps 16 px / 1.6 ; leçon 18 px / 1.65 ; libellés mono 12–13 px en capitales espacées.
- **Formes** : rayon 10–12 px pour les cartes, boutons à rayon 10 px avec **bord inférieur foncé de 2–3 px** pour les actions d'apprentissage (Valider, Continuer) — signal ludique discret ; boutons plats pour l'administration.
- **Illustration** : pictogrammes de cours géométriques dans une forme récurrente (hexagone ou carré arrondi), teintés par l'accent de l'école ; emphase « dessinée » (surlignage feutre, soulignement ondulé) pour 1 mot par titre.
- **Français** : tutoiement à trancher (Exercism tutoie, OpenClassrooms vouvoie) — suggestion : vouvoiement par défaut pour un public incluant des adultes en reconversion ; espaces insécables avant `: ; ! ? %`, guillemets « ».

### 5.2 Branding modulable par école (besoin explicite)
Modèles observés : jetons sémantiques + thèmes (Khan / Wonder Blocks), identité par instructeur dans un système commun (MasterClass), co-branding en tête de fiche (Coursera), habillage total sur structure standard (Boot.dev).

- Tous les composants ne consomment que des **jetons sémantiques** en variables CSS : `--brand`, `--brand-contrast`, `--brand-soft`, `--surface`, `--surface-raised`, `--ink`, `--ink-muted`, `--radius`, `--font-display`, `--font-body`, `--font-mono`.
- Un **thème d'école** = un petit objet (accent, police de titre, rayon, logo, motif de fond) appliqué via `data-theme` sur le conteneur du parcours. Le contenu du cours ne change pas.
- Dériver automatiquement les teintes (`color-mix` / OKLCH) et **vérifier le contraste** (≥ 4.5:1) à l'enregistrement du thème.
- Co-branding : logo de l'école + mention « Parcours proposé par … » en tête de fiche, comme Coursera avec ses universités.
- Prévoir un aperçu en direct du thème dans l'espace admin.

### 5.3 Composants à reprendre, par écran

**Page d'accueil**
- Héros : titre court + phrase + deux CTA de segmentation (« Je suis étudiant » / « Je suis enseignant »), aperçu réel d'une leçon interactive à côté (Brilliant).
- Bandeau de technologies enseignées en logos monochromes (DataCamp).
- Section « Choisir un parcours » en cartes détaillées (Boot.dev), puis tuteur IA, puis témoignages.

**Catalogue**
- Recherche proéminente + ⌘K (Scrimba, Educative) ; onglets « Découvrir / En cours / Terminés » (Scrimba) ; puces de catégories illustrées (Domestika) ; filtres niveau / durée / école.
- Carte de cours : pictogramme, titre, 1 ligne, puces mono (niveau, durée, nombre de leçons), barre de progression si commencé.

**Fiche parcours / cursus**
- En-tête à la OpenClassrooms : titre métier, encadré durée / rythme, CTA + « Télécharger le programme ».
- Liste numérotée de cours avec leurs chapitres visibles (Boot.dev) ou **carte de concepts en arbre** avec liaisons en pointillés (Exercism).
- Frise chronologique verticale (Arc) pour les jalons et projets.

**Fiche cours**
- Bandeau de 4 faits (niveau, durée, projets, prérequis) + encadré « Ce cours comprend » (Codecademy).
- Programme en accordéon avec compteur « 14 leçons • 5 quiz », recherche dans les leçons, pastille de complétion (Educative).
- Carte d'action collante à droite (Maven), ancres de section, FAQ en accordéon, date de mise à jour (DataCamp).

**Lecteur de leçon**
- Mode texte : colonne ≈ 720 px, 18 px, sommaire collant actif, encadrés typés (info / attention / à retenir / pour aller plus loin) avec icône sur l'angle, code sur fond pâle, bloc « Essayez » interactif (Josh Comeau).
- Mode code : écran scindé consigne / éditeur / sortie, **Exécuter** distinct de **Valider**, bouton Solution, points de progression, menus chapitre / leçon, flèches précédent / suivant (Boot.dev, Codecademy).
- Quiz en ligne dans le flux, retour immédiat, bouton « Continuer » à bord inférieur (Duolingo).
- Onglet latéral repliable : **FAQ du cours / Poser une question (publique ou privée) / Tuteur IA** avec questions suggérées (Coursera) ; le tuteur questionne plutôt qu'il ne répond (Boot.dev, Brilliant).
- Leçon lisible sans compte en version statique (Execute Program) pour le référencement.

**Tableau de bord étudiant**
- Bloc principal « Reprendre » + file « A faire ensuite » (Khan), série hebdomadaire, carte d'activité de la semaine en histogramme (Brilliant), cartes « grand chiffre » (Stripe), révisions espacées à faire aujourd'hui (Execute Program).

**Espaces enseignant et admin**
- Registre Linear / Vercel : barre latérale, fil d'Ariane, onglets en puces, filets 1 px, graisses 500–600, statuts par pictogramme (brouillon / publié / archivé), palette de commandes ⌘K (Raycast).
- Editeur de cours par blocs avec insertion `/` (Notion) ; panneau « Générer un quiz avec l'IA » qui propose, laisse éditer chaque question et régénérer.
- Tableau de bord par tâches fréquentes + rapports temps / progression / maîtrise / devoirs (Khan).

### 5.4 Styles alternatifs à maquetter (pour comparaison)

| Piste | Références | Fond / accent | Typo | Pour qui |
|---|---|---|---|---|
| **A. Atelier clair** (recommandée) | Brilliant, OpenClassrooms, Josh Comeau | crème + violet-indigo | display de caractère + Inter | public mixte, écoles |
| **B. Imprimé technique** | Codecademy, Execute Program, Vercel | marine / beige + jaune | mono en titres, filets noirs, ombres hachurées | identité « dev » forte |
| **C. Studio nuit** | Linear, Raycast, DataCamp, Joy of React | presque noir + néon (vert ou violet) | Inter / Geist resserrée, halos | reconversion tech, bootcamp |
| **D. Ludique** | Duolingo, Exercism, Boot.dev | blanc + vert vif, pastels | arrondie grasse (Nunito, Poppins), boutons 3D, mascotte | lycéens, débutants |
| **E. Editorial premium** | Maven, Stripe, Arc | marine ou blanc + vert sapin | serif légère en grand, graisse 300 | formation continue, écoles privées |

Les cinq pistes peuvent être de simples **thèmes** du même système de jetons : c'est à la fois la série de maquettes demandée et la démonstration du branding par école.

---

## 6. Sources

Pages observées en direct le 10/12/2026 :
- https://brilliant.org/ — https://brilliant.org/courses/
- https://www.duolingo.com/
- https://www.boot.dev/ — https://www.boot.dev/paths/backend — https://www.boot.dev/courses/learn-code-python — https://www.boot.dev/lessons/78b4646f-85aa-42c7-ba46-faec2f0902a9
- https://scrimba.com/ — https://scrimba.com/learn-javascript-c0v — https://scrimba.com/fullstack-path-c0fullstack
- https://master.dev/ (ex-frontendmasters.com) — https://master.dev/learn/
- https://www.joyofreact.com/ — https://css-for-js.dev/ — https://www.joshwcomeau.com/ — https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/
- https://www.executeprogram.com/ — https://www.executeprogram.com/courses/typescript-basics/lessons/basic-types
- https://www.codecademy.com/ — https://www.codecademy.com/learn/learn-python-3
- https://www.datacamp.com/ — https://www.datacamp.com/courses/intro-to-python-for-data-science — https://www.datacamp.com/tracks/data-scientist-with-python
- https://www.educative.io/ — https://www.educative.io/courses/learn-python-3-from-scratch
- https://maven.com/ — https://maven.com/parlance-labs/evals
- https://openclassrooms.edu/fr/ — https://openclassrooms.com/fr/paths/518-developpeur-dapplication-python (redirigé vers « Développeur full-stack back-end avancé »)
- https://www.coursera.org/ — https://www.coursera.org/learn/python
- https://www.domestika.org/fr
- https://exercism.org/ — https://exercism.org/tracks/python — https://exercism.org/tracks/python/concepts
- https://linear.app/ — https://linear.app/method
- https://vercel.com/ — https://vercel.com/geist/introduction
- https://stripe.com/fr — https://docs.stripe.com/
- https://www.notion.com/
- https://arc.net/
- https://www.raycast.com/
- https://khan.github.io/wonder-blocks/ (design system de Khan Academy) — https://github.com/Khan/wonder-blocks (jetons de couleur)

Sources secondaires (sites non observables en direct) :
- Khan Academy, refonte 2026 : https://blog.khanacademy.org/?p=21322 — https://blog.khanacademy.org/?p=18861
- MasterClass, identité Gretel : https://www.creativeboom.com/news/masterclass-gretel/
