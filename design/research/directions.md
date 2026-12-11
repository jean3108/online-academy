# Directions artistiques — Online Academy

Cinq propositions nettement distinctes pour une plateforme de formation en ligne en informatique, en français
(nom de travail « Online Academy »). Rédigé le 11/12/2026 à partir de la veille :
[`inspirations-sites.md`](./inspirations-sites.md) (23 sites, captures dans `screenshots/`) et
[`tendances-2026.md`](./tendances-2026.md) (79 pages relevées, spécimens typographiques et test de thèmes dans `assets/`).

Contraintes tenues par les cinq directions : lecture longue avec du code, contrastes AA, mode clair **et** sombre,
marque blanche (une école change primaire, accent, fontes, rayon, logo), fontes Google Fonts libres uniquement,
aucune image externe (tout décor en SVG ou CSS).

Chaque direction est un **jeu de valeurs pour les jetons existants** (`src/lib/theme/types.ts`) : aucune ne demande
de composant propre. Les maquettes peuvent donc être de simples thèmes d'un même gabarit HTML.

---

## 0. Vue d'ensemble

| | 1. Atelier | 2. Terminal | 3. Récré | 4. Grille | 5. Bloc |
|---|---|---|---|---|---|
| **Slug** | `atelier` | `terminal` | `recre` | `grille` | `bloc` |
| **Registre** | Éditorial imprimé, chaleureux | IDE sombre, technique | Ludique, gamifié sobre | Suisse, minimaliste | Néo-brutalisme doux |
| **En une phrase** | Un beau manuel d'informatique devenu interactif | On apprend dans l'outil qu'on utilisera | Progresser comme dans un jeu bien conçu | Une grille, du noir, du blanc, un seul rouge | L'énergie d'une affiche sérigraphiée |
| **Mode de référence** | Clair | Sombre | Clair | Clair | Clair |
| **Fond clair / sombre** | Papier `#FBF7EF` / `#16130F` | Listing `#F4F6F3` / nuit `#0B0E14` | Blanc chaud `#FFFCF7` / prune `#17142A` | Blanc `#FFFFFF` / `#0C0C0C` | Crème `#FFF6E5` / `#16140F` |
| **Primaire (clair)** | Terre cuite `#B4411A` | Vert `#0A6E4A` (sombre : `#3DDC97`) | Violet `#6B4DF5` | Encre `#0A0A0A` | Bleu outremer `#1B36D6` |
| **Accent (clair)** | Bleu encre `#1F4E79` | Ambre `#8F5200` (sombre : `#FFB454`) | Pêche `#FF8A5B` | Rouge signal `#D21E08` | Jaune `#FFD23F` |
| **Titres** | Fraunces (serif variable) | JetBrains Mono | Gabarito | Inter Tight | Bricolage Grotesque |
| **Texte** | Hanken Grotesk | IBM Plex Sans | Figtree | Inter | DM Sans |
| **Mono** | JetBrains Mono | JetBrains Mono | Fira Code | IBM Plex Mono | Space Mono |
| **Rayons (sm / md / lg)** | 4 / 8 / 12 px | 2 / 4 / 6 px | 10 / 16 / 24 px | 0 / 0 / 0 px | 6 / 10 / 14 px |
| **Bordures et ombres** | Filets 1 px ; ombre dure 3 px sur le seul geste principal | Filets 1 px ; aucune ombre | Bordure 2 px ; ombre verticale `0 4px 0` (bouton enfonçable) | Filets pleins ; aucune ombre | Bordure d'encre 2 px ; ombre dure 4 px |
| **Illustration** | Glyphes géants, hachures de gravure, grain de papier | Art ASCII, caractères de boîte, tramage | Formes en aplat, mascotte géométrique | Aucune : typographie et formes primaires | Aplats cernés, trames demi-teinte, autocollants |
| **Public naturel** | Tous ; supérieur et formation continue | Développeurs, parcours avancés, cybersécurité | Débutants, initiation, reconversion | Écoles d'ingénieurs, université, entreprises | Étudiants, bootcamps |

**Test du niveau de gris.** Chaque direction reste reconnaissable sans sa couleur, ce qui conditionne la tenue en
marque blanche : Atelier par le serif et le papier, Terminal par la voix mono et les invites, Récré par les rayons
et le relief vertical, Grille par l'absence de rayon et les numéros géants, Bloc par la bordure d'encre et l'ombre dure.

---

## 1. Socle commun aux cinq directions

Ce qui suit ne varie pas : c'est ce qui permet de passer d'une direction à l'autre (ou à la marque d'une école)
en ne changeant que des jetons.

**Jetons.** Les palettes ci-dessous reprennent exactement les noms de `COLOR_TOKENS`, `SHAPE_TOKENS` et
`FONT_TOKENS`. Correspondance des rôles : `bg` (page), `bg-subtle` (zones en creux, blocs de code clairs),
`surface` (cartes), `surface-2` (surface imbriquée, survol), `border` (filet décoratif), `border-strong`
(bordure de champ et de composant, au moins 3:1), `text` / `text-muted` / `text-subtle` (encre, secondaire,
tertiaire : les trois passent 4,5:1 sur `bg`, `bg-subtle`, `surface` et `surface-2`), `primary` + `primary-fg`,
`primary-soft` (fond teinté), `accent` + `accent-fg`, états, `ring` (focus).

**Lecture longue.** Corps de leçon à 18 px, interligne 1,6 à 1,7, mesure `max-width: 68ch`, colonne d'environ
720 px avec sommaire collant ; `text-wrap: balance` sur les titres, `pretty` sur les paragraphes ;
`hyphens: auto` avec `lang="fr"` ; chiffres tabulaires pour durées, notes et compteurs. Titres resserrés
(−0,02 à −0,035 em au-dessus de 32 px).

**Code.** Ligatures désactivées dans tous les blocs (`font-variant-ligatures: none`) : un débutant doit voir `!=`
et `->` tels qu'il les tape. Fonte mono **auto-hébergée en entier** : les sous-ensembles latins de Google Fonts
n'ont ni flèches, ni `≤ ≠`, ni (pour JetBrains Mono et Space Mono) les caractères de boîte, ce qui casse
l'alignement des arbres de fichiers. Chaque direction fournit cinq couleurs syntaxiques vérifiées à 4,5:1 sur
son fond de code. Les métadonnées (durée, niveau, numéro de leçon, raccourcis) sont en mono 12–13 px : c'est le
marqueur « informatique » commun, sans illustration.

**Accessibilité.** Cible WCAG 2.2 AA (RGAA 4.1.2). Focus toujours visible : anneau `ring` de 2 à 3 px avec
décalage de 2 px, jamais remplacé par une ombre décorative. Cibles d'au moins 24 px. Aucun état donné par la
seule couleur (icône + libellé pour succès, alerte, erreur). Animations de 120 à 240 ms, réduites à un fondu sous
`prefers-reduced-motion`. Clair et sombre à égalité, sans flash au chargement.

**Illustration.** Aucune image externe, aucun émoji. Couvertures de cours **génératives** : une fonction
déterministe `couverture(slug, domaine, thème)` produit un SVG dont la graine vient du slug et les couleurs des
jetons ; chaque direction ne fait que choisir sa famille de motifs. Icônes : `lucide-react`, `currentColor`.
Tout décor porte `aria-hidden="true"`.

**Marque blanche.** Trois niveaux : (1) primaire + logo, (2) + accent, fontes (liste fermée), rayon,
(3) préréglage complet, c'est-à-dire l'une des cinq directions. Règles valables partout :

- le texte posé sur la primaire est noir pur ou blanc pur, calculé (`contrast-color()` ou calcul serveur), jamais
  l'encre du thème ;
- les couleurs d'état ne sont jamais celles de l'école ;
- le logo se pose sur `surface` ou `bg`, jamais sur la primaire ; variante sombre demandée, sinon pastille claire ;
- point de vigilance sur le contrat actuel : `text-primary` sert de couleur de texte (liens, pastilles
  `bg-primary-soft text-primary`). Les cinq primaires par défaut passent 4,5:1 dans cet usage, mais une couleur
  d'école claire (jaune, cyan, lime) ne le peut pas. Prévoir à l'enregistrement du thème une dérivation
  (luminosité OKLCH plafonnée à 0,50 en clair, relevée à 0,72 en sombre), soit dans un jeton supplémentaire
  rétro-compatible, soit en stockant la primaire corrigée et la couleur brute à part pour les aplats.

**Contrastes.** Toutes les paires annoncées ont été calculées par script (formule WCAG 2.x) : 0 échec sur les
cinq directions x deux modes (résultats en annexe A). Les modes sombres d'Atelier, Récré, Grille et Bloc et le
mode clair de Terminal sont des propositions nouvelles, vérifiées par le calcul mais pas encore jugées à l'œil :
c'est l'objet des maquettes.

---

## 2. Direction 1 — Atelier (`atelier`)

**Éditorial imprimé, chaleureux.**

### Intention

Un beau manuel d'informatique devenu interactif. Papier chaud, serif de caractère, filets fins, marges généreuses :
la couleur est rare, donc elle compte. On vient ici pour lire longtemps et comprendre, pas pour faire défiler.
C'est la direction la moins vue parmi les plateformes de code (11 pages à titres serif sur 79 relevées) et celle
des références les plus soignées (Grafikart, Maven, Josh W. Comeau pour la colonne de lecture).

### Ambiance

Posé, cultivé, artisanal, rassurant. Maison d'édition technique plutôt que start-up. Vouvoiement naturel.

### Palette

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `bg` | Fond de page | `#FBF7EF` | `#16130F` |
| `bg-subtle` | Zones en creux | `#F3ECDD` | `#100E0B` |
| `surface` | Cartes | `#FFFFFF` | `#211D18` |
| `surface-2` | Surface imbriquée | `#F8F2E6` | `#2A251F` |
| `border` | Filet | `#DDD3BE` | `#3A332A` |
| `border-strong` | Bordure de composant | `#8C8371` | `#857A68` |
| `text` | Encre | `#1C1A16` | `#F1EADC` |
| `text-muted` | Texte secondaire | `#5F5A4F` | `#B5AB99` |
| `text-subtle` | Texte tertiaire | `#6E685B` | `#9A917F` |
| `primary` | Primaire | `#B4411A` | `#F0875A` |
| `primary-hover` | Primaire au survol | `#9A3412` | `#F59A72` |
| `primary-fg` | Texte sur primaire | `#FFFFFF` | `#1A0E08` |
| `primary-soft` | Fond teinté primaire | `#F8E4D8` | `#3B2217` |
| `accent` | Accent | `#1F4E79` | `#8DB8E0` |
| `accent-fg` | Texte sur accent | `#FFFFFF` | `#0E1B28` |
| `accent-soft` | Fond teinté accent | `#DFE9F3` | `#1B2B3B` |
| `success / success-soft` | Succès | `#1E6B46` / `#DCEFE3` | `#6FCF9B` / `#16301F` |
| `warning / warning-soft` | Alerte | `#8A5A00` / `#F8EBC8` | `#E5B45A` / `#33270F` |
| `danger / danger-soft` | Erreur | `#A8123A` / `#FBDFE5` | `#FF8FA8` / `#3D1722` |
| `info / info-soft` | Information | `#1F4E79` / `#DFE9F3` | `#8DB8E0` / `#1B2B3B` |
| `ring` | Anneau de focus | `#1F4E79` | `#8DB8E0` |

Coloration syntaxique — clair : fond `#F3ECDD`, mot-clé `#9A3412`, chaîne `#1E6B46`, fonction `#1F4E79`, nombre `#7A4F00`, commentaire `#6B6558`. Sombre : fond `#100E0B`, mot-clé `#F0875A`, chaîne `#8FCFA8`, fonction `#8DB8E0`, nombre `#E5B45A`, commentaire `#9A917F`.

La terre cuite et le bleu encre sont volontairement loin de l'indigo ambiant. L'anneau de focus est bleu encre,
distinct de la primaire. L'erreur est un carmin froid pour ne pas se confondre avec la terre cuite.

### Typographie

| Rôle | Fonte | Réglages |
|---|---|---|
| `font-display` | **Fraunces** (variable : `wght`, `opsz`, `SOFT`, italique) | Graisse 560, `SOFT` 50, taille optique automatique, −0,02 em ; italique pour un mot d'emphase par titre ; jamais sous 20 px |
| `font-body` | **Hanken Grotesk** (variable, italique) | 400 / 500 / 600 / 700 ; interface 16 px, leçon 18 px / 1,65 |
| `font-mono` | **JetBrains Mono** (variable, italique) | Code 15 px ; métadonnées 12 px en capitales, +0,06 em |

Chargement indicatif : `Fraunces:ital,opsz,wght,SOFT@0,9..144,400..700,0..100;1,9..144,400..700,0..100`,
`Hanken Grotesk:ital,wght@0,400..700;1,400..700`, `JetBrains Mono:ital,wght@0,400..700;1,400..700`.

### Formes

- Rayons : `radius-sm` 4 px, `radius` 8 px, `radius-lg` 12 px.
- Filets de 1 px partout ; double filet sous les titres de section.
- Ombres : `shadow-sm` = `0 1px 0 var(--border)` ; `shadow` = `3px 3px 0 var(--text)` (ombre dure, réservée au
  bouton principal et aux cartes de cours) ; `shadow-lg` = `0 18px 40px -18px rgb(28 26 22 / 0.30)` (menus et modales).

### Illustration

Couvertures typographiques : un glyphe géant du domaine (`{}`, `</>`, `λ`, `#`, `$_`) en Fraunces, rogné par le
cadre, sur aplat teinté par la primaire, avec hachures de gravure (`repeating-linear-gradient`). Grain de papier
en `feTurbulence` à 4–6 % d'opacité sur les sections. Schémas en « planche technique » : traits de 1,5 px,
légendes en mono.

### Détails signature

- Lettrine (ou grand numéro de chapitre en Fraunces) en tête de leçon.
- Sommaire de cours composé comme une table des matières de livre : numéro en mono, titre, points de conduite, durée.
- Encadrés typés (« À retenir », « Attention », « Pour aller plus loin ») en notes de marge sur grand écran, avec filet gauche épais.
- Un mot du titre d'accueil surligné au feutre (`accent-soft` ou `primary-soft`, légèrement incliné).
- Folio en pied de leçon, comme un bas de page : « Module 2 · Leçon 4 sur 12 · 12 min ».
- Ombre dure de 3 px et bordure d'encre sur le bouton principal et les cartes de cours, rien d'autre.

### Écrans clés

- **Accueil** : grand titre serif sur papier, une phrase, un bouton ; à droite, une vraie leçon ouverte (pas d'image).
- **Fiche cours** : ligne de faits en mono, sommaire en table des matières, carte d'action collante.
- **Lecteur de leçon** : colonne de 68 caractères, notes de marge, code sur fond `bg-subtle` (ou bloc sombre au choix de l'étudiant).
- **Quiz** : feuille d'exercices numérotée, cases carrées, correction annotée en marge.
- **Tableau de bord** : bento sobre à filets ; « Reprendre » en grande carte à ombre dure.

### Marque blanche

Très bonne tenue : l'identité est dans le serif, le papier et les filets. Une marine s'y fond comme une encre ;
un jaune fonctionne grâce à la bordure d'encre du bouton. Si l'école choisit une sans-serif en titre, la
direction perd de son caractère mais reste cohérente (papier + filets + mono).

### Risques et parades

- Serif fin en petit corps : Fraunces réservée aux titres de 20 px et plus.
- Esperluette décorative de Fraunces dans les titres de cours (« Algorithmes & structures ») : à surveiller, ou écrire « et ».
- Registre sage, qui peut sembler scolaire aux plus jeunes : compensé par le mono des métadonnées, le code très présent et l'ombre dure.
- Terre cuite proche du rouge d'erreur : erreur en carmin froid, toujours avec icône et libellé.
- Neutres chauds qui brunissent avec une primaire rouge en sombre : option « neutres purs » pour les thèmes d'école.

---

## 3. Direction 2 — Terminal (`terminal`)

**IDE sombre, technique.**

### Intention

La plateforme est un éditeur de code : on apprend dans l'outil qu'on utilisera. Sombre par défaut, le monospace
comme voix, un vert phosphore tempéré, des filets de 1 px et aucune ombre. Tout ce qui est décoratif est fait de
caractères. Références : Execute Program (mono comme identité), Boot.dev et Codecademy (lecteur en panneaux),
Linear et Raycast (précision du sombre).

### Ambiance

Concentré, précis, complice. On parle à quelqu'un qui veut devenir développeur. Ni « hacker » de cinéma, ni
vert Matrix : un outil de travail calme.

### Palette

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `bg` | Fond de page | `#F4F6F3` | `#0B0E14` |
| `bg-subtle` | Zones en creux | `#E9EDE8` | `#080A0F` |
| `surface` | Cartes | `#FFFFFF` | `#11151D` |
| `surface-2` | Surface imbriquée | `#F0F3EF` | `#171C26` |
| `border` | Filet | `#D3D9D2` | `#232A36` |
| `border-strong` | Bordure de composant | `#748078` | `#6B7688` |
| `text` | Encre | `#10161D` | `#D9E0EA` |
| `text-muted` | Texte secondaire | `#4D5866` | `#8E99AB` |
| `text-subtle` | Texte tertiaire | `#5F6A77` | `#7D8799` |
| `primary` | Primaire | `#0A6E4A` | `#3DDC97` |
| `primary-hover` | Primaire au survol | `#085A3C` | `#5BE5AB` |
| `primary-fg` | Texte sur primaire | `#FFFFFF` | `#06110C` |
| `primary-soft` | Fond teinté primaire | `#DDF0E6` | `#0F2A20` |
| `accent` | Accent | `#8F5200` | `#FFB454` |
| `accent-fg` | Texte sur accent | `#FFFFFF` | `#1A1000` |
| `accent-soft` | Fond teinté accent | `#FBEBD0` | `#2E2210` |
| `success / success-soft` | Succès | `#0A6E4A` / `#DDF0E6` | `#3DDC97` / `#0F2A20` |
| `warning / warning-soft` | Alerte | `#8A5A00` / `#FBEBD0` | `#FFB454` / `#2E2210` |
| `danger / danger-soft` | Erreur | `#B3261E` / `#FBE1DE` | `#FF7B72` / `#341614` |
| `info / info-soft` | Information | `#0B5CAD` / `#DDEAF8` | `#6CB6FF` / `#10243A` |
| `ring` | Anneau de focus | `#0B5CAD` | `#6CB6FF` |

Coloration syntaxique — clair : fond `#11151D`, texte `#D9E0EA`, mot-clé `#C792EA`, chaîne `#A5D6A7`, fonction `#6CB6FF`, nombre `#FFB454`, commentaire `#7D8799`. Sombre : fond `#080A0F`, texte `#D9E0EA`, mot-clé `#C792EA`, chaîne `#A5D6A7`, fonction `#6CB6FF`, nombre `#FFB454`, commentaire `#7D8799`.

Le fond sombre n'est pas noir pur et l'encre n'est pas blanc pur (moins d'éblouissement). Le mode clair,
« listing », est un papier gris-vert froid ; **les blocs de code y restent sombres** (`#11151D`), comme un écran
posé sur la page : l'identité survit au changement de mode.

### Typographie

| Rôle | Fonte | Réglages |
|---|---|---|
| `font-display` | **JetBrains Mono** (variable, italique) | Graisse 700, −0,02 em ; plafonnée à 40 px (au-delà, le mono s'étale) ; étiquettes en 500 |
| `font-body` | **IBM Plex Sans** (variable, italique) | 400 / 500 / 600 ; interface 15–16 px, leçon 18 px / 1,65. Le texte courant n'est **jamais** en mono |
| `font-mono` | **JetBrains Mono** | Code 15 px, ligatures coupées, fichier complet auto-hébergé (caractères de boîte) |

Chargement indicatif : `JetBrains Mono:ital,wght@0,400..700;1,400..700`, `IBM Plex Sans:ital,wght@0,400..600;1,400..600`.

### Formes

- Rayons : `radius-sm` 2 px, `radius` 4 px, `radius-lg` 6 px. Pastilles rectangulaires.
- Bordures de 1 px ; panneaux séparés par des filets, redimensionnables dans le lecteur.
- Ombres : `shadow-sm` = `none` ; `shadow` = `0 0 0 1px var(--border-strong)` ;
  `shadow-lg` = `0 0 0 1px var(--border-strong), 0 24px 48px -24px rgb(0 0 0 / 0.55)` (palette de commandes, modales).

### Illustration

Art ASCII et caractères de boîte (`░▒▓█ ├── │ └──`), tramage de Bayer rendu en `<rect>`, grilles de points.
Couvertures de cours : composition ASCII générée par hachage du slug, en vert sur nuit. Schémas en diagrammes de
caractères. États vides : petite scène ASCII + une phrase + une action.

### Détails signature

- Invite `$` ou `>` devant les titres de section ; curseur bloc après le titre d'accueil (figé sous `prefers-reduced-motion`).
- Fil d'Ariane écrit comme un chemin : `~/parcours/dev-web/html-css/03-selecteurs`.
- Barre d'état en bas du lecteur : cours, leçon 4/12, temps restant, état d'enregistrement.
- Résultat de quiz en rapport de tests : `PASS` / `FAIL`, « 7 réussies, 1 échouée », correction en diff vert/rouge.
- Progression en barre de caractères : `[██████░░░░] 60 %`.
- Palette de commandes Ctrl+K comme navigation principale ; touches dessinées en `<kbd>`.

### Écrans clés

- **Accueil** : fenêtre de terminal jouable au centre (une vraie commande, une vraie sortie), promesse en mono.
- **Fiche cours** : arborescence de fichiers pour le programme (modules = dossiers, leçons = fichiers).
- **Lecteur de leçon** : trois panneaux (consigne, éditeur, sortie) ou colonne de texte + blocs de code ; onglets de fichiers.
- **Quiz** : suite de tests ; chaque question est un cas, le bilan est un rapport.
- **Tableau de bord** : grille d'activité façon calendrier de contributions, journal des dernières actions.

### Marque blanche

Tenue moyenne à bonne : un seul accent à remplacer, mais le sombre impose des règles. Une primaire d'école très
foncée (marine `#003366`) doit être relevée à une luminosité OKLCH d'au moins 0,60 en sombre, sinon elle
disparaît ; un jaune ou un cyan y sont au contraire superbes. Le logo demande une variante pour fond sombre.

### Risques et parades

- Le sombre par défaut peut rebuter débutants et adultes en reconversion, et fatigue certains lecteurs : mode
  clair « listing » soigné, choix mémorisé, texte courant en sans-serif.
- Cliché « hacker » : pas de lignes de balayage, pas de pluie de caractères, vert tempéré, un seul effet (le curseur).
- Primaire verte = couleur de succès : assumé (vert = « ça passe »), mais les états portent toujours icône et libellé.
- Titres mono trop larges : 40 px au maximum, titres courts.
- Commentaires de code à 5,05:1 seulement : ne pas les éclaircir davantage.

---

## 4. Direction 3 — Récré (`recre`)

**Ludique, gamifié sobre.**

### Intention

Apprendre à coder comme on progresse dans un jeu bien conçu : missions courtes, retour immédiat, récompenses
sobres. Formes rondes, teintes pastel, relief franc sous les boutons. L'interface encourage sans infantiliser :
le registre est celui de Brilliant et d'Exercism, pas celui d'une application pour enfants.

### Ambiance

Enjoué, bienveillant, énergique. On célèbre les petites victoires. Phrases courtes, titres de deux ou trois mots.

### Palette

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `bg` | Fond de page | `#FFFCF7` | `#17142A` |
| `bg-subtle` | Zones en creux | `#F4EFFA` | `#110F21` |
| `surface` | Cartes | `#FFFFFF` | `#201C38` |
| `surface-2` | Surface imbriquée | `#FAF7FF` | `#2A2547` |
| `border` | Filet | `#E4DDF2` | `#3A345C` |
| `border-strong` | Bordure de composant | `#857DA5` | `#8179A8` |
| `text` | Encre | `#2A2440` | `#F1EEFF` |
| `text-muted` | Texte secondaire | `#625B7A` | `#B4ADD4` |
| `text-subtle` | Texte tertiaire | `#6F6888` | `#9C95BF` |
| `primary` | Primaire | `#6B4DF5` | `#A594FF` |
| `primary-hover` | Primaire au survol | `#5A3DE0` | `#B8AAFF` |
| `primary-fg` | Texte sur primaire | `#FFFFFF` | `#150F33` |
| `primary-soft` | Fond teinté primaire | `#F1ECFF` | `#2D2559` |
| `accent` | Accent | `#FF8A5B` | `#FF9E75` |
| `accent-fg` | Texte sur accent | `#2A1206` | `#2A1206` |
| `accent-soft` | Fond teinté accent | `#FFE6D9` | `#3D2418` |
| `success / success-soft` | Succès | `#127249` / `#DDF6E8` | `#6BE3A0` / `#153324` |
| `warning / warning-soft` | Alerte | `#8A5A00` / `#FFF3C4` | `#FFD166` / `#3A2E10` |
| `danger / danger-soft` | Erreur | `#C42B4B` / `#FFE1E7` | `#FF8FA3` / `#40192A` |
| `info / info-soft` | Information | `#1766B5` / `#DCEFFF` | `#7CC4FF` / `#162C45` |
| `ring` | Anneau de focus | `#6B4DF5` | `#A594FF` |

Coloration syntaxique — clair : fond `#F4EFFA`, mot-clé `#5A3DE0`, chaîne `#127249`, fonction `#1766B5`, nombre `#A8440F`, commentaire `#6A6385`. Sombre : fond `#110F21`, mot-clé `#A594FF`, chaîne `#6BE3A0`, fonction `#7CC4FF`, nombre `#FF9E75`, commentaire `#958EB8`.

Teintes de panneaux par domaine (hors jetons, décoratives) : lilas `#EBE5FF`, menthe `#DDF6E8`, pêche `#FFE6D9`,
ciel `#DCEFFF`, citron `#FFF3C4` ; l'encre y fait au moins 12:1 et le texte secondaire au moins 5,2:1. Le violet
laisse le vert au « juste » et le rouge au « faux » dans les quiz. La pêche est une couleur d'aplat uniquement
(2,3:1 sur le fond clair) : jamais en texte.

### Typographie

| Rôle | Fonte | Réglages |
|---|---|---|
| `font-display` | **Gabarito** (variable 400–900) | Graisse 800 en titre, 700 en intertitre, −0,015 em |
| `font-body` | **Figtree** (variable, italique) | 400 / 500 / 600 / 700 ; interface 16 px, leçon 18 px / 1,65 |
| `font-mono` | **Fira Code** (variable 300–700) | 400 / 500, ligatures coupées ; code 15 px |

Chargement indicatif : `Gabarito:wght@500..900`, `Figtree:ital,wght@0,400..800;1,400..800`, `Fira Code:wght@400..600`.

### Formes

- Rayons : `radius-sm` 10 px, `radius` 16 px, `radius-lg` 24 px ; boutons et pastilles en pilule.
- Bordures de 2 px sur cartes et champs.
- Ombres : `shadow-sm` = `0 2px 0 var(--border)` ; `shadow` = `0 4px 0 var(--border)` ;
  `shadow-lg` = `0 4px 0 var(--border), 0 24px 48px -24px rgb(42 36 64 / 0.28)`.
- Bouton principal « enfonçable » : `box-shadow: 0 4px 0` d'une teinte assombrie de la primaire (`#4A2FC4` par
  défaut, dérivée en OKLCH en marque blanche) ; à l'appui, le bouton descend de 4 px et l'ombre disparaît.

### Illustration

Formes géométriques en aplat qui débordent des cartes (cercles, demi-lunes, étoiles à quatre branches, zigzags),
dans les teintes de panneaux. Icônes dans des pastilles teintées. Mascotte géométrique construite en trois ou
quatre formes SVG (nom de travail « Bip »), qui sert aussi de visage au tuteur IA. Badges hexagonaux paramétriques.

### Détails signature

- Parcours dessiné comme un chemin de nœuds reliés par des courbes en pointillés, avec pastilles d'état par leçon.
- Bouton enfonçable et cartes à relief vertical.
- Anneaux de progression, points d'expérience et série **hebdomadaire** (pas quotidienne) ; le tout désactivable par école.
- Quiz : une question par écran, bandeau de retour qui glisse depuis le bas (vert ou rouge) avec l'explication et « Continuer ».
- Confettis en CSS à la fin d'un module, discrets, coupés sous `prefers-reduced-motion`.
- Chaque domaine a sa teinte de panneau, reprise sur la couverture, la pastille et l'en-tête de leçon.

### Écrans clés

- **Accueil** : mascotte + une phrase + deux boutons, puis un éventail de vraies leçons en cartes inclinées.
- **Fiche cours** : en-tête teinté par domaine, chemin de nœuds à la place de l'accordéon.
- **Lecteur de leçon** : colonne calme sur blanc chaud ; les blocs interactifs prennent la couleur, pas le texte.
- **Quiz** : grandes options à bordure de 2 px, retour immédiat, récapitulatif avec « rejouer mes erreurs ».
- **Tableau de bord** : objectif de la semaine, série, prochaine mission en grand, badges récents.

### Marque blanche

Tenue moyenne : les pastels secondaires se heurtent facilement à la couleur d'une école. Parade : en thème
d'école, les teintes de panneaux sont dérivées de la primaire (même teinte, luminosités étagées) ou neutralisées.
Une marine rend l'ensemble plus sérieux sans le casser ; un jaune impose du texte noir sur les boutons.

### Risques et parades

- Peut paraître enfantin aux adultes en reconversion et aux entreprises : Gabarito plutôt que Fredoka, pas de
  personnage envahissant, ludification désactivable.
- Violet déjà très présent dans le secteur (OpenClassrooms, Le Wagon, Exercism) : risque de déjà-vu, atténué par la pêche et les formes.
- Coût de production le plus élevé (mascotte, formes, états de célébration).
- Pastel sur pastel : texte toujours en encre ou en secondaire, jamais coloré sur teinte.
- Animations : toutes facultatives, aucune en boucle.

---

## 5. Direction 4 — Grille (`grille`)

**Suisse, minimaliste.**

### Intention

Le style typographique international appliqué à une plateforme de cours : une grille de douze colonnes, deux
graisses, du noir et du blanc, un seul rouge. Rien à enlever. La hiérarchie vient de la taille, de la position et
du blanc, jamais de l'effet. C'est la direction la plus neutre, donc celle qui laisse le plus de place à la marque
d'une école.

### Ambiance

Rigoureux, calme, institutionnel, intemporel. Un programme d'école d'ingénieurs très bien mis en page.

### Palette

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `bg` | Fond de page | `#FFFFFF` | `#0C0C0C` |
| `bg-subtle` | Zones en creux | `#F4F4F2` | `#161616` |
| `surface` | Cartes | `#FFFFFF` | `#0C0C0C` |
| `surface-2` | Surface imbriquée | `#F4F4F2` | `#1C1C1B` |
| `border` | Filet | `#E2E2DE` | `#2A2A28` |
| `border-strong` | Bordure de composant | `#8A8A86` | `#7A7A76` |
| `text` | Encre | `#0A0A0A` | `#F2F2EE` |
| `text-muted` | Texte secondaire | `#5C5C5C` | `#A3A39E` |
| `text-subtle` | Texte tertiaire | `#6B6B6B` | `#8C8C87` |
| `primary` | Primaire | `#0A0A0A` | `#F2F2EE` |
| `primary-hover` | Primaire au survol | `#2E2E2E` | `#FFFFFF` |
| `primary-fg` | Texte sur primaire | `#FFFFFF` | `#0A0A0A` |
| `primary-soft` | Fond teinté primaire | `#EDEDEA` | `#242422` |
| `accent` | Accent | `#D21E08` | `#FF4B33` |
| `accent-fg` | Texte sur accent | `#FFFFFF` | `#0A0A0A` |
| `accent-soft` | Fond teinté accent | `#FDE7E3` | `#3A1510` |
| `success / success-soft` | Succès | `#11703F` / `#DFF1E6` | `#5BD08B` / `#12301F` |
| `warning / warning-soft` | Alerte | `#8A5A00` / `#F7ECCB` | `#E5B45A` / `#33270F` |
| `danger / danger-soft` | Erreur | `#B3140A` / `#FBE0DD` | `#FF8A78` / `#3A1612` |
| `info / info-soft` | Information | `#2B4A8C` / `#E3EAF7` | `#8FB0F0` / `#16233D` |
| `ring` | Anneau de focus | `#0A0A0A` | `#F2F2EE` |

Coloration syntaxique — clair : fond `#F4F4F2`, mot-clé `#0A0A0A`, chaîne `#C81E0A`, fonction `#0A0A0A`, nombre `#0A0A0A`, commentaire `#5C5C5C`. Sombre : fond `#161616`, mot-clé `#FFFFFF`, chaîne `#FF6A55`, fonction `#F2F2EE`, nombre `#F2F2EE`, commentaire `#A3A39E`.

La primaire est l'encre elle-même : les boutons sont noirs (blancs en sombre) et les liens sont **soulignés**,
puisque la couleur ne les distingue pas. Le rouge est l'accent unique, à raison d'un élément par écran (action
recommandée, état actif, progression). La coloration syntaxique est presque monochrome : mots-clés en gras,
commentaires en gris, chaînes en rouge.

### Typographie

| Rôle | Fonte | Réglages |
|---|---|---|
| `font-display` | **Inter Tight** (variable, italique) | Graisse 650, −0,035 em, interligne 1,0 à 1,1 ; titres très grands, alignés à gauche |
| `font-body` | **Inter** (variable, `opsz`, italique) | 400 / 500 / 600 ; interface 15–16 px, leçon 18 px / 1,6 |
| `font-mono` | **IBM Plex Mono** (statique, italique) | 400 / 500 ; étiquettes 12 px en capitales, +0,08 em ; code 15 px |

Chargement indicatif : `Inter Tight:ital,wght@0,500..700;1,500..700`, `Inter:ital,opsz,wght@0,14..32,400..700;1,14..32,400..700`,
`IBM Plex Mono:ital,wght@0,400;0,500;0,600;1,400`.

### Formes

- Rayons : `radius-sm`, `radius` et `radius-lg` à 0 ; `radius-full` conservé pour les avatars et boutons radio.
- Filets horizontaux pleins de 1 px ; filet d'encre de 2 px en tête de section.
- Ombres : `shadow-sm` = `none` ; `shadow` = `none` ; `shadow-lg` = `0 0 0 1px var(--text)` (menus et modales cernés d'un filet).
- Les cartes n'ont pas de fond propre (`surface` = `bg`) : elles sont délimitées par la grille et les filets.

### Illustration

Aucune illustration figurative. Compositions typographiques et formes primaires (cercle, carré, diagonale) en noir
avec un seul élément rouge. Couvertures de cours : numéro d'ordre géant, glyphe du domaine et une bande d'accent.
Graphiques au trait, sans remplissage.

### Détails signature

- Numéros de section géants (`01`, `02`…) calés sur les deux premières colonnes.
- Catalogue en liste à filets plutôt qu'en cartes : numéro, titre, niveau, durée, flèche ; toute la ligne est cliquable.
- Étiquettes en mono, capitales espacées ; titres toujours alignés à gauche, jamais centrés.
- Survol par inversion : la ligne ou le bouton passe en noir sur blanc / blanc sur noir.
- Barre de progression réduite à un filet rouge de 2 px.
- Grande marge blanche asymétrique ; les lignes de grille sont visibles sur la page d'accueil.

### Écrans clés

- **Accueil** : un titre énorme sur six colonnes, une phrase, un bouton noir ; chiffres clés en très grand corps.
- **Fiche cours** : tableau de faits à filets, programme numéroté, carte d'action réduite à un bloc cerné.
- **Lecteur de leçon** : colonne de texte sur blanc, sommaire en mono à gauche, rien d'autre.
- **Quiz** : question en grand, options en lignes à filets, numéro de question géant ; bilan en tableau.
- **Tableau de bord** : tableaux denses, grands chiffres ; registre idéal pour les espaces enseignant et admin.

### Marque blanche

La meilleure tenue des cinq : la couleur de l'école remplace soit l'accent rouge (effet discret), soit l'encre des
boutons (effet marqué), et tout reste cohérent. Un rayon non nul choisi par l'école adoucit l'ensemble sans le
dénaturer. C'est le préréglage à proposer par défaut aux établissements qui ont une charte stricte.

### Risques et parades

- Froid, peu engageant pour des débutants : c'est une direction d'outil, à réchauffer par le ton des textes.
- Proche de Vercel et des gabarits monochromes : devient générique si la grille et l'échelle typographique ne sont pas tenues.
- Accent rouge voisin du rouge d'erreur : un seul rouge décoratif par écran, erreurs toujours avec icône, libellé et fond `danger-soft`.
- Liens noirs : soulignement obligatoire, y compris dans la navigation de contenu.
- Sans rayon ni ombre, les champs et boutons se distinguent mal : bordure `border-strong` systématique et cibles de 40 px au moins.

---

## 6. Direction 5 — Bloc (`bloc`)

**Néo-brutalisme doux.**

### Intention

L'énergie d'une affiche sérigraphiée : crème, encre noire, aplats francs, bordures épaisses et ombres dures.
Direct, joyeux, mémorable. La version est « douce » : le brutalisme est réservé aux cartes, boutons, encadrés et
à la navigation ; la zone de lecture reste blanche et calme, avec deux ou trois aplats par écran au plus.
Références : Codecademy (imprimé technique), Gumroad, Exercism (surlignage au feutre).

### Ambiance

Franc, énergique, un peu frondeur. L'esprit bootcamp et projet de groupe. Tutoiement possible si l'école le souhaite.

### Palette

| Jeton | Rôle | Clair | Sombre |
|---|---|---|---|
| `bg` | Fond de page | `#FFF6E5` | `#16140F` |
| `bg-subtle` | Zones en creux | `#FBE9C9` | `#0F0D0A` |
| `surface` | Cartes | `#FFFFFF` | `#211E18` |
| `surface-2` | Surface imbriquée | `#FFFBF2` | `#2B2720` |
| `border` | Filet | `#E6D9BE` | `#3A352B` |
| `border-strong` | Bordure de composant | `#15130F` | `#E6DCC8` |
| `text` | Encre | `#15130F` | `#FBF3E4` |
| `text-muted` | Texte secondaire | `#5A5347` | `#B9AF9C` |
| `text-subtle` | Texte tertiaire | `#675F52` | `#9C9381` |
| `primary` | Primaire | `#1B36D6` | `#8FA2FF` |
| `primary-hover` | Primaire au survol | `#1429AD` | `#A6B5FF` |
| `primary-fg` | Texte sur primaire | `#FFFFFF` | `#0B1030` |
| `primary-soft` | Fond teinté primaire | `#DCE3FF` | `#1F2650` |
| `accent` | Accent | `#FFD23F` | `#FFD23F` |
| `accent-fg` | Texte sur accent | `#15130F` | `#15130F` |
| `accent-soft` | Fond teinté accent | `#FFF1BF` | `#3A3010` |
| `success / success-soft` | Succès | `#12704A` / `#D5F2E1` | `#6FD9A4` / `#14301F` |
| `warning / warning-soft` | Alerte | `#8A5A00` / `#FFEDB8` | `#F2C14E` / `#3A3010` |
| `danger / danger-soft` | Erreur | `#B8241A` / `#FFDAD3` | `#FF8B7B` / `#3D1814` |
| `info / info-soft` | Information | `#1B36D6` / `#DCE3FF` | `#8FA2FF` / `#1F2650` |
| `ring` | Anneau de focus | `#1B36D6` | `#8FA2FF` |

Coloration syntaxique — clair : fond `#15130F`, texte `#FBF3E4`, mot-clé `#FFD23F`, chaîne `#A8EFC9`, fonction `#9DD6FF`, nombre `#FFB8A3`, commentaire `#A39A88`. Sombre : fond `#0F0D0A`, texte `#FBF3E4`, mot-clé `#FFD23F`, chaîne `#A8EFC9`, fonction `#9DD6FF`, nombre `#FFB8A3`, commentaire `#A39A88`.

Ici `border-strong` est l'encre elle-même : c'est elle qui dessine les composants (et, en sombre, c'est la crème
qui prend ce rôle). Aplats décoratifs hors jetons : lilas `#C4A1FF`, menthe `#A8EFC9`, corail `#FFB8A3`, ciel
`#9DD6FF` ; l'encre y fait de 8,7 à 14:1, le texte secondaire y est interdit. Le jaune ne fait que 1,35:1 sur
la crème : il n'existe que cerné d'encre, jamais en texte ni seul. Les blocs de code sont sombres dans les deux
modes et reprennent les aplats comme couleurs syntaxiques.

### Typographie

| Rôle | Fonte | Réglages |
|---|---|---|
| `font-display` | **Bricolage Grotesque** (variable : `wght`, `wdth`, `opsz` ; pas d'italique) | Graisse 800, largeur 87,5 %, −0,03 em |
| `font-body` | **DM Sans** (variable, `opsz`, italique) | 400 / 500 / 700 ; interface 16 px, leçon 18 px / 1,65 |
| `font-mono` | **Space Mono** (statique 400 / 700, italique) | Étiquettes 12–13 px en capitales ; code 15 px |

Chargement indicatif : `Bricolage Grotesque:opsz,wdth,wght@12..96,75..100,400..800`,
`DM Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700`, `Space Mono:ital,wght@0,400;0,700;1,400`.

### Formes

- Rayons : `radius-sm` 6 px, `radius` 10 px, `radius-lg` 14 px.
- Bordure de 2 px en `border-strong` sur boutons, cartes, champs et encadrés ; séparateurs internes en `border` de 1 px.
- Ombres dures : `shadow-sm` = `2px 2px 0 var(--border-strong)` ; `shadow` = `4px 4px 0 var(--border-strong)` ;
  `shadow-lg` = `8px 8px 0 var(--border-strong)`.
- Au survol, l'élément se déplace de 2 px vers l'ombre, qui diminue d'autant ; à l'appui, elle disparaît.

### Illustration

Formes géométriques en aplat cernées d'encre (cercles, étoiles éclatées, flèches épaisses, éclairs), trames de
points demi-teinte (`radial-gradient`), hachures et quadrillage de cahier en fond de sections. Icônes Lucide en
trait de 2,5 px. Couvertures : un aplat par domaine, un glyphe géant en Bricolage, une trame.

### Détails signature

- Autocollants : pastilles cernées, inclinées de −3°, pour « Nouveau », « Gratuit » ou le niveau.
- Un mot du titre surligné au feutre jaune.
- Blocs de code en fenêtre : barre de titre cernée, trois carrés, nom du fichier, bouton « Copier ».
- Onglets en intercalaires de classeur ; barre de progression épaisse, segmentée, cernée d'encre.
- Cartes de cours qui « s'enfoncent » au clic (l'ombre dure se résorbe).
- Quadrillage léger en fond d'en-tête, trame demi-teinte dans les angles.

### Écrans clés

- **Accueil** : titre massif avec mot surligné, bouton bleu cerné à ombre dure, carte de leçon inclinée, autocollants.
- **Fiche cours** : bandeau de quatre faits en cases cernées, modules en blocs empilés dépliables.
- **Lecteur de leçon** : page blanche calme ; seuls les encadrés, le code et la navigation portent bordure et ombre.
- **Quiz** : options en gros blocs cernés ; juste = aplat menthe, faux = aplat corail, toujours avec icône et libellé.
- **Tableau de bord** : cases de tailles inégales, un aplat par case, grands chiffres en Bricolage.

### Marque blanche

Très bonne tenue : la bordure d'encre encadre n'importe quelle couleur, y compris un jaune ou un lime qui
échouent partout ailleurs. Les aplats secondaires doivent alors être dérivés de la primaire de l'école ou réduits
à la crème. Limite : une école à l'image très institutionnelle s'y reconnaîtra mal.

### Risques et parades

- Fatigue visuelle en lecture longue : zone de leçon sans ombre ni aplat, brutalisme cantonné au pourtour.
- Effet de mode : le style date vite s'il est poussé ; la version douce (rayons, crème, deux ou trois aplats) vieillit mieux.
- Les ombres dures peuvent masquer le focus : anneau bleu de 3 px décalé de 2 px, jamais remplacé par l'ombre.
- Mode sombre : bordures et ombres passent en crème, ce qui peut sembler lourd ; à juger sur maquette (repli possible : ombre supprimée en sombre).
- Space Mono est moins confortable que JetBrains Mono sur de longs blocs de code et n'a aucun symbole hors
  Latin-1 dans ses sous-ensembles : auto-hébergement complet, et repli sur JetBrains Mono pour les seuls blocs de
  code si les tests de lecture le demandent.

---

## 7. Marque blanche : les cinq directions face à trois marques tests

Marques retenues par la veille pour couvrir les cas limites : une marine `#003366`, un rouge moyen `#d93f41`,
un jaune `#fbe216`. Contraste de la couleur brute utilisée comme texte sur le fond de chaque direction
(clair / sombre), calculé :

| Marque | Blanc dessus | Noir dessus | Atelier | Terminal | Récré | Grille | Bloc |
|---|---|---|---|---|---|---|---|
| Marine `#003366` | 12,61 | 1,67 | 11,80 / 1,47 | 11,60 / 1,53 | 12,32 / 1,42 | 12,61 / 1,55 | 11,75 / 1,46 |
| Rouge moyen `#d93f41` | 4,43 | 4,74 | 4,15 / 4,18 | 4,08 / 4,36 | 4,33 / 4,05 | 4,43 / 4,41 | 4,13 / 4,15 |
| Jaune `#fbe216` | 1,31 | 15,99 | 1,23 / 14,10 | 1,21 / 14,71 | 1,28 / 13,67 | 1,31 / 14,90 | 1,22 / 14,01 |

Lecture :

- **Marine** : parfaite en clair partout, invisible en sombre (1,4 à 1,6:1) : à relever à L ≥ 0,60 pour les
  aplats et L ≥ 0,72 pour le texte.
- **Rouge moyen** : c'est la « zone morte ». Le blanc posé dessus ne fait que 4,43:1, et la couleur échoue comme
  texte sur les dix fonds (4,05 à 4,43:1). Il faut le noir pur sur les boutons, ou assombrir légèrement
  (`#d73d40` donne 4,53:1 avec du blanc), et une variante de texte dérivée.
- **Jaune** : aplat uniquement en clair (1,2 à 1,3:1), texte noir dessus (16:1) ; excellent en sombre.

| | Atelier | Terminal | Récré | Grille | Bloc |
|---|---|---|---|---|---|
| Marine | Naturelle (une encre de plus) | Doit être relevée en sombre | Rend l'ensemble plus sérieux | Remplace le rouge ou le noir | Fonctionne, moins d'éclat |
| Rouge moyen | Proche de la terre cuite : très cohérent | Se confond avec l'erreur : icônes renforcées | Correct ; teintes de panneaux à dériver | Très naturel (accent rouge d'origine) | Fonctionne avec la bordure d'encre |
| Jaune | Bouton jaune cerné d'encre + ombre dure : bon | Superbe en sombre, à assombrir en clair | Texte noir sur bouton ; relief à dériver | Jaune en accent seulement, boutons noirs | Son terrain naturel |
| Changement de fontes | Perd le serif, garde papier et filets | Garde le mono pour le code et les étiquettes | Garde rayons et relief | Indifférent | Garde bordures et ombres |
| Changement de rayon | 2 à 12 px sans dommage | 0 à 6 px ; la pilule détonne | 8 px au moins, sinon le style s'éteint | 0 à 8 px sans dommage | 0 à 14 px sans dommage |
| **Tenue globale** | Très bonne | Moyenne à bonne | Moyenne | Très bonne | Très bonne |

---

## 8. Matrice de choix et avis

| Critère | Atelier | Terminal | Récré | Grille | Bloc |
|---|---|---|---|---|---|
| Lecture longue | Excellente | Bonne (sombre), correcte (clair) | Bonne | Excellente | Moyenne à bonne |
| Mise en valeur du code | Bonne | Excellente | Bonne | Bonne | Très bonne |
| Public mixte (lycéens à reconversion) | Large | Segmentant | Segmentant | Large mais froid | Plutôt jeune |
| Tenue en marque blanche | Très bonne | Moyenne à bonne | Moyenne | Très bonne | Très bonne |
| Caractère (risque d'effet générique) | Fort | Moyen | Moyen | Faible à moyen | Fort |
| Coût de production sans images | Faible | Faible | Élevé | Très faible | Faible |
| Espaces enseignant et admin (densité) | Bon | Très bon | Moyen | Excellent | Moyen |

Avis du directeur artistique, à confirmer sur maquettes :

1. **Atelier** est le meilleur candidat pour la DA par défaut : le plus distinctif dans le secteur, le meilleur en
   lecture longue, et son identité (typographie, papier, filets) ne dépend pas de la couleur.
2. **Bloc** est l'alternative la plus forte si l'on vise d'abord les bootcamps et un public jeune ; son ombre dure
   peut aussi être empruntée par Atelier pour son seul geste principal (c'est déjà le cas ici).
3. **Grille** est le meilleur préréglage « charte stricte » et le meilleur registre pour les espaces enseignant et admin.
4. **Terminal** vaut surtout comme thème de lecteur de leçon et comme préréglage d'école technique.
5. **Récré** est à réserver à l'initiation, ou à réduire à quelques emprunts (bouton enfonçable, chemin de nœuds, série hebdomadaire).

Comme les cinq ne diffèrent que par les jetons, la décision n'est pas exclusive : une DA par défaut, les quatre
autres comme préréglages de niveau 3 proposés aux écoles.

---

## 9. Brief pour les maquettes

- Un fichier HTML autonome par direction : `design/atelier.html`, `design/terminal.html`, `design/recre.html`,
  `design/grille.html`, `design/bloc.html` ; mêmes contenus, mêmes écrans, seuls les jetons et les motifs changent.
- Écrans : accueil (héros + catalogue), fiche de cours, lecteur de leçon (texte long + bloc de code + encadré +
  quiz en ligne), quiz (question + retour + bilan), tableau de bord étudiant.
- Bascule clair / sombre dans chaque maquette, puis bascule vers les trois marques tests (`#003366`, `#d93f41`,
  `#fbe216`) pour juger la marque blanche.
- Contenu réel en français, vouvoiement, espaces insécables et guillemets français ; un bloc de code contenant
  `!=`, `->`, `<=` et un arbre de fichiers pour éprouver la fonte mono.
- Aucune image : SVG en ligne et CSS uniquement ; fontes chargées depuis Google Fonts pour la maquette,
  auto-hébergées en production (RGPD, glyphes complets).
- Ce que les maquettes doivent trancher, faute de l'avoir vu : l'harmonie des modes sombres proposés ici,
  l'inversion crème de Bloc en sombre, la lisibilité de Space Mono et des titres JetBrains Mono, le dosage du
  rouge dans Grille, la syntaxe exacte des chaînes de chargement Google Fonts (indicatives).

---

## Annexe A — Contrastes calculés

Ratios WCAG 2.x calculés par script sur les valeurs des tableaux de palette. Seuils : 4,5:1 pour le texte,
3:1 pour les bordures de composant et l'anneau de focus. Contrôles effectués pour chaque direction et chaque
mode : `text`, `text-muted` et `text-subtle` sur `bg`, `bg-subtle`, `surface` et `surface-2` ; `primary-fg` sur
`primary` et `primary-hover` ; `primary` en texte sur `bg`, `bg-subtle`, `surface` et `primary-soft` ;
`accent-fg` sur `accent` ; `text` sur chaque fond teinté ; chaque couleur d'état sur `bg`, `surface` et son fond
teinté ; `border-strong` et `ring` sur `bg` et `surface` ; les cinq couleurs syntaxiques sur le fond de code.
**Aucun échec.** Extrait (valeur la plus basse de chaque famille) :

| Direction | Mode | `text` / `bg` | `text-muted` (min. 4 fonds) | `text-subtle` (min. 4 fonds) | `primary-fg` / `primary` | `primary` en texte (min.) | `accent-fg` / `accent` | États en texte (min.) | `border-strong` (min.) | `ring` (min.) | Syntaxe (min.) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Atelier | clair | 16,26 | 5,83 | 4,71 | 5,66 | 4,60 | 8,66 | 5,00 | 3,51 | 8,11 | 4,92 |
| Atelier | sombre | 15,47 | 6,69 | 4,87 | 7,49 | 5,83 | 8,35 | 6,92 | 3,97 | 8,03 | 6,18 |
| Terminal | clair | 16,74 | 6,11 | 4,65 | 6,28 | 5,29 | 6,22 | 5,05 | 3,79 | 6,14 | 5,05 |
| Terminal | sombre | 14,53 | 5,93 | 4,71 | 10,87 | 8,66 | 10,65 | 6,55 | 3,98 | 8,51 | 5,47 |
| Récré | clair | 14,40 | 5,63 | 4,63 | 5,24 | 4,54 | 7,61 | 4,53 | 3,75 | 5,12 | 4,97 |
| Récré | sombre | 15,74 | 6,79 | 5,13 | 7,21 | 5,45 | 8,76 | 6,98 | 4,07 | 6,45 | 6,14 |
| Grille | clair | 19,80 | 6,07 | 4,84 | 13,58 | 16,88 | 5,34 | 5,03 | 3,47 | 19,80 | 5,23 |
| Grille | sombre | 17,43 | 6,73 | 5,05 | 17,64 | 13,86 | 5,95 | 7,03 | 4,54 | 17,43 | 6,42 |
| Bloc | clair | 17,29 | 6,37 | 5,28 | 8,25 | 6,47 | 12,85 | 4,91 | 17,29 | 7,69 | 6,66 |
| Bloc | sombre | 16,69 | 6,84 | 4,88 | 7,76 | 6,05 | 12,85 | 6,05 | 12,22 | 6,95 | 6,96 |

Non couvert par le calcul : `accent` utilisé comme texte (insuffisant pour la pêche de Récré et le jaune de Bloc
en clair, qui sont des couleurs d'aplat), l'harmonie visuelle, le rendu réel des fontes, les déficiences de
vision des couleurs. Rien ici ne remplace un contrôle sur maquette, au lecteur d'écran et avec de vrais utilisateurs.
