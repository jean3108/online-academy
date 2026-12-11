# Veille tendances UI/UX 2026 — plateforme de formation en ligne en informatique

Relevés et recherches du 10 décembre 2026. Document de travail pour le choix de la direction artistique (DA), des maquettes alternatives et du système de thèmes « marque blanche » par école.

Fichiers associés (même dossier, `assets/`) :

- `assets/releves-css-sites.json` — styles calculés relevés sur 79 pages (fontes, tailles, couleurs, rayons, ombres).
- `assets/theming-stress-test.html` + `.png` — test du moteur de thème : 20 couleurs de marque réelles x clair/sombre, contrastes mesurés.
- `assets/specimens-typo.html` + `.png` — 16 associations de fontes Google Fonts rendues avec un texte français et un bloc de code.

---

## 0. L'essentiel en dix points

1. **La pression dominante de 2026 : le « propre et compétent » est devenu générique.** Les sites qui se distinguent le font par un parti pris d'auteur (une fonte de titre à caractère, une texture, une illustration maison), pas par davantage de dégradés. Un seul geste signature, le reste calme.
2. **Dans les plateformes d'apprentissage du code, la personnalité passe par la typographie de titre, pas par la couleur.** Sur les sites relevés, le corps de texte est presque toujours une sans-serif neutre (Inter dans 21 pages sur 79) ; l'identité vient d'un serif de titre (Grafikart, Teachable, Zed, Database School, Studi, boot.dev), d'un mono utilisé comme voix (Execute Program, Wes Bos) ou d'une fonte pixel en accent (Codédex, Laracasts, Vercel, Holberton).
3. **Chrome discret, contenu fort.** 105 boutons sur 117 relevés n'ont aucune ombre ; les cartes sont tenues par un filet de 1 px. Les ombres douces et les pastels « soft UI » reculent.
4. **Le sombre n'est pas le défaut.** 19 pages sur 79 sont sombres par défaut, surtout les outils pour développeurs confirmés. Les plateformes qui visent des débutants et des écoles sont claires. Il faut les deux thèmes à égalité, sans flash au chargement.
5. **OKLCH est devenu la norme de production pour les couleurs.** 23 pages sur 79 exposent des couleurs `oklch/lch/lab` dans leurs styles calculés (Scrimba, The Odin Project, Laracasts, Supabase, Tailwind, Zed, Notion…). Linear génère tous ses thèmes à partir de trois entrées (base, accent, contraste).
6. **Marque blanche : une seule couleur de marque suffit, à condition de ne jamais l'utiliser brute comme couleur de texte.** Sur 34 couleurs primaires réelles d'écoles et de plateformes, 13 sont trop claires pour porter du texte blanc (jaunes Studi/CESI, lime IPSSI, cyan ESGI, rose Ynov…). Recette CSS native testée en section 10 : 0 échec AA sur 40 cas.
7. **`contrast-color()` est utilisable** (Baseline « nouvellement disponible » depuis avril 2026 : Chrome 147, Firefox 146, Safari 26 d'après web.dev et Smashing Magazine). Il choisit noir ou blanc pur ; avec une encre « presque noire » (#111) il existe une zone morte où ni l'encre ni le blanc n'atteignent 4,5:1 (cas réel : le rouge d'O'clock #d93f41).
8. **Piège vérifié sur les fontes de code servies par Google Fonts** : les sous-ensembles latins ne contiennent ni `→ ← ⇒ ≠ ≤ ≥ ∞ ∈ ∀`, ni (pour JetBrains Mono) les caractères de dessin de boîtes `─ │ ┌ └ ├`. Fontsource reprend les mêmes sous-ensembles. Pour un site de cours d'informatique, il faut auto-héberger le fichier complet de la fonte mono.
9. **Deuxième piège : les ligatures de code.** JetBrains Mono et Fira Code transforment `->` et `!=` en glyphes uniques par défaut. Pour des débutants, c'est trompeur : désactiver les ligatures dans les blocs de code.
10. **Accessibilité : viser WCAG 2.2 AA dès maintenant.** Le RGAA 4.1.2 (basé sur WCAG 2.1) reste la référence française en vigueur ; le RGAA 5 (aligné WCAG 2.2) est annoncé par la DINUM pour fin 2026 et la norme EN 301 549 v4.1.1, publiée le 2 septembre 2026, passe à WCAG 2.2. Les critères nouveaux qui touchent directement un LMS : cibles de 24 px, alternatives au glisser-déposer, authentification sans test cognitif, focus non masqué.

**Recommandation de DA** (détail en section 13) : une base « éditorial technique » claire — papier chaud, serif de titre variable, grotesque pour l'interface, mono pour les métadonnées et le code — avec une ombre dure réservée au bouton principal et aux cartes de cours, des tableaux de bord en bento, et un thème sombre « IDE » pour le lecteur de leçon. C'est la direction dont l'identité dépend le moins de la couleur primaire, donc celle qui supporte le mieux le changement de marque. Maquettes alternatives à produire : néo-brutalisme doux, terminal sombre, pastel ludique.

---

## 1. Méthode et limites

**Ce qui a été fait**

- Lecture de synthèses de tendances 2026 : Webflow, Bubble, NN/g (néo-brutalisme), daisyUI Trends, SaaSFrame, un article dev.to sur les tableaux de bord, Smashing Magazine (`contrast-color()`), le billet de Linear sur sa refonte.
- Relevé automatisé (Playwright, Chromium 158, 1280x800, locale fr-FR) de 91 pages : plateformes d'apprentissage du code, sites de cours indépendants, outils SaaS de référence, écoles et bootcamps français (dont plusieurs de la région de Montpellier). 79 pages exploitables. Pour chacune : fontes chargées, styles calculés des titres, du texte, du code, des boutons et des cartes, couleurs dominantes, capture d'écran examinée visuellement.
- Vérification de chaque fonte citée dans le catalogue Google Fonts (métadonnées officielles : axes variables, graisses, date d'ajout).
- Rendu réel de 16 associations de fontes avec un texte français, et test de couverture des glyphes (accents, `œ`, guillemets, symboles d'informatique) pour 44 familles.
- Calcul des contrastes WCAG 2.x de toutes les palettes proposées (script) et mesure dans le navigateur des contrastes produits par la recette de thème.

**Limites à connaître**

- L'échantillon de sites est choisi, pas aléatoire : les pourcentages décrivent ces 79 pages, pas « le web ».
- Awwwards a répondu 502 (liste « culture & education » non relevée) ; Lapa Ninja, DataCamp, Khan Academy, 42, Diginamic, Math Academy et le site du DSFR ont bloqué le navigateur automatisé. Dribbble, Behance, Mobbin, Land-book, Godly, One Page Love, Dark Mode Design et Bento Grids ont été consultés (pages de liste publiques uniquement, sans compte).
- Les relevés portent sur les pages d'accueil et quelques pages de catalogue/leçon publiques, pas sur les espaces connectés.
- Les statuts « Baseline » des fonctions CSS autres que `contrast-color()` viennent de mes connaissances, pas d'une vérification du jour ; ils sont marqués « à vérifier » quand c'est le cas. Seul Chromium 158 a été testé.
- Points juridiques (RGAA, loi européenne sur l'accessibilité, RGPD et fontes) : résumé d'orientation, pas un avis juridique.

---

## 2. Ce que disent les relevés (79 pages)

| Mesure | Résultat | Lecture |
|---|---|---|
| Fonte la plus chargée | Inter : 21 pages. Puis JetBrains Mono 8, Poppins 7, Montserrat 7, DM Sans 6, Geist Mono 5, Source Code Pro 5, Open Sans 5, IBM Plex Sans 4, Lexend 4, Merriweather 4 | Inter est le « par défaut » : la choisir en titre, c'est renoncer à se distinguer. Elle reste un très bon corps de texte. |
| Titres en serif | 11 pages (boot.dev, Teachable, Zed, Resend, Total TypeScript, Grafikart, Interface Craft, Database School, Ynov, Studi, Maven) | Minoritaire, donc distinctif, et fréquent chez les sites de cours les plus soignés. |
| Fonte pixel en accent | Vercel et Interface Craft (Geist Pixel), Codédex et Laracasts et Holberton (Press Start 2P), Raycast (VT323) | Toujours en accent court (étiquette, logo, chiffre), jamais en texte courant. |
| Graisse des grands titres | 700 et plus : 36 pages ; 500–600 : 19 ; 450 et moins : 16 | Deux écoles : titres gras (plateformes grand public) ou titres fins et très grands (Vercel 400, Tailwind 400, Gumroad 400, Stripe 300). |
| Interlettrage des titres de 40 px et plus | Négatif dans 24 cas sur 26 où il est défini : de −0,01 em (Linear, Resend) à −0,06 em (Vercel) ; médiane vers −0,025 em | Resserrer les grands titres est quasi universel. |
| Rayon des boutons (117 boutons) | 0–4 px : 54 ; 5–8 px : 24 ; 9–48 px : 12 ; pilule : 27 | Deux familles : petit rayon (4–8 px, plateformes de code) ou pilule (Notion, Linear, Teachable, Dyma). Le rayon de 12–16 px « par défaut des générateurs » est rare sur les boutons. |
| Ombre sur les boutons | 105 sans ombre, 12 avec | L'ombre portée douce a quitté les boutons. Les exceptions sont des ombres dures assumées (Brilliant : `0 4px 0 #000` ; CESI : `0 5px 0`). |
| Fond sombre par défaut | 19 pages | Outils et cours pour développeurs confirmés (Linear, Raycast, Resend, Frontend Masters, boot.dev, Epic Web, Total TypeScript, Laracasts) et trois écoles (ESGI, IPSSI, 3WA). |
| Couleurs en `oklch/lch/lab/display-p3` | 23 pages (minimum : les couleurs écrites en hex ne sont pas comptées) | La bascule vers les espaces perceptuels est faite côté production. |
| Fontes les plus citées par la galerie SaaS Landing Page | Inter, Geist Sans, Graphik, Geist Mono, Suisse Int'l, Tiempos Headline, Roobert | Confirme le trio grotesque neutre + mono + serif de titre. |

---

## 3. Tendances 2026, triées pour une plateforme de formation

Sources principales : Webflow (« 8 web design trends to watch in 2026 »), Bubble (« Web design trends 2026: what's in, what's out »), daisyUI Trends (18 tendances), SaaSFrame (10 tendances de pages d'accueil), NN/g (néo-brutalisme), article dev.to sur les tableaux de bord SaaS 2026, complétées par les relevés.

### À adopter

| Tendance | Ce que c'est | Application concrète |
|---|---|---|
| **Typographie d'abord** | Le titre est le visuel : très grand, resserré, serif de caractère ou grotesque à largeur variable. | Pages d'accueil, en-têtes de parcours et de cours sans image : le titre du cours porté par la fonte de titre et une couverture générative (section 8). |
| **Interface « à peine là »** (Bubble) | Une fonte, palette réduite, filets fins à faible opacité, structure par l'espace et la graisse. Exemple : Linear. | Espaces connectés (étudiant, enseignant, admin) : filets 1 px, pas d'ombres, un seul accent. |
| **Chrome discret, données fortes** | Barres latérales atténuées, rouge/ambre/vert réservés aux statuts, pas d'icônes colorées décoratives par indicateur. | Tableau de bord étudiant : la progression et la prochaine leçon dominent ; le reste est gris. |
| **Bento** | Grille modulaire de panneaux de tailles différentes ; la taille exprime l'importance. | Accueil connecté (« reprendre », progression, échéances, série de jours), page de présentation d'un parcours. Éviter les panneaux tous égaux. |
| **Thème généré à partir de peu de jetons** | Linear : 98 variables remplacées par 3 entrées en LCH. | Fondement de la marque blanche (section 10). |
| **Clair et sombre à égalité** | Choix système par défaut, bascule manuelle, script en ligne avant le premier rendu pour éviter le flash. | Obligatoire : beaucoup d'étudiants codent de nuit ; les écoles veulent du clair pour la vitrine. |
| **Palette de commandes (Ctrl/Cmd+K)** | Navigation au clavier, actions groupées selon la vue. Vue chez Laracasts, Scrimba, Zed, Linear. | Recherche de cours, de leçons, de questions ; actions enseignant (« créer un quiz »). |
| **Barre latérale repliable** | Rail d'icônes avec infobulles ou masquage complet, état mémorisé. | Lecteur de leçon : le plan du cours se replie pour laisser la place au contenu et à l'éditeur de code. |
| **Détail en panneau latéral** | La fiche s'ouvre par-dessus la liste et se referme au même endroit. | Admin et enseignant : fiche étudiant, question posée, correction de copie. |
| **Assistant IA en tiroir** | Panneau à côté du contexte, propose des actions à confirmer. | Génération de quiz : propositions à gauche, quiz en cours à droite, itérations visibles. |
| **Aperçu réel du produit** | Captures ou démos de l'interface à la place d'illustrations abstraites. | La page d'accueil montre une vraie leçon et un vrai quiz, jouables sans compte (Scrimba : « Takes 2 min – no signup » ; Execute Program : « Get 16 free lessons »). |
| **Peu de texte, résumé d'abord** | Messages courts, vue d'ensemble « TL;DR » avant le détail. | Fiche de cours : durée, niveau, prérequis, compétences visées en haut ; programme détaillé ensuite. |
| **Structure lisible par les machines** (« MX », Bubble) | Un seul `h1`, hiérarchie de titres réelle, ordre du code = ordre visuel. | Bon pour le référencement, les assistants IA et les lecteurs d'écran : même travail. |

### À doser

| Tendance | Intérêt | Risque et dosage |
|---|---|---|
| **Néo-brutalisme** | Bordures épaisses, aplats vifs, ombres dures décalées. Très lisible, mémorable, bon marché à produire. NN/g : limiter à 2–3 couleurs vives, corps de texte neutre, marges généreuses, états interactifs par changement de couleur. | Fatigant en lecture longue. Version « douce » : bordure 2 px, rayon 8–12 px, ombre dure 3–4 px, fonds crème. À réserver aux cartes et boutons, pas aux pages de leçon. |
| **Explosion de couleur** (Webflow) | Un système de plusieurs couleurs coordonnées plutôt qu'un seul accent. | Utile pour coder les domaines (web, données, réseaux, sécurité). Incompatible avec la marque blanche si ces couleurs entrent en conflit avec celle de l'école : les dériver de la primaire ou les neutraliser par thème. |
| **Réalisme tactile** | Grain, papier, bruit en CSS/SVG. Signale le fait main. | Un grain léger en SVG (`feTurbulence`) sur les fonds de sections ; jamais sous du texte courant. |
| **Verre dépoli** | daisyUI : utilisé « plus sélectivement », avec des zones de lecture opaques. | Uniquement barre de navigation collante, palette de commandes, fenêtres modales. Le texte courant reste sur fond opaque. |
| **Texte animé, typographie cinétique** | Bubble : un seul titre animé par page, le reste immobile. | Animation d'entrée du titre de la page d'accueil, coupée par `prefers-reduced-motion`. |
| **Canevas infini, grilles de points, nœuds** (Webflow) | Métaphore de possibilité, très en vogue dans les outils créatifs et d'IA. | Fond en grille de points pour les schémas de parcours (prérequis, graphe de compétences) : cohérent avec l'informatique. |
| **Art ASCII, tramage, pixel** | Signal « fait par des gens qui codent ». Exemple cité par Webflow : Pencil.dev. | Couvertures de cours et états vides. La hauteur de ligne des blocs ASCII varie selon les fontes : toujours dans la fonte mono du site, `line-height: 1`, `aria-hidden`. |
| **Ludification** | Séries de jours, points, classements (Duolingo, boot.dev, Mimo, Codédex). | Efficace pour l'assiduité ; à rendre désactivable par école et par étudiant. Les contextes de formation professionnelle (alternance, entreprises) veulent du sobre. |
| **Claymorphisme / formes gonflées** | daisyUI le recommande pour l'accueil et l'éducation grand public. | Vite enfantin pour un public bac+2 à bac+5. À garder pour une maquette « pastel ludique », pas pour le défaut. |

### À éviter

- **Détournement du défilement** (*scroll-jacking*) : en recul, pénalise la réactivité (INP) et l'accessibilité.
- **Imagerie générée par IA non retravaillée** : reconnaissable, perçue négativement (Bubble). La demande initiale exclut de toute façon les images sourcées : illustration par le code (section 8).
- **Néomorphisme, ombres douces superposées, pastels faibles en contraste** : sortants, et structurellement fragiles en contraste.
- **Dégradé violet-bleu sur fond blanc + Inter + cartes arrondies à ombre douce** : c'est le portrait-robot du site généré. Il faut s'en écarter visiblement.
- **Photos de banque d'images d'étudiants souriants** : omniprésentes sur les sites d'écoles relevés (Le Wagon, Ada, CESI, Epitech, MyDigitalSchool). Les plateformes de cours les plus appréciées n'en ont pas.

---

## 4. Références relevées

Valeurs mesurées le 10/12/2026 sur la page indiquée (couleurs converties en hex quand c'était possible). « Fontes propriétaires » signale une fonte sous licence commerciale, avec l'équivalent Google Fonts le plus proche.

### 4.1 Plateformes d'apprentissage du code

| Site | Palette relevée | Typographie relevée | Ce qui fonctionne |
|---|---|---|---|
| [boot.dev](https://www.boot.dev/) | Fond #252936 / #202330, texte #e8ecf1, atténué #a3b3c7, accent or #c18500 en bordure 2 px | Titres Arcuata (serif à empattements, propriétaire ; proche : Fraunces graisse 800), texte DM Sans | Univers de jeu de rôle tenu de bout en bout (logo blason, or, boutons à cadre). Le sombre est bleu-gris, pas noir : plus doux en lecture longue. Catalogue en cartes à filet 1 px, rayon 4 px. |
| [Codédex](https://www.codedex.io/) | Nuit #020617 / #0f172a, jaune #facc15, bleu #157dd0, bordures 3 px cyan | Press Start 2P en titres courts, Mulish en texte | Pixel art plein écran, très mémorable, public débutant. Montre la limite : illisible si la fonte pixel dépasse quelques mots. |
| [Brilliant](https://brilliant.org/) | Blanc, #f5f3f1, noir, vert #29cc57, bouton #323232 avec ombre dure `0 4px 0 #000` | CoFo Robert (titres 54 px, graisse 500, −0,02 em) et CoFo Brilliant (propriétaires ; proche : Bricolage Grotesque / Hanken Grotesk) | Leçons présentées comme des cartes de jeu inclinées ; bouton « enfonçable » ; deux entrées dès l'accueil (« je suis apprenant » / « parent ou enseignant »). |
| [Exercism](https://exercism.org/) | Fond #fbfcfe, encre violette #130b43, primaire #604fcd, surbrillance jaune sous un mot du titre | Poppins 700, code Source Code Pro | Encre teintée (violet très sombre au lieu de noir) : toute la page paraît de marque sans saturer. Pages de langage très structurées (à propos / apprentissage / entraînement). |
| [The Odin Project](https://www.theodinproject.com/) | Neutres OKLCH froids (fond 0,985), bouton sarcelle `oklch(0.511 0.096 186)`, accent or #a9792b sur un mot | Inter 500, 60 px, −0,05 em | Sobriété totale, parcours lisible en liste numérotée ; illustration isométrique vectorielle maison. Preuve qu'un programme clair vaut mieux qu'un effet. |
| [Execute Program](https://www.executeprogram.com/) | Fond lavande #edebf4 / #f8f8fc, encre #1b192a, primaire #4747e6 | Inconsolata (mono) partout, y compris les titres ; IBM Plex Sans en navigation | Le mono comme voix de marque : « Learn it. Code it. Remember it. ». Calme, sans image. Leçons interactives gratuites dès l'accueil. |
| [Scrimba](https://scrimba.com/) | Neutres en `lch()` (fond 96,5), accent bleu `lch(38 46 270)` | Fonte système, 48 px, graisse 800 | L'accueil est déjà l'application : barre latérale, recherche avec raccourci, liste filtrable de parcours. Aucun écart entre vitrine et produit. |
| [Codecademy](https://www.codecademy.com/) | Marine #10162f, jaune #ffd300, blanc, crème #fffae5 | Apercu (propriétaire ; proche : Hanken Grotesk), accent mono « /skills » | Deux couleurs seulement, contraste maximal ; bloc de titre « étiquette » noir à coins nets ; le mono en accent typographique. |
| [freeCodeCamp](https://www.freecodecamp.org/learn/) | Gris #f5f6f7, bleu nuit #0a0a23, ambre #feac32, bordures 3 px, rayon 0 | Lato, code Hack | Brutaliste par nécessité : listes de certifications en gros blocs bordés, lisibles et accessibles. Aucune décoration. |
| [Mimo](https://mimo.org/) | Indigo sombre #252746 / #191b33, violet #7e4bde, lilas #b89ced | Aeonik et Aeonik Fono (propriétaires ; proche : Onest + Geist Mono) | Inscription dans la première vue ; mascotte robot 3D. Le sombre violet est chaleureux. |
| [Frontend Masters / Master.dev](https://frontendmasters.com/) | Noir #111, rouge #c02d28, blanc | Fonte système 700 | Minimal et rapide ; un seul accent rouge. |
| [Laracasts](https://laracasts.com/) | Bleu nuit en OKLCH (0,13–0,25), accent bleu `oklch(0.69 0.18 246)` | Hanken Grotesk 900, 78 px, −0,04 em ; Press Start 2P en accent | Titre énorme et gras, grille d'icônes rondes de séries en fond ; raccourci Ctrl+K visible. |
| [roadmap.sh](https://roadmap.sh/frontend) | Blanc, ardoise sombre, jaune de surbrillance, bleu #1863dc | Fonte système ; Balsamiq (aspect dessiné) dans les schémas | Les feuilles de route en nœuds reliés : le meilleur modèle de visualisation de parcours. Onglets Feuille de route / Projets / Tuteur IA. |
| [Hyperskill](https://hyperskill.org/) | Dégradé violet-bleu #8c5aff → #5d72e9, cartes noires | PT Root UI (propriétaire), JetBrains Mono | Bloc de code en héros qui « raconte » la promesse en Python. Le dégradé violet date déjà. |
| [Dyma](https://dyma.fr/) | Sombre, bleu #0b57d0, boutons pilule | Lexend 700 (−0,025 em) + Roboto | Référence française en ligne ; titre Lexend très lisible. |
| [Grafikart](https://grafikart.fr/) | Fond #f7fafb, encre marine #121c42, bleu #4869ee, orange #f49f01 | **Crimson Pro 700 en 72 px** + Inter | Le serif de titre sur une plateforme de code française : chaleureux, immédiatement distinct. Cartes à filet 1 px, rayon 8 px. |

### 4.2 Sites de cours indépendants et vitrines de plateformes

| Site | Palette relevée | Typographie relevée | Ce qui fonctionne |
|---|---|---|---|
| [Database School](https://databaseschool.com/) | Vert tableau noir texturé #223833, crème #faf0e1, orange #f1582c, bleu #3279cc | DM Serif Display + Open Sans + JetBrains Mono (toutes sur Google Fonts) | Le tableau d'école réinterprété : texture, serif, orange craie. Démontre qu'une identité forte se fait avec des fontes libres. |
| [Interface Craft](https://www.interfacecraft.dev/) | Blanc, cartes orange #e54f10, bleu #0a90d2, vert #53f399, crème #f6ebd9, noir #211f1e | Signifier (serif, propriétaire ; proche : Newsreader), Geist, Geist Mono, Geist Pixel | Modules présentés comme des fiches cartonnées à motifs tramés générés. Modèle direct pour des couvertures de cours sans image. |
| [Devouring Details](https://devouringdetails.com/) | Gris très clair #fcfcfc / #ededed, noir, un point orange en P3 | Fonte maison, JetBrains Mono | Sommaire en règle graduée sur le côté ; minimalisme suisse extrême, un seul accent. |
| [Josh W. Comeau](https://www.joshwcomeau.com/) et [CSS for JS](https://css-for-js.dev/) | Ciel #a0d4ee, blanc, bleu #4242fa, rose #e60067 ; version cours : nuit #151118, jaune #ffb23e | Wotfard (propriétaire ; proche : Figtree) | Illustration générative en SVG (arc-en-ciel de briques), petits intertitres en capitales espacées roses, encarts à bordure pointillée 4 px. |
| [Teachable](https://teachable.com/) | Blanc, noir, jaune-vert acide #e6ff32, boutons pilule à filet noir | Ivy Presto Headline (serif, propriétaire ; proche : Instrument Serif ou Fraunces à forte taille optique), 73 px | Éditorial : serif immense centré, un seul accent acide, tout le reste noir et blanc. |
| [Maven](https://maven.com/) | Marine #080c28, blanc, mot accentué en rose | Bureau Serif graisse 200–300 en 72 px (propriétaire ; proche : Newsreader fine) | Serif fin sur fond nuit quadrillé : haut de gamme, calme. Cartes de cours avec pastille « en direct ». |
| [SuperHi](https://www.superhi.com/) | Blanc, formes géométriques à aplats (jaune, bleu, rose, vert), bleu #2727e6 | Haas Grotesk Display 92 px, −0,03 em (propriétaire ; proche : Inter Tight) ; IBM Plex Mono, Martian Mono | Formes géométriques en aplat qui débordent du cadre : illustration sans image, pleine de vie. |
| [Epic Web](https://www.epicweb.dev/) / [Total TypeScript](https://www.totaltypescript.com/) | Nuit #080b16 et #0f1624, cyan #67e8f9 et #88f7f1 | DM Sans 700 ; Magnat (serif d'affichage, propriétaire) | Un accent cyan unique sur nuit bleue. |

### 4.3 Outils de référence pour l'interface connectée

| Site | Palette relevée | Typographie relevée | Ce qui fonctionne |
|---|---|---|---|
| [Linear](https://linear.app/) | Noirs étagés #08090a → #1a1a1b, texte #f7f8f8 / #d0d6e0 / #8a8f98, filets en blanc à 8 % | Inter Variable graisse 590, 44 px, −0,01 em ; Berkeley Mono | Élévation par paliers de luminosité, pas par ombres ; trois niveaux de texte ; thèmes générés en LCH. |
| [Vercel](https://vercel.com/) | #fafafa, #171717, bleu de lien #0072f5 | Geist 400 en 64 px, −0,06 em ; Geist Mono ; Geist Pixel | Noir et blanc strict, titres fins très resserrés ; barre latérale repliable par défaut depuis février 2026. |
| [Zed](https://zed.dev/) | Papier #f7f7f4, encre #242529, filets fins, grille visible | IBM Plex Serif italique léger en titre, IBM Plex Sans, mono maison | Esthétique « plan technique » : serif italique, traits de repère, cartouches comme sur un dessin industriel. Toutes les fontes Plex sont libres. |
| [PostHog](https://posthog.com/) | Beige-vert #eeefe9, #fdfdf8, orange #eb9d2a, violet #b62ad9 | RoundHog (maison ; proche : Nunito ou Gabarito) | Le site est un bureau d'ordinateur avec fenêtres et icônes : personnalité maximale, navigation par métaphore. |
| [Gumroad](https://gumroad.com/) | Crème #f4f4f0, noir, rose, jaune #f1f333 | ABC Favorit 400, 96 px (propriétaire ; proche : Hanken Grotesk / Familjen Grotesk) | Néo-brutalisme assagi : rayon 0–4 px, bordures noires 1 px, pièces roses en illustration vectorielle. |
| [Notion](https://www.notion.com/) | Blanc, #f6f5f4, noir à 95 % et 54 % d'opacité | Die Grotesk 500, 80 px (propriétaire) | Texte en noir translucide plutôt qu'en gris : fonctionne sur tous les fonds teintés. |
| [Supabase](https://supabase.com/) | Neutres OKLCH sans chroma, vert `oklch(0.525 0.12 157)` | Manrope 500 + Inter + Source Code Pro | Le vert de marque est assombri pour le bouton (texte blanc lisible) et gardé vif (#3fcf8e) en décoration : exactement la séparation « remplissage / texte » de la section 10. |
| [Resend](https://resend.com/) | Noir pur, texte #f0f0f0 / #a1a4a5 | Domaine (serif, propriétaire) 96 px ; Inter ; Commit Mono | Serif d'affichage sur noir : élégance sans couleur. |
| [neobrutalism.dev](https://www.neobrutalism.dev/) et [RetroUI](https://www.retroui.dev/) | Bleu clair #dcebfe + bleu #5294ff ; crème #fff7e8 + jaune #ffdc58 + lilas #c4a1ff + menthe #01ffcc | DM Sans 700 ; Space Grotesk 700 en capitales | Bibliothèques de composants néo-brutalistes : bordure 2 px noire, rayon 0–5 px, ombre dure, fonds crème ou bleu pâle quadrillé. |

### 4.4 Écoles et bootcamps français : le terrain de la marque blanche

| École | Couleurs de marque relevées | Fontes relevées | Remarque |
|---|---|---|---|
| [Epitech](https://www.epitech.eu/) | Bleu électrique #013afb, vert néon #00ff97 | Anton (capitales condensées) + IBM Plex Sans | Rayon 0, très affiche. |
| [Ynov](https://www.ynov.com/) | Noir #0a0006, menthe pâle #eaf0eb, rose #ff84ef, vert #5affb6, bleu #4a8cff | LT Superior Serif + LT Superior | Éditorial avec serif ; filières en pastilles. |
| [Université de Montpellier](https://www.umontpellier.fr/) | Rouge #de2f49, sarcelle #59bdbb | Oswald capitales + Open Sans | |
| [Polytech Montpellier](https://www.polytech.umontpellier.fr/) | Marine #003366, bleu #007db4 | Poppins | |
| [Simplon](https://simplon.co/) | Rouge #ce0033, bleu pétrole #123744 | DM Sans 800 + Poppins | Rayon 8 px. |
| [O'clock](https://oclock.io/) | Rouge #d93f41, nuit #032437 | Nunito ; titres Lulo | École 100 % à distance. |
| [Wild Code School](https://www.wildcodeschool.com/fr-fr/) | Rose #f7146b | Filson Pro | Boutons pilule. |
| [Holberton](https://www.holbertonschool.fr/) | Rouge #e1003c, noir | Aktiv Grotesk ; Press Start 2P en accent | |
| [Studi](https://www.studi.com/fr) | Jaune #ffca4a, presque noir #09090b, crème #fffaeb | Merriweather 700 + Roboto | 100 % en ligne ; serif de titre. |
| [MyDigitalSchool](https://www.mydigitalschool.com/) | Violet #662483, rose #e71d73 | **Bricolage Grotesque 800** + Inter | Utilise déjà la grotesque variable de Google Fonts. |
| [3W Academy](https://3wa.fr/) | Rouge #cd1316, noir | Space Grotesk | Rayon 0. |
| [ESGI](https://www.esgi.fr/) | Marine #001b40, cyan #00eaff | Monument Extended (capitales étirées) + Roboto | Sombre. |
| [IPSSI](https://ecole-ipssi.com/) | Nuit #0b121f, lime #bbff34 | Archia 900 | Sombre « cybersécurité ». |
| [CESI](https://www.cesi.fr/) | Jaune #fbe216, lilas #afa5d1, noir | Faktum | Ombre dure sous les boutons. |
| [La Capsule](https://www.lacapsule.academy/) | Corail #f94a56, indigo #5347eb, marine #020030 | Fonte système | |
| [Ironhack](https://www.ironhack.com/fr) | Violet #9a16f0, jaune #faf234 | Poppins | |
| [Sup de Vinci](https://www.supdevinci.fr/) | Violet profond #210051, lilas #cabfff | Ambit ; Orbitron | |
| [Jedha](https://www.jedha.co/) | Bleu #1032cf, rose #ff629d | Lexend + Inter | |
| [Digital Campus](https://www.digital-campus.fr/) | Orange #f87c56, bleu #0092bd | Circular | Rayon 0. |
| [Alyra](https://www.alyra.fr/) | Indigo #4133ff, encre #1f1b62 | Sora + Manrope | |
| [Le Wagon](https://www.lewagon.com/fr) | Violet #670bff | Circular + Inter | |
| [Ada Tech School](https://adatechschool.fr/) | Rouge orangé #e74c34, bleu #285eeb, violet #6847e0 | Oswald capitales + Chivo | Rayon 0, bordures 2 px. |
| [OpenClassrooms](https://openclassrooms.com/fr/) | Violet #7451eb | Inter + Montserrat | |

Enseignements pour le thème : (a) les couleurs primaires couvrent tout le cercle chromatique et toute la plage de luminosité, du marine L 0,23 au lime L 0,92 ; (b) un tiers sont des rouges de luminosité moyenne, la zone la plus délicate pour le contraste ; (c) les rayons vont de 0 à la pilule : le rayon doit être un jeton de thème ; (d) plusieurs écoles utilisent des fontes disponibles sur Google Fonts (Bricolage Grotesque, DM Sans, Poppins, Space Grotesk, Lexend, Oswald, Anton, Merriweather, Nunito, Sora, Manrope, IBM Plex Sans) : une liste fermée d'une quinzaine de fontes couvre la plupart des cas.

### 4.5 Galeries d'inspiration : usage recommandé

| Galerie | Accès constaté | À y chercher |
|---|---|---|
| [Mobbin — Education (web)](https://mobbin.com/explore/web/app-categories/education) | Liste publique partielle | Écrans réels d'applications connectées : Brilliant, Duolingo, Codecademy, Skillshare, SuperHi, MasterClass, Kajabi, Udemy, Babbel. Motifs étiquetés : détail de leçon, progression, récompenses, création de compte, accueil. La meilleure source pour les espaces connectés. |
| [One Page Love — Online course](https://onepagelove.com/tag/course) | Public, 67 exemples | Pages de vente de cours indépendants (Interface Craft, Devouring Details, Database School, Making Software, Typography & Layout Course). |
| [Dark Mode Design](https://www.dark.design/) | Public, filtre « Education » | Références sombres (Framer University, Canopy, Cncpt). |
| [Land-book](https://land-book.com/?search=education) | Recherche limitée sans abonnement (13 résultats « education ») | Pages d'accueil ; Teachable y figure. |
| [Bento Grids](https://bentogrids.com/) | Public | Compositions bento (Novu, Tuple, GitBook, Kent C. Dodds). |
| [Godly](https://godly.website/) | Public, chargement paresseux | Sites à forte animation ; peu de sites éducatifs. |
| [Refero](https://refero.design/) | Catalogue par type de page et de flux | Tableaux de bord, inscription, états vides, tableaux filtrables. |
| [Dribbble — LMS dashboard](https://dribbble.com/search/lms-dashboard) | Public | Concepts de tableaux de bord : utiles pour les compositions, mais non éprouvés (densité irréaliste, contrastes faibles). À prendre comme croquis, pas comme modèle. |
| [Behance — e-learning platform UI](https://www.behance.net/search/projects/e-learning%20platform%20ui) | Partiel | Études de cas complètes avec parcours utilisateur. |
| Awwwards — Culture & Education | Indisponible le jour du relevé (502) | D'après la recherche : Abadir Academy (Frakas), Talland (palette vive et filtres de recherche de formation). |

---

## 5. Typographie

### 5.1 Catalogue vérifié (Google Fonts, licence libre)

Axes et graisses lus dans les métadonnées officielles du catalogue le 10/12/2026.

**Serif de titre et de lecture**

| Fonte | Axes variables | Usage conseillé |
|---|---|---|
| **Fraunces** | `wght` 100–900, `opsz` 9–144, `SOFT` 0–100, `WONK` 0–1, italique | Le meilleur serif de titre libre : l'axe `SOFT` arrondit (plus amical), `WONK` active des formes excentriques. Un seul fichier couvre du titre géant au texte. |
| **Instrument Serif** | Statique, 400 + italique | Titres très grands, élégants, condensés. Une seule graisse : pas de gras. |
| **Newsreader** | `wght` 200–800, `opsz` 6–72, italique | Titres fins « presse » et lecture longue. |
| **Source Serif 4** | `wght` 200–900, `opsz` 8–60, italique | Corps de texte serif pour les leçons longues. |
| **Crimson Pro** | `wght` 200–900, italique | Serif littéraire (titres de Grafikart). |
| **DM Serif Display** | Statique 400 + italique | Titres d'affichage (Database School). |
| **Young Serif**, **Gloock** | Statiques 400 | Serifs d'affichage plus marqués, une seule graisse. |
| **Roboto Serif** | `wght`, `wdth` 50–150, `opsz`, `GRAD` | Serif utilitaire très paramétrable. |

**Grotesques de caractère (titres)**

| Fonte | Axes variables | Usage conseillé |
|---|---|---|
| **Bricolage Grotesque** | `wght` 200–800, `wdth` 75–100, `opsz` 12–96 (pas d'italique) | La grotesque expressive de la période ; déjà utilisée par MyDigitalSchool. Très bonne en 700–800 resserrée. |
| **Hanken Grotesk** | `wght` 100–900, italique | Titres gras (Laracasts) et corps de texte : la plus polyvalente. |
| **Funnel Display** / **Funnel Sans** | `wght` 300–800 | Paire titre/texte récente (fin 2024). |
| **Space Grotesk** | `wght` 300–700 | Géométrique à caractère « tech » ; très vue dans le néo-brutalisme. |
| **Schibsted Grotesk** | `wght` 400–900, italique | Grotesque de presse scandinave. |
| **Archivo** | `wght` 100–900, `wdth` 62–125, italique | Largeur variable : du condensé d'affiche au large. |
| **Mona Sans** / **Hubot Sans** | `wght` 200–900, `wdth` 75–125, italique | Les fontes de GitHub, sur Google Fonts depuis fin 2024. |
| **Inter Tight** | `wght` 100–900, italique | Inter resserrée pour les titres suisses. |
| **Big Shoulders** (2025) | `wght` 100–900, `opsz` | Condensée d'affiche. |
| **Google Sans Flex** (nov. 2025) | `wght` 1–1000, `wdth` 25–151, `opsz`, `slnt`, `ROND` 0–100 | Très paramétrable, avec un axe d'arrondi : une seule famille peut passer de « sérieux » à « amical » par thème. |

**Sans-serif d'interface (texte)**

| Fonte | Axes | Remarque |
|---|---|---|
| **Inter** | `wght` 100–900, `opsz` 14–32, italique | Référence de lisibilité ; omniprésente. |
| **Geist** | `wght` 100–900, italique | Plus nette et plus étroite qu'Inter ; associée à Geist Mono. |
| **DM Sans** | `wght` 100–1000, `opsz` 9–40, italique | Géométrique douce ; boot.dev, Simplon, Epic Web. |
| **Onest** | `wght` 100–900 (pas d'italique) | Seule fonte testée dont les sous-ensembles Google contiennent `→ ← ≠ ≤ ≥ ≈ ✓`. |
| **Plus Jakarta Sans**, **Manrope**, **Figtree**, **Instrument Sans** (`wdth` 75–100), **IBM Plex Sans** (`wdth` 75–100), **Public Sans** | Variables | Alternatives solides. |
| **Nunito** (`wght` 200–1000), **Fredoka** (`wdth` 75–125), **Gabarito** (400–900) | Variables | Registre arrondi et amical. |

**Mono**

| Fonte | Axes | Remarque |
|---|---|---|
| **JetBrains Mono** | `wght` 100–800, italique | La plus répandue dans les relevés. Ligatures actives par défaut ; via Google Fonts, pas de flèches ni de dessin de boîtes. |
| **Geist Mono** | `wght` 100–900, italique | Sans ligatures trompeuses ; dessin de boîtes présent. |
| **IBM Plex Mono** | Statique 100–700, italique | Caractère « machine à écrire technique ». |
| **Fira Code** | `wght` 300–700 | Ligatures par défaut. |
| **Google Sans Code** (2025) | `wght` 300–800, italique | Les sous-ensembles Google contiennent `→ ← ⇒ ≤ ≥` et le dessin de boîtes. |
| **Martian Mono** | `wght` 100–800, `wdth` 75–112,5 | Large, pour étiquettes et petits intertitres. |
| **Space Mono**, **DM Mono** | Statiques | Mono à caractère, pour accents. |
| **Recursive** | `MONO` 0–1, `CASL` 0–1, `wght` 300–1000, `slnt` | Une famille qui glisse de sans à mono et de strict à décontracté. |
| Cascadia Code/Mono (2025), Intel One Mono (2025), Lilex (déc. 2025), Iosevka Charon (2026) | | Arrivées récentes sur Google Fonts. |

**Pixel et rétro**

| Fonte | Axes | Remarque |
|---|---|---|
| **Geist Pixel** (juin 2026) | `ELSH` (forme des éléments) | La fonte pixel de Vercel, désormais sur Google Fonts. Accents français présents. |
| **Pixelify Sans** | `wght` 400–700 | Pixel lisible, variable : la plus utilisable en titre. |
| **Silkscreen** | Statique 400/700 | Capitales pixel pour étiquettes. |
| **Press Start 2P** | Statique | Très large : quelques mots au maximum. |
| **Bitcount** (famille, 2025), **Doto**, **Tiny5**, **Jersey 10/15**, **Micro 5**, **VT323**, **Sixtyfour**, **Workbench** | Certaines variables | Matrices de points et terminaux. |

**Lisibilité renforcée**

| Fonte | Axes | Remarque |
|---|---|---|
| **Atkinson Hyperlegible Next** (janv. 2025) | `wght` 200–800, italique | Conçue pour la basse vision ; désormais variable. **Atkinson Hyperlegible Mono** existe aussi. |
| **Lexend** | `wght` 100–900 | Conçue pour la fluidité de lecture. |

Absentes de Google Fonts (ne pas les promettre) : Commit Mono, Monaspace, Martian Grotesk, Marianne (réservée à l'État), Luciole, OpenDyslexic.

### 5.2 Associations testées

Rendu réel dans `assets/specimens-typo.png` (titre « Algorithmes & structures de données », paragraphe français avec `œ`, tirets cadratins et guillemets, bloc Python).

| Direction | Titre | Texte | Mono | Verdict visuel |
|---|---|---|---|---|
| A — Éditorial | Fraunces 560, `SOFT` 50, −0,02 em | Hanken Grotesk | JetBrains Mono | Très forte personnalité, chaleureuse. L'esperluette de Fraunces est décorative : à surveiller dans les titres de cours. |
| A bis — Éditorial sobre | Instrument Serif 400 | Instrument Sans | Geist Mono | Élégant et fin ; manque de présence sous 32 px. |
| A ter — Lecture longue | Newsreader 560 | Source Serif 4 | IBM Plex Mono | Tout serif : registre livre/presse, excellent pour les leçons denses. |
| B — Néo-brutalisme doux | Bricolage Grotesque 800, −0,03 em | DM Sans | Space Mono | Punchy, actuel. |
| C — Bento | Geist 650, −0,035 em | Geist | Geist Mono | Net, « produit ». Le plus proche de l'état de l'art SaaS, donc le moins distinctif. |
| C bis | Onest 700 | Onest | JetBrains Mono | Un peu plus rond et amical que Geist. |
| D — Verre | Plus Jakarta Sans 700 | Plus Jakarta Sans | Geist Mono | Doux, moderne. |
| E — Terminal | JetBrains Mono 700 | IBM Plex Sans | JetBrains Mono | Titres en mono : lisibles jusqu'à 32 px, au-delà ils s'étalent. |
| F — Pastel ludique | Fredoka 600 | Nunito | Fira Code | Très amical, registre collège/lycée. |
| F bis — Ludique sobre | Gabarito 800 | Figtree | Fira Code | Amical sans être enfantin : meilleur compromis pour le supérieur. |
| G — Suisse | Inter Tight 650, −0,035 em | Inter | IBM Plex Mono | Rigueur maximale. |
| G bis — Suisse condensé | Archivo 750, largeur 88 % | Inter | IBM Plex Mono | Plus de densité en titre. |
| H — Pixel | Pixelify Sans 600 | DM Sans | JetBrains Mono | Lisible en titre court ; à limiter à 4–5 mots. |
| H bis — Pixel en accent | Silkscreen (capitales) | Space Grotesk | Martian Mono | La voie prudente : pixel seulement en étiquettes. |
| Accessibilité | Atkinson Hyperlegible Next 700 | idem | Atkinson Hyperlegible Mono | À proposer comme préférence utilisateur « lisibilité renforcée ». |

### 5.3 Réglages

- **Échelle fluide** avec `clamp()` : titre de page d'accueil 40 → 72 px, titre de page 28 → 40 px, corps 16–18 px. Corps de leçon : 18 px, interligne 1,6–1,7, mesure de 60 à 75 caractères (`max-width: 68ch`).
- **Interlettrage des titres** : −0,02 à −0,035 em au-dessus de 32 px (médiane relevée : −0,025 em) ; 0 pour le corps ; +0,04 à +0,08 em pour les petites capitales d'étiquette.
- **`text-wrap: balance`** sur les titres, **`pretty`** sur les paragraphes (amélioration progressive).
- **`font-variant-numeric: tabular-nums`** pour notes, durées, compteurs, tableaux.
- **Taille optique** : laisser `font-optical-sizing: auto` (Fraunces, Newsreader, DM Sans, Inter, Bricolage le gèrent).
- **Ponctuation française** : espaces fines insécables avant `; : ! ?` et dans les guillemets, à insérer côté contenu ; `hyphens: auto` avec `lang="fr"` pour les colonnes étroites.
- **Mono en interface** : métadonnées (durée, niveau, numéro de leçon, raccourcis clavier) en mono 12–13 px, capitales espacées. C'est le marqueur « informatique » le moins coûteux et le plus élégant.

### 5.4 Pièges vérifiés

**1. Sous-ensembles Google Fonts et symboles d'informatique.** Test dans Chromium sur les fontes servies par `fonts.googleapis.com` : le sous-ensemble « latin » ne contient que `U+2191` (↑) et `U+2193` (↓) parmi les flèches, et `U+2212` (−) parmi les opérateurs.

| Fonte (via Google Fonts) | Glyphes absents parmi `→←⇒↔≠≤≥≈∞∈∀∃λπΣ√∧∨⊕✓✗─│┌└├█░▲▼` |
|---|---|
| JetBrains Mono | Tous sauf `λ π Σ` : ni flèches, ni comparaisons, ni dessin de boîtes |
| Geist Mono, Fira Code, IBM Plex Mono | Flèches, comparaisons, logique, coches absents ; dessin de boîtes présent |
| Space Mono, Martian Mono, Atkinson Hyperlegible Mono | Tout absent |
| Google Sans Code | Présents : `→ ← ⇒ ≤ ≥` et dessin de boîtes ; absents : `↔ ≠ ≈ ∞ ∈ ∀ ∃ λ π Σ √ ∧ ∨ ⊕ ✓ ✗` |
| Onest | Présents : `→ ← ≠ ≤ ≥ ≈ ✓` |
| Inter, Geist, Hanken Grotesk, DM Sans, Fraunces, Nunito, Source Serif 4… | Tout absent sauf parfois le grec |

Les caractères `× ÷ ± ¬ •` (Latin-1) passent partout. Le paquet `@fontsource-variable/jetbrains-mono` déclare les mêmes plages Unicode que Google : même limite. Conséquence : un arbre de fichiers (`├──`), un `→` dans un pseudo-code ou un `≤` dans une analyse de complexité tombent sur une fonte de secours de largeur différente et cassent l'alignement.

Parade : auto-héberger le fichier **complet** de la fonte mono depuis la distribution d'origine (dépôt JetBrains Mono, paquet npm `geist`, dépôt IBM Plex : toutes sous licence OFL), en WOFF2 ; terminer la pile par `ui-monospace, "Cascadia Code", Menlo, Consolas, monospace` ; pour les fontes de texte, fournir le rendu mathématique par KaTeX (vu chez Brilliant, Codecademy, Duolingo, roadmap.sh), qui embarque ses propres fontes.

**2. Ligatures de code.** JetBrains Mono et Fira Code affichent `->` comme une flèche et `!=` comme un signe « différent » barré (visible dans le spécimen). Pour l'enseignement, imposer dans les blocs de code et l'éditeur :

```css
pre, code, kbd, samp, .editor { font-variant-ligatures: none; font-feature-settings: "liga" 0, "calt" 0; }
```

**3. RGPD.** Charger les fontes depuis les serveurs de Google transmet l'adresse IP des visiteurs à un tiers ; un tribunal de Munich a condamné cette pratique en janvier 2022 et les autorités européennes recommandent l'auto-hébergement. Auto-héberger toutes les fontes : mieux pour la conformité et pour la performance (une origine de moins).

**4. Performance.** Une famille variable par rôle (3 fichiers au plus), WOFF2, sous-ensembles latin + latin étendu pour le texte, `font-display: swap`, pré-chargement de la seule fonte de titre, fonte de secours ajustée (`size-adjust`, `ascent-override`) pour éviter le saut de mise en page.

**5. Couverture française.** Les 44 familles testées, y compris les quatre fontes pixel, contiennent `é è ê ë à â ç ù û î ï ô œ æ É È À Ç Œ Æ « » ' € — …`. Aucun blocage de ce côté.

---

## 6. Palettes (contrastes vérifiés)

Huit palettes, une par direction de style. Ratios WCAG 2.x calculés par script ; toutes les paires texte/fond listées atteignent au moins 4,5:1 et les éléments d'interface au moins 3:1, sauf mention.

Rôles : `fond` (page), `surface` (cartes), `creux` (zones enfoncées, blocs de code), `encre` (texte), `atténué` (texte secondaire), `filet` (séparateurs décoratifs), `filet fort` (bordures de champs, 3:1), `primaire` + `sur-primaire`, `lien`, états.

### A — Atelier (éditorial, papier chaud)

| Rôle | Hex | Contraste |
|---|---|---|
| fond | `#FBF7EF` | |
| surface | `#FFFFFF` | |
| creux | `#F3ECDD` | |
| encre | `#1C1A16` | 16,3 sur fond |
| atténué | `#5F5A4F` | 6,4 sur fond ; 5,8 sur creux |
| filet / filet fort | `#DDD3BE` / `#8C8371` | |
| primaire (terre cuite) | `#B4411A` | blanc dessus : 5,7 |
| lien | `#9A3412` | 6,8 sur fond |
| secondaire (bleu encre) | `#1F4E79` | blanc dessus : 8,7 |
| succès / alerte / erreur | `#1E6B46` / `#8A5A00` / `#B42318` | ≥ 4,5 sur les trois fonds |

### B — Bloc (néo-brutalisme doux)

| Rôle | Hex | Contraste |
|---|---|---|
| fond (crème) | `#FFF6E5` | |
| surface / creux | `#FFFFFF` / `#FBE9C9` | |
| encre et bordures | `#15130F` | 17,3 sur fond |
| atténué | `#5A5347` | 7,1 sur fond |
| primaire (jaune) | `#FFD23F` | encre dessus : 12,9 |
| lien / focus | `#3B2BD9` | 7,7 sur fond |
| aplats | lilas `#C4A1FF`, menthe `#A8EFC9`, corail `#FFB8A3`, ciel `#9DD6FF` | encre dessus : 8,7 / 14,0 / 11,2 / 11,9 |
| succès / alerte / erreur | `#12704A` / `#8A5A00` / `#C2281C` | |

Le jaune sur crème ne fait que 1,35:1 : c'est la bordure d'encre de 2 px qui délimite le composant. Sur les aplats, n'utiliser que l'encre, jamais le texte atténué.

### C — Bento (SaaS modulaire)

| Rôle | Hex | Contraste |
|---|---|---|
| fond / surface / creux | `#F5F6F8` / `#FFFFFF` / `#ECEEF2` | |
| encre | `#0E1116` | 17,5 sur fond |
| atténué | `#586174` | 5,8 sur fond |
| filet / filet fort | `#E1E4EA` / `#7B8496` | |
| primaire (indigo) | `#4F46E5` | blanc dessus : 6,3 |
| lien | `#4338CA` | 7,3 |
| secondaire (sarcelle) | `#0E9F8E` | **blanc dessus : 3,3 (insuffisant)** ; encre dessus : 5,7 |
| succès / alerte / erreur | `#0F7B4F` / `#92600A` / `#C4281C` | |

### D — Verre (dépoli sobre)

| Rôle | Hex | Contraste |
|---|---|---|
| fond (base du dégradé) | `#E9EEF7` | |
| surface opaque / creux | `#F7F9FD` / `#DCE4F2` | |
| encre | `#0F172A` | 15,3 sur fond |
| atténué | `#4B5871` | 6,2 sur fond ; 5,6 sur creux |
| filet / filet fort | `#C9D3E6` / `#6B7896` | |
| primaire / secondaire | `#2456E6` / `#7C3AED` | blanc dessus : 5,9 / 5,7 |
| succès / alerte / erreur | `#0C6B45` / `#8A5A00` / `#BE2A1E` | |

Surfaces dépolies : blanc à 72 % d'opacité, flou 16 px. Contraste calculé dans le pire cas, sur les arrêts de dégradé les plus sombres (`#B7C6EE`, `#D9CCF7`) : encre ≥ 14,6 et atténué ≥ 5,8 à 60 % d'opacité. En sombre (blanc à 6–10 % sur `#0B1020`…`#3B2A6B`), le texte atténué `#A3AEC4` tombe à 4,05 sur le violet le plus clair : limiter les arrêts de dégradé sombres à L ≤ 0,30 ou rester à 6 % d'opacité. Prévoir un repli opaque pour `prefers-reduced-transparency` et `forced-colors`.

### E — Terminal (sombre, IDE)

| Rôle | Hex | Contraste |
|---|---|---|
| fond / surface / creux | `#0B0E14` / `#11151D` / `#080A0F` | |
| encre | `#D9E0EA` | 14,5 sur fond |
| atténué | `#8E99AB` | 6,7 sur fond ; 6,4 sur surface |
| filet / filet fort | `#232A36` / `#6B7688` | |
| primaire (vert) | `#3DDC97` | encre sombre `#06110C` dessus : 10,9 |
| lien / focus | `#6CB6FF` | 9,0 |
| ambre / erreur | `#FFB454` / `#FF7B72` | 11,0 / 7,7 |
| coloration syntaxique | mot-clé `#C792EA`, chaîne `#A5D6A7`, fonction `#6CB6FF`, nombre `#FFB454`, commentaire `#7D8799` | toutes ≥ 4,5 sur surface et creux (commentaire : 5,05) |

Le fond n'est pas noir pur et l'encre n'est pas blanc pur : moins d'éblouissement en lecture prolongée.

### F — Récré (pastel ludique)

| Rôle | Hex | Contraste |
|---|---|---|
| fond / surface / creux | `#FFFCF7` / `#FFFFFF` / `#F4EFFA` | |
| encre (prune) | `#2A2440` | 14,4 sur fond |
| atténué | `#625B7A` | 6,2 sur fond ; 5,6 sur creux |
| filet / filet fort | `#E4DDF2` / `#857DA5` | |
| primaire (violet) | `#6B4DF5` | blanc dessus : 5,2 |
| secondaire (pêche) | `#FF8A5B` | encre dessus : 6,3 |
| teintes de panneaux | lilas `#EBE5FF`, menthe `#DDF6E8`, pêche `#FFE6D9`, ciel `#DCEFFF`, citron `#FFF3C4` | encre ≥ 7 et atténué ≥ 4,5 sur chacune |
| succès / alerte / erreur | `#127249` / `#8A5A00` / `#C42B4B` | |

Signature : bouton « enfonçable » à ombre dure verticale (`0 4px 0` d'une teinte plus sombre), rayon 14–16 px.

### G — Grille (suisse minimal)

| Rôle | Hex | Contraste |
|---|---|---|
| fond / creux | `#FFFFFF` / `#F4F4F2` | |
| encre | `#0A0A0A` | 19,8 |
| atténué | `#5C5C5C` | 6,7 sur blanc ; 6,1 sur creux |
| filet / filet fort | `#E2E2DE` / `#8A8A86` | |
| accent unique (rouge) | `#E0220A` | blanc dessus : 4,8 ; en texte sur blanc : 4,8 |
| succès / alerte / erreur | `#11703F` / `#8A5A00` / `#C81E0A` | |

### H — Pixel (rétro, jeu de rôle, sombre)

| Rôle | Hex | Contraste |
|---|---|---|
| fond / surface / creux | `#14122B` / `#1D1A3B` / `#0E0C20` | |
| encre | `#EDEAFF` | 15,5 sur fond |
| atténué | `#A8A2D4` | 7,6 sur fond ; 7,0 sur surface |
| filet / filet fort | `#373266` / `#7C75B8` | |
| primaire (or) | `#FFCC33` | encre `#1A1400` dessus : 12,2 |
| lien (cyan) / rose / vert | `#62D4FF` / `#FF6FAE` / `#6BE38A` | 10,8 / 7,1 / 11,3 |

### Repères de couleur 2026

- Pantone a désigné « Cloud Dancer » (un blanc cassé) pour 2026 et, le 1er décembre 2026, « Aqua Splash » (bleu-vert, 14-4812) pour 2027 : blancs chauds et sarcelles sont dans l'air du temps, ce qui conforte un fond papier (A) et un accent secondaire sarcelle.
- Bubble note le retour des verts forêt et terres cuites à la place des primaires saturées.
- Dans les relevés, les encres teintées (violet très sombre d'Exercism, marine de Grafikart, prune) remplacent le noir pur dans les interfaces claires les plus soignées.

---

## 7. Fiches de style et matrice de choix

| | A Atelier | B Bloc | C Bento | D Verre | E Terminal | F Récré | G Grille | H Pixel |
|---|---|---|---|---|---|---|---|---|
| **Signature** | Serif de titre, papier chaud, filets fins, lettrines et numéros de chapitre | Bordure 2 px, ombre dure 4 px, aplats, crème | Grille de panneaux inégaux, filets 1 px, rayon 12–16 px | Dégradé d'ambiance, panneaux dépolis, halo | Mono, invite de commande, sombre, vert/ambre | Formes rondes, teintes pastel, bouton enfonçable, mascotte | Grille stricte, noir/blanc, un accent, pas de rayon | Fontes pixel en accent, cadres à crans, nuit violette, or |
| **Références** | Grafikart, Teachable, Zed, Database School, Studi, Maven | Gumroad, RetroUI, neobrutalism.dev, CESI, freeCodeCamp | Linear, Vercel, Notion, Supabase | Raycast, Mimo, Dyma | Execute Program, boot.dev, Frontend Masters, Resend, IPSSI | Brilliant, Duolingo, Exercism, Mimo | Devouring Details, Vercel, The Odin Project, 3WA | Codédex, boot.dev, Laracasts (accents), Holberton |
| **Public naturel** | Tous ; formation continue et supérieur | Étudiants, bootcamps | Professionnels, entreprises | Vitrine, marketing | Développeurs, parcours avancés | Débutants, reconversion, lycée | Écoles d'ingénieurs, université | Débutants, initiation, clubs |
| **Lecture longue** | Excellente | Moyenne (fatigue) | Bonne | Moyenne | Bonne en sombre | Bonne | Excellente | Faible |
| **Tenue en marque blanche** | Très bonne : l'identité est dans la typographie et les neutres | Très bonne : la bordure d'encre encadre n'importe quelle couleur | Bonne, mais devient anonyme | Fragile : le dégradé dépend de la teinte | Moyenne : un seul accent, mais sombre imposé | Moyenne : les pastels secondaires se heurtent à la couleur d'école | Très bonne | Faible : univers trop marqué |
| **Risques d'accessibilité** | Serif fin en petit corps ; filets trop pâles | Surcharge ; ombres qui gênent le focus | Texte gris trop clair | Contraste sur flou ; transparence | Contraste des commentaires de code ; pas de thème clair | Pastel sur pastel ; animations | Atténué trop clair ; cibles trop petites | Fontes pixel illisibles ; clignotements |
| **Coût de production** | Faible | Faible | Faible | Moyen | Faible | Élevé (illustrations, mascotte) | Très faible | Élevé (pixel art) |
| **Risque d'effet « générique »** | Faible | Faible à moyen (la mode passe) | Élevé | Élevé | Moyen | Moyen | Moyen | Faible |

Détails d'exécution par style :

- **A Atelier** — rayon 6–10 px ; filets 1 px `filet` ; numérotation des chapitres en mono ; lettrine ou grand numéro en serif en tête de leçon ; citations et encadrés « à retenir » avec filet gauche épais ; couvertures de cours typographiques. Une ombre dure peut être ajoutée au seul bouton principal.
- **B Bloc** — `border: 2px solid encre`, `box-shadow: 4px 4px 0 encre`, rayon 10–12 px ; au survol l'élément se déplace de 2 px et l'ombre diminue ; à l'appui elle disparaît. Fond quadrillé léger possible. Limiter à 2–3 aplats par écran (NN/g).
- **C Bento** — panneaux de tailles 2x2, 2x1, 1x1 ; chaque panneau porte une seule information ; micro-graphiques en SVG ; filets blancs à 8 % en sombre.
- **D Verre** — flou uniquement sur navigation, palette de commandes et modales ; fond d'ambiance en `radial-gradient` multiples dérivés de la primaire ; texte toujours sur zone à opacité suffisante.
- **E Terminal** — invite `$` ou `>` devant les titres de section, curseur clignotant (coupé par `prefers-reduced-motion`), états de quiz en style de sortie de test (« 3 réussis, 1 échoué »), bordures 1 px, rayon 4–6 px.
- **F Récré** — rayon 14–20 px, teintes de panneau par domaine, bouton enfonçable, confettis à la réussite (discrets, désactivables), mascotte géométrique en SVG.
- **G Grille** — 12 colonnes visibles dans la composition, filets horizontaux pleins, numéros de section très grands, capitales espacées pour les étiquettes, rayon 0–2 px.
- **H Pixel** — fonte pixel réservée aux titres de moins de cinq mots et aux compteurs ; cadres à coins en escalier (`clip-path` ou `corner-shape`), barres de vie pour la progression, `image-rendering: pixelated` pour les sprites SVG.

---

## 8. Illustration sans images sourcées

La contrainte (aucune image externe, pas d'émojis) correspond à ce que font les meilleures références : Interface Craft (fiches à trames), Josh W. Comeau (SVG génératif), SuperHi (formes en aplat), The Odin Project (isométrie vectorielle), Zed (traits de plan technique), Gumroad (pièces vectorielles).

### 8.1 Couvertures de cours génératives

Principe : une fonction déterministe `couverture(slug, domaine, thème)` produit un SVG. Le hachage du slug donne la graine, donc chaque cours a une couverture stable et unique ; les couleurs viennent des jetons du thème, donc la couverture suit la marque de l'école sans être redessinée.

Familles de motifs, à associer aux domaines :

| Motif | Technique | Domaine suggéré |
|---|---|---|
| Grille de points à densité variable | `<pattern>` + `<circle>`, rayon modulé par un bruit | Données, IA |
| Trame de lignes (hachures, ondes) | `repeating-linear-gradient` ou `<path>` sinusoïdaux | Réseaux, signaux |
| Mosaïque de Truchet (quarts de cercle) | Tuiles SVG tournées aléatoirement | Algorithmique |
| Graphe de nœuds reliés | Points sur grille + arêtes | Structures de données, bases de données |
| Blocs isométriques | Losanges en trois tons de la primaire | Architecture, systèmes |
| Tramage (dither) en dégradé | Matrice de Bayer rendue en `<rect>` | Programmation bas niveau, rétro |
| Art ASCII | Caractères `░▒▓█ / \ | _ .` en fonte mono | Ligne de commande, Linux |
| Glyphe géant | Un symbole du domaine (`{}`, `</>`, `λ`, `∑`, `#`, `$_`) en fonte de titre, rogné par le cadre | Universel, le plus économique |
| Formes géométriques en aplat | Cercles, demi-cercles, triangles qui débordent | Web, design |
| Courbes de niveau | Contours d'un champ de bruit | Cloud, DevOps |

### 8.2 Motifs et textures en CSS pur

```css
/* grille de points (schémas de parcours, états vides) */
.dots { background-image: radial-gradient(var(--filet) 1px, transparent 1px); background-size: 20px 20px; }
/* quadrillage de cahier */
.grid { background-image: linear-gradient(var(--filet) 1px, transparent 1px), linear-gradient(90deg, var(--filet) 1px, transparent 1px); background-size: 24px 24px; }
/* hachures */
.hatch { background-image: repeating-linear-gradient(-45deg, var(--filet) 0 1px, transparent 1px 8px); }
```

Grain de papier : un SVG en ligne avec `feTurbulence` (`baseFrequency` 0,8, opacité 4–6 %), en `background-image` sur les sections, jamais animé.

### 8.3 Autres ressources visuelles produites par le code

- **Le produit lui-même** : une vraie leçon, un vrai quiz, un vrai bloc de code coloré servent d'illustration de la page d'accueil.
- **Schémas pédagogiques** en SVG ou en diagrammes textuels rendus côté client (arbres, graphes, organigrammes, chronologies) avec les couleurs du thème.
- **Avatars** : initiales sur aplat dérivé du nom, ou identicône géométrique 5x5.
- **Icônes** : un seul jeu au trait sous licence libre (Lucide, Phosphor ou Tabler), épaisseur 1,5–2 px, `currentColor`. Pas d'émojis : rendu variable selon les systèmes et verbeux pour les lecteurs d'écran.
- **Badges et certificats** : formes SVG paramétriques (hexagone, écusson, sceau) + typographie.
- **Micro-graphiques** : anneaux et barres de progression, calendrier d'activité en grille, courbes en `<polyline>`.
- **États vides** : petite composition ASCII ou géométrique + une phrase + une action.

Règles : tout décor porte `aria-hidden="true"` ; aucune information n'est donnée par la seule illustration ; les animations décoratives respectent `prefers-reduced-motion`.

---

## 9. Accessibilité (RGAA / WCAG AA)

### 9.1 Cadre

- **RGAA 4.1.2** : version en vigueur, 106 critères en 13 thématiques, fondée sur WCAG 2.1 niveaux A et AA.
- **RGAA 5** : annoncé par la DINUM le 2 mars 2026 pour une publication avant fin 2026, aligné sur WCAG 2.2 ; parution effective non confirmée par mes recherches au 10/12/2026.
- **EN 301 549 v4.1.1** : publiée le 2 septembre 2026, référence web portée à WCAG 2.2 AA.
- **Loi européenne sur l'accessibilité** (directive 2019/882, applicable depuis le 28 juin 2025) : couvre les services de commerce électronique vendus aux consommateurs, donc en principe la vente de formations en ligne à des particuliers ; les microentreprises de services en sont exemptées. À faire valider juridiquement selon le statut de l'exploitant.
- Les écoles et organismes publics ou chargés d'une mission de service public sont soumis au RGAA : une plateforme en marque blanche qui leur est destinée doit pouvoir fournir une déclaration d'accessibilité.

Cible recommandée : **WCAG 2.2 niveau AA**, ce qui couvre le RGAA 4.1.2 et anticipe le RGAA 5.

### 9.2 Exigences qui pèsent sur le design

| Sujet | Exigence | Traduction dans le système de design |
|---|---|---|
| Contraste du texte (RGAA 3.2 ; WCAG 1.4.3) | 4,5:1 ; 3:1 pour le texte de 24 px ou de 18,5 px gras et plus | Jetons `encre`, `atténué`, `lien` validés sur les trois fonds ; contrôle automatique à l'enregistrement d'un thème d'école. |
| Contraste des composants et graphiques (RGAA 3.3 ; WCAG 1.4.11) | 3:1 pour bordures de champs, états, icônes porteuses de sens, barres de progression | Jeton `filet fort` pour les champs ; jeton `primaire-interface` plafonné en luminosité. |
| Information par la couleur seule (RGAA 3.1 ; WCAG 1.4.1) | Interdit | Réponse juste/fausse d'un quiz : icône + libellé + couleur. Liens soulignés dans le texte courant. Statuts avec libellé. |
| Focus visible (RGAA 10.7 ; WCAG 2.4.7) et non masqué (WCAG 2.4.11, nouveau en 2.2) | Indicateur visible, non recouvert par un en-tête collant | Anneau de 2 px + décalage de 2 px, contraste 3:1 ; `scroll-padding-top` égal à la hauteur de la barre collante. |
| Taille des cibles (WCAG 2.5.8, nouveau en 2.2) | 24x24 px au minimum, ou espacement équivalent | Viser 40–44 px pour les actions principales ; icônes d'action dans une zone de 32 px au moins. |
| Glisser-déposer (WCAG 2.5.7, nouveau en 2.2) | Alternative au pointeur simple | Réordonner les blocs d'un cours ou les réponses d'un quiz : boutons « monter / descendre » et raccourcis clavier en plus du glisser. |
| Authentification (WCAG 3.3.8, nouveau en 2.2) | Pas de test cognitif sans alternative | Connexion par fournisseur tiers, lien magique ou gestionnaire de mots de passe (collage autorisé) ; pas de captcha à énigme. |
| Saisie redondante (WCAG 3.3.7) et aide cohérente (3.2.6) | Ne pas redemander une information ; aide au même endroit | Inscription en plusieurs étapes pré-remplie ; lien d'aide fixe dans l'en-tête. |
| Zoom et redistribution (RGAA 10.4, 10.11 ; WCAG 1.4.4, 1.4.10) | 200 % sans perte ; pas de défilement horizontal à 320 px de large | Unités `rem`, grilles fluides ; lecteur de leçon en une colonne sur mobile ; tableaux et blocs de code défilables individuellement. |
| Espacement du texte (RGAA 10.12 ; WCAG 1.4.12) | Supporter interligne 1,5, espacement des paragraphes 2x, lettres 0,12 em, mots 0,16 em | Pas de hauteur fixe sur les conteneurs de texte. |
| Contenus au survol (RGAA 10.13 ; WCAG 1.4.13) | Révocables, survolables, persistants | Infobulles fermables par Échap, accessibles au focus. |
| Mouvement (RGAA 13.8 ; WCAG 2.2.2, 2.3.3) | Contrôle des contenus en mouvement | `prefers-reduced-motion` : transitions réduites à un fondu ; pas de lecture automatique ; confettis et curseur clignotant désactivés. |
| Limites de temps (RGAA 13.1 ; WCAG 2.2.1) | Ajustables | Quiz chronométrés : temps prolongeable ou désactivable par l'enseignant, avertissement avant expiration. |
| Multimédia (RGAA thème 4) | Sous-titres, transcription | Chaque vidéo de cours a un emplacement pour sous-titres et transcription ; le lecteur est utilisable au clavier. |
| Structure (RGAA 9.1, 12.6, 12.7) | Titres hiérarchisés, régions, lien d'évitement | Un `h1` par page, régions `header/nav/main/aside/footer`, lien « Aller au contenu ». |
| Formulaires (RGAA thème 11) | Étiquettes visibles, erreurs explicites, `autocomplete` | Étiquette au-dessus du champ ; message d'erreur textuel relié au champ ; pas de texte indicatif comme seule étiquette. |
| Scripts (RGAA 7.1, 7.3, 7.5) | Composants compatibles, clavier, messages d'état | Onglets, accordéons, modales, menus suivant les modèles ARIA ; résultats de quiz et enregistrements annoncés par `role="status"`. |
| Langue (RGAA 8.3, 8.7) | Langue de la page et des passages | `lang="fr"` ; `lang="en"` sur les termes et extraits anglais ; blocs de code marqués pour ne pas être prononcés comme du français. |

### 9.3 Points propres à une plateforme de cours d'informatique

- **Blocs de code** : contraste de chaque couleur de coloration ≥ 4,5:1 (vérifié pour la palette E) ; bouton « copier » avec nom accessible ; défilement horizontal au clavier (`tabindex="0"` + nom de région) ; numéros de ligne non sélectionnables.
- **Éditeur de code intégré** : la touche Tab doit pouvoir sortir de l'éditeur (Échap puis Tab) ; proposer une zone de texte simple en alternative.
- **Quiz** : groupes de boutons radio ou de cases natifs ; correction annoncée ; ne jamais dépendre du survol ; ordre de tabulation logique.
- **Progression** : `<progress>` ou `role="progressbar"` avec valeur textuelle (« 7 leçons sur 12 »).
- **Mode sombre** : ce n'est pas une mesure d'accessibilité en soi ; chaque thème doit passer les mêmes contrôles.
- **Préférences utilisateur** à offrir dans le compte : thème clair/sombre/système, taille du texte, fonte « lisibilité renforcée » (Atkinson Hyperlegible Next ou Lexend), réduction des animations, désactivation de la ludification.
- **Modes système** : tester `forced-colors: active` (Windows) — les bordures doivent exister même transparentes — et `prefers-contrast: more`.

### 9.4 Outillage

axe-core dans les tests de bout en bout sur les pages clés de chaque thème ; test clavier seul ; lecteur d'écran (NVDA ou VoiceOver) sur les parcours inscription, leçon, quiz, question à l'enseignant ; page « Accessibilité » avec déclaration et moyen de contact.

---

## 10. Marque blanche : rester beau quand la couleur, la fonte et le logo changent

### 10.1 Principes

1. **L'identité de base doit vivre sans couleur.** Si la plateforme est reconnaissable en niveaux de gris (échelle typographique, rythme, filets, rayons, composition), alors n'importe quelle couleur d'école s'y pose proprement. Les directions A, B et G satisfont ce critère ; D et F non.
2. **La couleur de marque est une entrée, pas un jeton.** On ne l'applique jamais directement à du texte ou à une bordure : on en dérive des rôles (remplissage, texte, interface, fond teinté), chacun avec sa contrainte de contraste.
3. **Peu d'entrées, beaucoup de dérivés.** Linear : base, accent, contraste. Ici : couleur primaire, (couleur secondaire facultative), fonte de titre, fonte de texte, rayon, logo, style de couverture.
4. **Les couleurs d'état ne sont pas de marque.** Succès, alerte et erreur restent fixes et vérifiés ; si la primaire de l'école est rouge, l'erreur se distingue par l'icône et le libellé.
5. **Liste fermée pour les fontes.** Une fonte arbitraire casse les métriques ; on propose 12 à 16 familles réglées une par une.
6. **Garde-fous à l'enregistrement.** L'administration calcule les contrastes du thème saisi, montre un aperçu clair/sombre et propose une correction automatique plutôt que de refuser.

### 10.2 Les couleurs réelles : ce qu'il faut supporter

Contraste de 34 couleurs primaires relevées (extrait ; blanc et noir pur comme texte posé dessus, seuil 4,5:1) :

| Couleur | OKLCH (L C H) | Blanc dessus | Texte à poser dessus | Variante « texte sur fond clair » dérivée |
|---|---|---|---|---|
| Polytech Montpellier `#003366` | 0,32 0,10 254 | 12,6 | blanc | inchangée |
| Sup de Vinci `#210051` | 0,23 0,13 291 | 17,7 | blanc | inchangée |
| MyDigitalSchool `#662483` | 0,41 0,16 313 | 9,8 | blanc | inchangée |
| Epitech `#013afb` | 0,49 0,28 264 | 7,0 | blanc | inchangée |
| Le Wagon `#670bff` | 0,51 0,29 286 | 6,8 | blanc | inchangée |
| Simplon `#ce0033` | 0,54 0,22 21 | 5,7 | blanc | inchangée |
| OpenClassrooms `#7451eb` | 0,56 0,22 288 | 5,1 | blanc | inchangée |
| Univ. Montpellier `#de2f49` | 0,59 0,21 19 | 4,56 | blanc (de justesse) | inchangée |
| **O'clock `#d93f41`** | 0,59 0,19 24 | **4,43** | noir pur (4,74) ; **ni blanc ni #111 (4,26)** | `#d73d40` |
| Wild Code School `#f7146b` | 0,63 0,25 8 | 3,99 | noir | `#e70162` |
| Ada Tech School `#e74c34` | 0,63 0,20 32 | 3,83 | noir | `#d73c24` |
| La Capsule `#f94a56` | 0,66 0,21 21 | 3,42 | noir | `#df2e41` |
| Digital Campus `#f87c56` | 0,72 0,16 38 | 2,62 | noir | `#c75029` |
| Ynov (rose) `#ff84ef` | 0,79 0,20 332 | 2,14 | noir | `#bc45af` |
| Studi `#ffca4a` | 0,86 0,15 86 | 1,52 | noir | `#967103` |
| ESGI (cyan) `#00eaff` | 0,86 0,15 206 | 1,48 | noir | `#04838f` |
| Epitech (vert) `#00ff97` | 0,88 0,22 156 | 1,33 | noir | `#05874e` |
| CESI `#fbe216` | 0,91 0,19 101 | 1,31 | noir | `#857707` |
| IPSSI `#bbff34` | 0,92 0,23 127 | 1,20 | noir | `#5c8204` |

Trois enseignements chiffrés :

- **La zone morte.** Le blanc atteint 4,5:1 si la luminance relative du fond est ≤ 0,183 ; le noir pur si elle est ≥ 0,175 : avec du noir pur, il y a toujours une solution. Avec une encre « presque noire », non : `#111111` exige ≥ 0,200, `#1C1A16` ≥ 0,222, une encre prune `#2A2440` ≥ 0,271. Entre 0,183 et ce seuil, rien ne passe. Les rouges de luminosité moyenne (O'clock, Université de Montpellier, Holberton) tombent exactement là. Donc : le texte posé sur la primaire est **noir pur ou blanc pur**, jamais l'encre du thème.
- **Un seuil unique de luminosité OKLCH ne suffit pas** pour choisir entre noir et blanc : la bascule se situe entre L 0,55 (verts) et L 0,61 (magentas). Utiliser `contrast-color()` (qui calcule la luminance WCAG) ou un calcul côté serveur à l'enregistrement.
- **Plafonds de luminosité sûrs, toutes teintes confondues** (balayage de tout le gamut sRGB) : une couleur de marque ramenée à **L ≤ 0,50** garde au moins 5,6:1 sur blanc, 5,25 sur papier `#FBF7EF`, 4,8 sur un fond teinté à L 0,95 ; à L ≤ 0,55 elle tombe à 4,5 sur blanc et sous le seuil ailleurs. En sombre, **L ≥ 0,72** garantit au moins 6,3:1 sur des fonds jusqu'à `#14122B` et 5,8 sur `#1D1A3B`.

### 10.3 Recette CSS testée

Testée dans Chromium 158 sur 20 couleurs de marque x 2 modes ; contrastes mesurés sur les couleurs réellement rendues : texte sur primaire 4,6 à 17,7 ; liens 5,0 à 17,7 ; pastilles 8,5 à 10,6 ; texte atténué 6,7 à 7,3 ; barre de progression et contour de bouton ≥ 3,1. **Aucun échec.** Voir `assets/theming-stress-test.html` et `.png`.

```css
[data-ecole] {
  /* entrées */
  --marque: #4f46e5;                 /* seule valeur saisie par l'école */

  /* remplissages */
  --primaire: var(--marque);
  --sur-primaire: contrast-color(var(--primaire));            /* noir ou blanc pur */
  --primaire-survol: oklch(from var(--primaire) calc(l - 0.05) c h);

  /* la marque comme TEXTE et comme INTERFACE : luminosité plafonnée */
  --primaire-texte: oklch(from var(--marque) min(l, 0.50) c h);      /* liens, boutons fantômes */
  --primaire-interface: oklch(from var(--marque) min(l, 0.62) c h);  /* barres, contours, anneaux : 3:1 */

  /* fonds teintés */
  --primaire-doux: oklch(from var(--marque) 0.955 min(c, 0.035) h);
  --sur-primaire-doux: oklch(from var(--marque) 0.36 min(c, 0.12) h);

  /* neutres légèrement teintés par la marque */
  --fond: oklch(from var(--marque) 0.985 0.004 h);
  --surface: #fff;
  --encre: oklch(from var(--marque) 0.21 0.015 h);
  --attenue: oklch(from var(--marque) 0.47 0.02 h);
  --filet: oklch(from var(--marque) 0.90 0.008 h);
}

[data-ecole][data-mode="sombre"] {
  --primaire: oklch(from var(--marque) max(l, 0.60) c h);    /* une marine ou un violet profond disparaîtraient */
  --primaire-texte: oklch(from var(--marque) max(l, 0.74) min(c, 0.17) h);
  --primaire-interface: oklch(from var(--marque) max(l, 0.62) c h);
  --primaire-doux: oklch(from var(--marque) 0.27 min(c, 0.06) h);
  --sur-primaire-doux: oklch(from var(--marque) 0.88 min(c, 0.08) h);
  --fond: oklch(from var(--marque) 0.16 0.012 h);
  --surface: oklch(from var(--marque) 0.205 0.014 h);
  --encre: oklch(from var(--marque) 0.93 0.008 h);
  --attenue: oklch(from var(--marque) 0.72 0.02 h);
  --filet: oklch(from var(--marque) 0.30 0.014 h);
}

.bouton-principal {
  background: var(--primaire);
  color: var(--sur-primaire);
  box-shadow: inset 0 0 0 1.5px var(--primaire-interface);   /* garde un contour visible si la marque est très claire */
}
```

Ce que le test a révélé avant correction :

- Sans le contour interne, un bouton jaune, lime ou cyan sur surface blanche n'a que 1,2 à 2,6:1 avec son fond (7 cas sur 20 en clair). Le texte reste lisible, mais le bouton ne se détache pas : l'anneau `--primaire-interface` règle le problème sans dénaturer la couleur.
- En sombre, une primaire très foncée (Polytech `#003366`, Sup de Vinci `#210051`, MyDigitalSchool, Epitech, Le Wagon) se confond avec la surface (1,0 à 2,6:1) : il faut relever sa luminosité à 0,60 au moins.
- Les neutres teintés par un rouge virent au brun en sombre. Prévoir une option « neutres purs » (chroma 0) ou réduire la chroma des neutres pour les teintes chaudes.
- Pour un rouge moyen comme O'clock, `contrast-color()` choisit le noir : conforme (4,7:1), mais les chartes de ces écoles utilisent du blanc. Proposer dans l'administration un bouton « ajuster pour du texte blanc » qui assombrit la primaire de quelques points (`#d93f41` → `#d73d40` suffit).

Compatibilité : `contrast-color()` est Baseline depuis avril 2026 seulement. Pour les navigateurs antérieurs, calculer `--sur-primaire` côté serveur à l'enregistrement du thème et l'écrire en dur, puis laisser le CSS le surcharger sous `@supports (color: contrast-color(red))`. La syntaxe de couleur relative (`oklch(from …)`) est disponible dans les trois moteurs depuis 2024 (à vérifier pour le parc visé) ; la même stratégie de valeurs précalculées sert de repli. Limites de `contrast-color()` rappelées par Smashing Magazine : sortie noir ou blanc uniquement, entrée en couleur unie (pas de dégradé), pas de transition douce, garantit AA mais pas AAA pour les luminances entre 10 % et 30 %.

### 10.4 Architecture des jetons

Trois couches :

1. **Primitives** — échelles neutres et de marque générées (jamais référencées par les composants).
2. **Sémantiques** — `fond`, `surface`, `encre`, `atténué`, `primaire`, `sur-primaire`, `primaire-texte`, `filet`, `rayon-contrôle`, `rayon-carte`, `fonte-titre`, `fonte-texte`, `fonte-mono`, `ombre-signature`… Les thèmes d'école et le mode sombre ne redéfinissent que cette couche.
3. **Composants** — `bouton-fond`, `carte-bordure`… qui pointent vers la couche sémantique et ne sont touchés que pour les préréglages de style complets.

Les thèmes se posent sur un attribut (`data-ecole="…"`, `data-mode="…"`) à n'importe quel niveau du DOM : une page de catalogue peut afficher côte à côte des cartes de cours aux couleurs de deux écoles, et un même cours partagé entre deux écoles change d'habillage selon le contexte d'accès sans être dupliqué.

### 10.5 Ce qui est personnalisable, et jusqu'où

| Niveau | Entrées | Effet |
|---|---|---|
| 1 — Accent | Couleur primaire, logo, nom | Boutons, liens, progression, couvertures génératives et neutres légèrement teintés. Suffit à la plupart des écoles. |
| 2 — Identité | + fonte de titre et de texte (liste fermée), rayon (net 2 px / doux 10 px / pilule), couleur secondaire, style de couverture | L'espace ressemble au site de l'école. |
| 3 — Préréglage | Choix d'une direction complète (Atelier, Bloc, Terminal, Récré, Grille, Pixel) | Change aussi bordures, ombres, densité et motifs. |

Ce qui ne change jamais : l'échelle d'espacement, la grille, la structure des pages, les couleurs d'état, le comportement du focus, la fonte mono des blocs de code (pour garantir l'alignement et la couverture de glyphes).

### 10.6 Fontes en marque blanche

- Liste fermée couvrant les écoles relevées : Fraunces, Newsreader, Instrument Serif, Bricolage Grotesque, Hanken Grotesk, Space Grotesk, Archivo, Inter, Geist, DM Sans, Onest, Plus Jakarta Sans, Manrope, Poppins, Lexend, Nunito, Sora, Oswald (titres en capitales), Merriweather, IBM Plex Sans, Atkinson Hyperlegible Next.
- Par fonte, une fiche de réglages : graisse de titre, interlettrage de titre, facteur de taille, hauteur de ligne. Exemple : Oswald et Anton demandent des capitales et un interlettrage positif ; Instrument Serif une taille majorée de 15 à 20 % ; Poppins un interlettrage de titre de −0,02 em et une graisse 600 plutôt que 700.
- `font-size-adjust` pour égaliser la hauteur d'x apparente entre familles et limiter les sauts de mise en page.
- Chargement : seules les fontes du thème actif sont demandées (une feuille `@font-face` par thème).

### 10.7 Logo

- Zone de logo à hauteur fixe (28–32 px dans la barre, 40–48 px sur la page de connexion), largeur libre jusqu'à environ 180 px, `object-fit: contain`.
- Demander un SVG et, si possible, une variante pour fond sombre ; à défaut, poser le logo sur une pastille claire en mode sombre plutôt que de l'inverser automatiquement.
- Ne jamais poser le logo sur la couleur primaire de l'école (souvent la couleur du logo lui-même) : toujours sur `surface` ou `fond`.
- Mention de co-marquage discrète (« propulsé par … ») en pied de page, désactivable.
- Favicon et image de partage générés à partir du logo ou, à défaut, des initiales sur aplat primaire avec `sur-primaire`.

### 10.8 Contrôles à l'enregistrement d'un thème

1. `sur-primaire` sur `primaire` ≥ 4,5:1 (toujours vrai avec noir ou blanc pur).
2. `primaire-texte` sur `fond`, `surface` et `primaire-doux` ≥ 4,5:1.
3. `primaire-interface` sur `surface` ≥ 3:1.
4. Distance suffisante entre la primaire et les couleurs d'état (si la primaire est rouge ou verte : avertissement et renforcement des icônes d'état).
5. Aperçu en direct clair et sombre sur quatre écrans types : catalogue, leçon, quiz, tableau de bord.
6. Simulation des déficiences de vision des couleurs sur l'aperçu.

---

## 11. Motifs d'interface pour une plateforme de formation

Tirés des relevés, des écrans étiquetés par Mobbin (Brilliant, Duolingo, Codecademy, Skillshare, MasterClass, Kajabi) et des tendances de tableaux de bord 2026.

**Vitrine et catalogue**

- Promesse en une phrase, action principale unique, essai sans compte d'une vraie leçon.
- Catalogue filtrable (domaine, niveau, durée, école), cartes à filet 1 px : couverture générative, titre, niveau, durée, nombre de leçons, progression si connecté.
- Parcours présentés comme une feuille de route (nœuds reliés ou liste numérotée avec prérequis), pas comme une simple grille.
- Fiche de cours : résumé en tête (durée, niveau, prérequis, compétences), programme en accordéon, questions fréquentes, enseignants.

**Espace étudiant**

- Accueil bento : « reprendre où j'en étais » en grand panneau, progression par parcours, prochaines échéances, activité des sept derniers jours, questions en attente de réponse.
- Lecteur de leçon en trois zones : plan repliable à gauche, contenu au centre (mesure limitée), panneau droit à onglets (questions, notes, ressources). Barre de progression fine en haut, boutons précédent/suivant fixes en bas.
- Blocs de leçon typés : texte, code (copiable, exécutable si possible), encadré « à retenir », avertissement, exercice, quiz en ligne, vidéo avec transcription, schéma.
- Quiz : une question par écran sur mobile, retour immédiat avec explication, récapitulatif final en style « rapport de tests », possibilité de rejouer les erreurs.
- Questions : bouton « poser une question » ancré au bloc concerné, choix public ou privé explicite avant l'envoi, fil de réponses, marquage « résolu », questions fréquentes épinglées par l'enseignant en tête de leçon.
- Ludification optionnelle : série de jours, objectifs hebdomadaires, badges ; désactivable.

**Espace enseignant**

- Éditeur de cours par blocs : insertion par `/` ou bouton « + », réordonnancement au glisser **et** au clavier, aperçu étudiant en un clic, enregistrement automatique avec indicateur d'état.
- Arborescence parcours → cours → chapitres → leçons en barre latérale, réorganisable.
- Générateur de quiz assisté en tiroir : consigne et paramètres (niveau, nombre, type), propositions sous forme de cartes acceptables, modifiables ou régénérables une par une, historique des itérations ; rien n'est publié sans validation.
- Boîte de questions des étudiants avec filtres (cours, non résolues, privées), réponse en panneau latéral, conversion d'une réponse en entrée de foire aux questions.
- Statistiques sobres : taux d'achèvement par leçon, questions les plus ratées d'un quiz, temps médian.

**Espace administration**

- Tableaux denses et filtrables (utilisateurs, inscriptions, cours), détail en panneau latéral, actions groupées, export.
- Gestion des écoles : thème (section 10) avec aperçu en direct et contrôles de contraste, affectation de parcours, cours partagés.
- Journal d'activité et états du système en page d'accueil.

**Transversal**

- Palette de commandes Ctrl/Cmd+K ; raccourcis affichés en mono.
- États vides, de chargement (squelettes) et d'erreur dessinés pour chaque écran.
- Notifications discrètes, regroupées, annoncées aux lecteurs d'écran.
- Mobile : barre d'onglets basse pour l'étudiant (Accueil, Cours, Questions, Profil), tiroir pour le plan de la leçon.

---

## 12. Mouvement et CSS moderne

| Fonction | Usage | Disponibilité |
|---|---|---|
| `oklch()`, `color-mix()`, couleurs relatives, `light-dark()` | Moteur de thème | Testé dans Chromium 158 ; présents dans les trois moteurs depuis 2023–2024 (à vérifier pour le parc visé) |
| `contrast-color()` | Texte sur primaire | Baseline nouvellement disponible depuis avril 2026 (Chrome 147, Firefox 146, Safari 26) : prévoir un repli précalculé |
| Requêtes de conteneur, `:has()`, imbrication, `@layer` | Composants autonomes, thèmes en couches | Largement disponibles |
| `text-wrap: balance / pretty` | Titres et paragraphes | Amélioration progressive |
| Transitions de vue | Passage catalogue → fiche, leçon → leçon suivante | Amélioration progressive ; désactiver avec `prefers-reduced-motion` |
| Animations pilotées par le défilement | Barre de progression de lecture, apparition des sections | Amélioration progressive (support inégal selon les navigateurs, à vérifier) |
| `@starting-style`, `popover`, `<dialog>` | Entrées animées, menus et modales sans bibliothèque | Largement disponibles |
| Positionnement par ancre | Infobulles, menus contextuels | À vérifier ; repli par positionnement classique |
| `corner-shape` | Coins biseautés ou « squircle » (styles Pixel et Terminal) | Présent dans Chromium 158 ; amélioration progressive uniquement |
| `font-size-adjust` | Changement de fonte par école | Disponible dans les trois moteurs (à vérifier) |

Principes de mouvement : durées de 120 à 240 ms, une courbe d'accélération unique par thème, mouvement seulement pour expliquer un changement d'état (ouverture, validation, déplacement), un seul effet d'entrée remarquable par page, aucune animation en boucle hors indicateur de chargement, tout réduit à un fondu sous `prefers-reduced-motion: reduce`.

---

## 13. Recommandation

### DA par défaut : « Atelier technique »

Combinaison de la direction A (éditorial, papier) avec deux emprunts ciblés.

- **Neutres** : papier chaud `#FBF7EF`, surfaces blanches, encre `#1C1A16`, filets fins (palette A).
- **Typographie** : Fraunces en titres (graisse 520–600, `SOFT` 30–50, −0,02 em), Hanken Grotesk en texte et interface, Geist Mono ou JetBrains Mono complet auto-hébergé pour le code et les métadonnées (ligatures désactivées).
- **Geste signature** : ombre dure de 3 px et bordure d'encre sur le bouton principal et les cartes de cours (emprunt à la direction B) ; tout le reste en filets de 1 px sans ombre.
- **Couvertures de cours génératives** en SVG, teintées par la primaire du contexte (section 8).
- **Tableaux de bord** en bento ; **lecteur de leçon** disponible en thème sombre « IDE » (palette E) partageant les mêmes jetons.
- **Primaire par défaut** : terre cuite `#B4411A` avec un bleu encre `#1F4E79` en secondaire — volontairement loin de l'indigo et du violet omniprésents (OpenClassrooms, Le Wagon, Ironhack, Mimo, Exercism, Hyperskill, Alyra).

Pourquoi ce choix : c'est la direction la moins vue parmi les plateformes de code (11 pages à titres serif sur 79) tout en étant celle des références les plus soignées ; elle est excellente en lecture longue, peu coûteuse à produire sans images, et son identité repose sur la typographie et les neutres, donc elle encaisse n'importe quelle couleur d'école (vérifié sur 20 marques).

### Maquettes alternatives à produire

1. **Bloc** (néo-brutalisme doux) — Bricolage Grotesque + DM Sans + Space Mono, crème, jaune, bordures 2 px. La plus énergique, pour bootcamps.
2. **Terminal** (sombre IDE) — JetBrains Mono en titres + IBM Plex Sans, vert sur nuit. Pour les parcours avancés et les écoles de cybersécurité (registre d'IPSSI et de l'ESGI).
3. **Récré** (pastel ludique sobre) — Gabarito + Figtree + Fira Code, panneaux pastel, bouton enfonçable. Pour l'initiation et la reconversion.
4. En option, comme préréglages légers : **Grille** (Inter Tight + Inter + IBM Plex Mono, noir/blanc, un accent) et **Pixel** en accents seulement (Geist Pixel ou Silkscreen pour les étiquettes).

Chaque maquette doit montrer les mêmes quatre écrans (catalogue, leçon, quiz, tableau de bord étudiant) en clair et en sombre, puis les mêmes écrans avec trois marques d'école de test couvrant les cas limites : une marine (`#003366`), un rouge moyen (`#d93f41`), un jaune (`#fbe216`).

### Ce qui reste à trancher ou à vérifier

- Statut de publication du RGAA 5 et qualification juridique de l'exploitant au regard de la loi européenne sur l'accessibilité.
- Support exact, navigateur par navigateur, des fonctions CSS marquées « à vérifier ».
- Tests avec de vrais utilisateurs et un lecteur d'écran : rien dans ce document ne les remplace.
- Les palettes ont été vérifiées par le calcul (WCAG 2.x) ; l'harmonie visuelle des huit palettes n'a pas été maquettée écran par écran, seulement la recette de thème et les spécimens typographiques.

---

## 14. Sources

**Tendances**

- Webflow, « 8 web design trends to watch in 2026 » — https://webflow.com/blog/web-design-trends-2026
- Bubble, « Web Design Trends 2026: What's In, What's Out » — https://bubble.io/blog/web-design-trends/
- daisyUI Trends, « 18 UI design trends for 2026 » — https://trends.daisyui.com/ui-design-trends-2026/
- SaaSFrame, « 10 SaaS landing page trends for 2026 » — https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples
- dev.to (thekitbase), « SaaS dashboard design trends in 2026 » — https://dev.to/thekitbase/saas-dashboard-design-trends-in-2026-with-examples-121m
- Nielsen Norman Group, « Neobrutalism » — https://www.nngroup.com/articles/neobrutalism/
- DesignRush, tendances web 2026 — https://www.designrush.com/agency/website-design-development/trends/web-design-trends
- Creative Bloq, tendances typographiques 2026 — https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026
- Pantone 2027 « Aqua Splash » (presse) — https://hospitalitydesign.com/news/pantone-2027-color-of-the-year-aqua-splash/645362 ; Pantone 2026 « Cloud Dancer » — https://www.dezeen.com/2025/12/04/lofty-white-cloud-dancer-pantone-colour-of-the-year-2026/

**Typographie**

- Catalogue Google Fonts (métadonnées) — https://fonts.google.com/metadata/fonts
- Made Good Designs, « Best new Google Fonts of 2026 » — https://madegooddesigns.com/best-new-google-fonts-2026/
- Muzli, « Best free Google Fonts for 2026 » — https://muz.li/blog/best-free-google-fonts-for-2026/
- Fontsource (sous-ensembles JetBrains Mono) — https://cdn.jsdelivr.net/npm/@fontsource-variable/jetbrains-mono/index.css

**Couleur et thèmes**

- Linear, « How we redesigned the Linear UI » — https://linear.app/now/how-we-redesigned-the-linear-ui
- Smashing Magazine, « Building self-correcting color systems with contrast-color() » (mai 2026) — https://smashingmagazine.com/2026/05/building-self-correcting-color-systems-contrast-color
- web.dev, « New to the web platform in April » (2026) — https://web.dev/blog/web-platform-04-2026
- Radix Colors, palette personnalisée — https://www.radix-ui.com/colors/custom
- tweakcn, éditeur de thèmes — https://tweakcn.com/

**Accessibilité**

- W3C, « What's new in WCAG 2.2 » — https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- WCAG 2.2, traduction française — https://www.w3.org/Translations/WCAG22-fr-20250317/
- RGAA 4.1.2 — https://accessibilite.numerique.gouv.fr/
- Blog du Modérateur, « ce qui va changer avec la version 5 du RGAA » — https://www.blogdumoderateur.com/accessibilite-numerique-version-5-rgaa/
- Deque, « EN 301 549 v4.1.1 is final » — https://www.deque.com/fr/blog/en-301-549-v4-1-1-is-final-what-changed-what-it-means-and-what-you-should-do/

**Galeries**

- Mobbin (Education) — https://mobbin.com/explore/web/app-categories/education
- One Page Love (Online course) — https://onepagelove.com/tag/course
- Dark Mode Design — https://www.dark.design/
- Land-book — https://land-book.com/
- Bento Grids — https://bentogrids.com/
- Godly — https://godly.website/
- Refero — https://refero.design/
- Dribbble (LMS dashboard) — https://dribbble.com/search/lms-dashboard
- Behance (e-learning platform UI) — https://www.behance.net/search/projects/e-learning%20platform%20ui

**Sites relevés** : liste complète avec valeurs dans `assets/releves-css-sites.json`.
