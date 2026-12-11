# Format des contenus (`content/`)

Ce document est **le guide des rédacteurs** (humains ou agents IA) : suivi à la lettre, il produit un contenu valide.
Le niveau pédagogique attendu est décrit à part dans [`GUIDE_REDACTION.md`](./GUIDE_REDACTION.md) — lisez les deux.

Les cours « maison » sont des **fichiers** (Markdown + YAML) dans le dépôt. Un script les valide puis les importe en base.

```
content/
  schools/<slug>.yaml                    une école (branding)
  programs/<slug>.yaml                   un parcours (cursus) = liste de cours
  courses/<slug>/course.yaml             un cours : métadonnées, modules, FAQ
  courses/<slug>/lessons/<nn>-<slug>.md  une leçon (front matter YAML + Markdown)
```

```bash
npm run content:validate                     # valide tout content/ (code de sortie 1 s'il y a des erreurs)
npm run content:validate -- --course <slug>  # un seul cours
npm run -s content:validate -- --json        # sortie machine (-s : sans la bannière npm)
npm run content:sync                         # importe en base (idempotent)
npm run content:sync -- --course <slug>      # un seul cours
npm run content:sync -- --force              # ré-importe tout, écrase aussi les cours modifiés dans l'application
npm run content:export -- <slug> [--out dir] # base → fichiers (même format ; --force pour écraser)
```

Les erreurs sont affichées sous la forme `fichier:ligne — message`. **Lancez toujours `content:validate` avant de rendre votre travail.**

---

## 1. Règles générales

- **Slugs** : minuscules, chiffres et tirets (`python-debutant`, `ecole-demo`). Le slug d'un cours = nom de son dossier ; celui d'un parcours ou d'une école = nom du fichier sans `.yaml`. Le slug d'une leçon = nom du fichier sans extension **et sans préfixe numérique** (`01-variables.md` → `variables`). Le préfixe `01-` sert seulement à trier les fichiers ; l'ordre réel est celui de `course.yaml`.
- **Encodage** : UTF-8, fins de ligne LF ou CRLF indifféremment. Accents et émojis autorisés.
- **YAML** : 2 espaces par niveau, **jamais de tabulation**. Tous les scalaires sont lus comme du **texte** : `True`, `null`, `3.10`, `no` ne sont jamais convertis (c'est voulu : ce sont des contenus de cours d'informatique). Les nombres et booléens des champs prévus (durée, `correct: true`…) sont convertis automatiquement.
- **Texte** : français, vouvoiement. Le Markdown est du **GFM** (tableaux, listes de tâches, `~~barré~~`) avec maths KaTeX (`$x^2$`, `$$ ... $$`).
- Les clés inconnues sont **refusées** (faute de frappe = erreur), avec le nom de la clé fautive.

### Ce qui est ajouté automatiquement

- Les ids de blocs, de questions et de choix (voir §6) — vous n'avez pas à en écrire.
- Les liens entre cours, modules, leçons et quiz en base.

---

## 2. École — `content/schools/<slug>.yaml`

| Clé | Type | Obligatoire | Notes |
| --- | --- | --- | --- |
| `name` | texte | oui | Nom complet |
| `shortName`, `kind`, `sector`, `city`, `website`, `tagline`, `description`, `logoUrl`, `researchRef` | texte | non | `researchRef` : chemin dans `research/` |
| `isPublic` | booléen | non (défaut `true`) | |
| `theme` | objet | non | `preset` (id de `src/lib/theme/presets.ts`), `light` / `dark` (couleurs `#rgb`/`#rrggbb`, `oklch(...)`…), `googleFonts` (liste, ex. `Inter:wght@400;700`) |

Jetons de couleur : `bg bg-subtle surface surface-2 border border-strong text text-muted text-subtle primary primary-hover primary-fg primary-soft accent accent-fg accent-soft success success-soft warning warning-soft danger danger-soft info info-soft ring`. Ne surchargez que ce qui est nécessaire (en général `primary*` et `accent*`) : le reste est dérivé du préréglage. Vérifiez le contraste (AA) entre `primary` et `primary-fg`.

```yaml
name: École Démo du Numérique
shortName: Démo
kind: École privée d'informatique
sector: Numérique
city: Montpellier
website: https://example.com
tagline: Apprendre le code par la pratique.
description: |-
  Plusieurs paragraphes possibles,
  en Markdown.
isPublic: true
theme:
  preset: atelier
  light:
    primary: "#0f766e"
    primary-hover: "#115e59"
    primary-fg: "#ffffff"
  dark:
    primary: "#2dd4bf"
    primary-fg: "#042f2e"
  googleFonts:
    - Inter:wght@400;600;700
```

---

## 3. Parcours — `content/programs/<slug>.yaml`

| Clé | Type | Obligatoire | Notes |
| --- | --- | --- | --- |
| `title` | texte | oui | |
| `subtitle`, `description` (Markdown), `officialTitle`, `emoji`, `coverUrl` | texte | non | `officialTitle` : intitulé officiel visé (BUT, titre pro RNCP…) |
| `level` | `debutant` \| `intermediaire` \| `avance` | non | |
| `school` | slug d'école | non | absent = parcours générique du site ; l'école doit exister dans `content/schools/` |
| `durationHours` | nombre | non | |
| `outcomes`, `tags` | liste de textes | non | |
| `status` | `draft` \| `published` \| `archived` | non (défaut `published`) | |
| `groups` | liste | oui | `[{ label, courses: [...] }]` — au moins un groupe |

Chaque élément de `courses` : `course` (slug d'un cours existant, **obligatoire**), `label` (intitulé du cours **dans la maquette de l'école**, ex. `R1.01 — Initiation au développement`), `required` (défaut `true`), `note`. Un même cours ne peut apparaître qu'une fois par parcours. L'ordre du fichier est l'ordre d'affichage.

```yaml
title: BUT Informatique — Semestre 1
level: debutant
officialTitle: BUT Informatique (parcours A), semestre 1
school: ecole-demo
emoji: 🎓
durationHours: 300
outcomes:
  - Développer une application web simple
tags: [but, web]
groups:
  - label: Semestre 1
    courses:
      - course: python-debutant
        label: R1.01 — Initiation au développement
        required: true
      - course: sql-debutant
        label: R1.05 — Introduction aux bases de données
        note: Cours partagé avec le parcours BTS SIO.
```

---

## 4. Cours — `content/courses/<slug>/course.yaml`

| Clé | Type | Obligatoire | Notes |
| --- | --- | --- | --- |
| `title` | texte | oui | |
| `subtitle` | texte | non | une phrase |
| `description` | Markdown | non | 4–6 phrases, vendeuse mais honnête |
| `level` | `debutant` \| `intermediaire` \| `avance` | non (défaut `debutant`) | |
| `durationHours` | nombre | non | durée totale réaliste |
| `category`, `emoji`, `coverUrl` | texte | non | |
| `tags`, `objectives`, `prerequisites` | liste de textes | non | objectifs = compétences observables |
| `status` | `draft` \| `published` | non (défaut `published`) | |
| `authorEmail` | e-mail | non | doit correspondre à un compte ; sinon le premier enseignant/admin est auteur |
| `modules` | liste | oui | `[{ title, description?, lessons: [<nom de fichier sans .md>, ...] }]` |
| `faq` | liste | non | `[{ q, a (Markdown), lesson? (slug d'une leçon du cours) }]` |

**Un fichier de leçon non listé dans `modules[].lessons` n'est pas importé** (avertissement « leçon orpheline »).
Le même nom ne peut pas apparaître deux fois, et deux fichiers ne peuvent pas avoir le même slug (`01-intro.md` et `05-intro.md` sont en conflit).

```yaml
title: Python pour débutants
subtitle: Écrire vos premiers programmes
description: |-
  Un cours pratique pour apprendre Python depuis zéro.
level: debutant
durationHours: 12
category: Programmation
emoji: 🐍
tags: [python, programmation]
objectives:
  - Écrire un programme avec variables, conditions et boucles
prerequisites:
  - Savoir utiliser un navigateur web
status: published
modules:
  - title: Premiers pas
    description: Variables, types et affichage.
    lessons:
      - 01-bienvenue
      - 02-variables
  - title: Contrôler le flux
    lessons:
      - 03-conditions
faq:
  - q: Dois-je installer Python ?
    a: Non, le code s'exécute dans votre navigateur.
  - q: "Quelle différence entre `=` et `==` ?"
    a: "`=` affecte une valeur ; `==` compare deux valeurs."
    lesson: variables
```

---

## 5. Leçon — `content/courses/<slug>/lessons/<nn>-<slug>.md`

Une leçon = **front matter YAML** puis **Markdown naturel**. Le parseur découpe le Markdown en blocs.

### 5.1 Front matter (obligatoire)

```text
---
title: Variables et types
summary: Stocker des valeurs et connaître leurs types.
duration: 25
kind: lesson
preview: true
---
```

| Clé | Notes |
| --- | --- |
| `title` | obligatoire |
| `summary` | une phrase affichée dans le sommaire |
| `duration` | minutes (avertissement si absent) |
| `kind` | `lesson` (défaut), `quiz`, `exercise`, `project` |
| `preview` | `true` = aperçu gratuit sans inscription (la 1re leçon du cours) |
| `status` | `published` (défaut) ou `draft` |

Le fichier **doit** commencer par `---` sur la toute première ligne, et le front matter se ferme par `---`.

### 5.2 Texte courant

Tout ce qui n'est pas un bloc spécial devient un bloc `markdown` : titres `##`, listes, tableaux, citations, images en ligne, maths, **et les blocs de code ordinaires** (qui restent dans le texte).

`````markdown
## Un titre de section

Un paragraphe avec du **gras**, de l'*italique*, du `code en ligne` et une formule $E = mc^2$.

| Type | Exemple |
| --- | --- |
| `int` | `42` |

```python
# bloc de code ordinaire : coloré mais non exécutable
print("Bonjour")
```

---

Le trait ci-dessus est un séparateur : il reste dans le Markdown.
`````

### 5.3 Encadrés — `:::variante Titre optionnel`

Variantes : `info`, `tip`, `warning`, `danger`, `success`, `definition`, `example`, `remember`. La ligne `:::` seule ferme l'encadré. Le contenu est du Markdown (y compris du code). Les encadrés ne s'imbriquent pas.

`````markdown
:::definition Variable
Un nom associé à une valeur en mémoire.
:::

:::warning
Sans titre : le titre est facultatif.
:::

:::example Du code dans un encadré
```python
print("les ::: dans un bloc de code ne ferment rien")
```
:::
`````

Emploi conseillé : `definition` (vocabulaire), `tip` (bonne pratique), `warning` (piège), `danger` (erreur grave/sécurité), `example` (cas réel), `success` (confirmation, astuce de lecture), `info` (complément), `remember` (l'essentiel).

### 5.4 Code exécutable

Ajoutez le drapeau **`run`** après le langage : `python run`, `javascript run` (alias `js`), `sql run`, `html run`. L'étudiant peut modifier et relancer le code. Option : `file=nom.py` pour afficher un nom de fichier (sans espace). Un langage non exécutable avec `run` (`bash run`) est une erreur.

`````markdown
```python run
total = sum(range(1, 6))
print("Somme :", total)
```

```html run
<button onclick="alert('Salut')">Cliquez</button>
```
`````

**SQL avec jeu de données** : bloc ` ```playground ` en YAML (`language`, `code`, `setup` ; `filename` optionnel). `setup` est exécuté avant le code de l'étudiant.

`````markdown
```playground
language: sql
setup: |-
  CREATE TABLE livres (id INTEGER PRIMARY KEY, titre TEXT, prix REAL);
  INSERT INTO livres VALUES (1, 'Les Misérables', 12.5), (2, 'Frankenstein', 7.5);
code: |-
  SELECT titre, prix
  FROM livres
  ORDER BY prix;
```
`````

### 5.5 Blocs spéciaux (YAML dans une clôture)

L'info-string de la clôture est le **type** du bloc. Le contenu est du YAML (`clé: valeur`). Toutes les clés acceptent en plus `id:` (facultatif, voir §6).

#### `exercise` — exercice de code auto-corrigé

`title`, `language` (`python` | `javascript` | `sql` | `html`), `instructions` (Markdown), `starter`, `solution` (**obligatoire**), `tests`, `setup`, `hints` (liste).
Tests : **python** → instructions `assert …` ; **javascript** → code qui lève une exception en cas d'échec ; **sql** → requête de référence dont le résultat doit être identique à celui de l'étudiant ; **html** → pas de test. Sans `tests` (hors html) : avertissement.

`````markdown
```exercise
title: Écrire la fonction carre
language: python
instructions: |-
  Écrivez une fonction `carre(x)` qui **renvoie** le carré de `x`.
starter: |-
  def carre(x):
      pass
solution: |-
  def carre(x):
      return x * x
tests: |-
  assert carre(4) == 16
  assert carre(-3) == 9
hints:
  - Utilisez `return`.
  - Le carré de x s'écrit `x * x`.
```
`````

#### `flashcards` — cartes mémoire

`title?`, `cards: [{ front, back }]` (au moins une ; 5 à 8 conseillées).

`````markdown
```flashcards
title: Vocabulaire
cards:
  - front: Variable
    back: Un nom associé à une valeur en mémoire.
  - front: f-string
    back: Une chaîne préfixée par `f` qui insère des valeurs avec `{...}`.
```
`````

#### `parsons` — remettre les lignes dans l'ordre

`title?`, `instructions?`, `language` (défaut `python`), `lines` (**dans le BON ordre**, au moins 2 ; l'indentation fait partie de la ligne), `distractors` (lignes pièges, facultatif).
⚠ Une ligne qui se termine par `:` ou contient `: ` **doit être entre guillemets**, sinon le YAML la lit comme un objet. Les lignes indentées aussi (`"    print(x)"`). Alternative sans guillemets : un bloc `lines: |` (une ligne par ligne).

`````markdown
```parsons
title: Afficher les pairs
language: python
lines:
  - "for n in range(10):"
  - "    if n % 2 == 0:"
  - "        print(n)"
distractors:
  - "while n in range(10):"
```
`````

#### `match` — associer des paires

`title?`, `instructions?`, `pairs: [[gauche, droite], ...]` (au moins 2). Mettez entre guillemets un élément qui contient une virgule ou un deux-points.

`````markdown
```match
title: Clause et rôle
pairs:
  - [SELECT, Choisit les colonnes]
  - [WHERE, Filtre les lignes]
  - [ORDER BY, Trie le résultat]
```
`````

#### `fill` — texte à trous

`title?`, `instructions?`, `text` (**au moins un trou** `{{réponse}}` ; variantes acceptées : `{{a|b}}`), `code: true` (affichage à chasse fixe), `language?`.

`````markdown
```fill
title: Compléter
instructions: Complétez pour afficher le double.
code: true
language: python
text: |-
  nombre = 21
  double = nombre {{*}} 2
  {{print}}(double)
```
`````

#### `accordion` — sections repliables

`items: [{ title, md }]` (`md` = Markdown, au moins un élément).

`````markdown
```accordion
items:
  - title: Voir la solution
    md: |-
      On utilise `return` plutôt que `print`.
  - title: Pour aller plus loin
    md: Consultez la documentation officielle.
```
`````

#### `video`, `embed`, `image`, `file`

`url`/`src` : `https://…` ou chemin du site `/…` (pour `image` et `file`). `javascript:`, `data:` et autres schémas sont refusés.

`````markdown
```video
url: https://www.youtube.com/watch?v=rfscVS0vtbw
title: Python pour les débutants
```

```embed
url: https://www.youtube.com/embed/rfscVS0vtbw
height: 360
title: Lecteur intégré
```

```image
src: /globe.svg
alt: Un globe terrestre schématique
caption: Légende facultative.
```

```file
url: /file.svg
name: Fiche récapitulative
description: Une page A4 à imprimer.
```
`````

L'`alt` d'une image est **requis pour l'accessibilité** (avertissement s'il est vide ; mettre `alt: ""` n'est acceptable que pour une image purement décorative).

#### `mermaid` — diagramme

Code Mermaid brut dans la clôture. Une première ligne `%% caption: …` fournit la légende (facultative).

`````markdown
```mermaid
%% caption: Le trajet d'une valeur
flowchart LR
  A[Saisie] --> B[Variable] --> C[Affichage]
```
`````

#### `quiz` — voir §7.

---

## 6. Ids de blocs

- Sans `id:`, un bloc reçoit **`<type>-<rang du type dans la leçon>`** : `md-1`, `md-2`, `callout-1`, `code-1`, `quiz-1`, `quiz-2`, `exercise-1`… Ces ids sont **déterministes** : les mêmes fichiers donnent toujours les mêmes ids.
- Les quiz importés sont enregistrés avec la clé `<cours>:<leçon>:<id du bloc>` : **cette clé relie les tentatives des étudiants au quiz**. Tant que la clé ne change pas, l'import met le quiz à jour sans perdre l'historique.
- ⚠ Insérer un **autre quiz avant** un quiz existant décale `quiz-1`, `quiz-2`… Pour qu'un quiz garde son identité malgré les réorganisations, donnez-lui un `id:` explicite (`id: quiz-fin-de-module`). Idem pour les exercices/jeux dont vous voulez conserver les résultats.
- Les ids explicites : lettres, chiffres, `-` et `_`, uniques dans la leçon.
- Renommer le slug d'une leçon (nom de fichier) équivaut à supprimer l'ancienne leçon et à en créer une nouvelle (la progression associée est perdue).

---

## 7. Quiz

Bloc ` ```quiz ` (en 3 backticks si les énoncés ne contiennent pas de code ; **4 backticks sinon**, voir §8).

| Clé | Notes |
| --- | --- |
| `title` | par défaut « Quiz — <titre de la leçon> » |
| `description` | facultatif |
| `kind` | `practice` (défaut, entraînement), `graded` (noté), `final` (quiz final de cours) |
| `settings` | `passingScore` (0–100, défaut 70), `shuffleQuestions`, `shuffleChoices` (booléens), `maxAttempts`, `timeLimitMinutes`, `feedback` (`immediate` \| `end` \| `never`) |
| `questions` | liste, au moins une |

Chaque question : `type` et `prompt` (Markdown, peut contenir du code) obligatoires ; `explanation` (Markdown, **fortement recommandée**), `points` (défaut 1), `difficulty` (`facile` \| `moyen` \| `difficile`), `tags`, `id`.
Les ids de question (`q1`, `q2`…) et de choix (`c1`, `c2`…) sont générés selon la position. **Si vous réordonnez des questions d'un quiz déjà publié, donnez-leur des `id:` explicites** pour ne pas fausser les statistiques.

### Les 7 types de questions

`````markdown
```quiz
title: Exemple de chaque type
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quel est le type de `3.0` ?
    choices:
      - text: "`int`"
      - text: "`float`"
        correct: true
        feedback: Un point décimal suffit pour obtenir un `float`.
      - text: "`str`"
    explanation: Le type dépend de l'écriture du littéral.
    difficulty: facile
  - type: multiple
    prompt: Quels noms de variables sont valides ?
    choices:
      - text: "`prix_ttc`"
        correct: true
      - text: "`2eme`"
      - text: "`_total`"
        correct: true
    explanation: Un nom ne commence pas par un chiffre.
  - type: truefalse
    prompt: "`x = 5` signifie que x est égal à 5 pour toujours."
    answer: false
    explanation: C'est une affectation, pas une égalité.
  - type: short
    prompt: Quel mot-clé renvoie une valeur depuis une fonction ?
    answers:
      - return
    placeholder: Un mot-clé
    explanation: Sans `return`, la fonction renvoie `None`.
  - type: numeric
    prompt: Que vaut `17 // 5` ?
    answer: 3
    tolerance: 0
    explanation: Division entière.
  - type: ordering
    prompt: Remettez les étapes dans l'ordre.
    items:
      - Appeler la fonction
      - Exécuter son corps
      - Récupérer la valeur renvoyée
    explanation: L'appel précède l'exécution.
  - type: matching
    prompt: Associez chaque clause à son rôle.
    pairs:
      - left: SELECT
        right: Choisir les colonnes
      - left: WHERE
        right: Filtrer les lignes
    explanation: Chaque clause a un rôle précis.
```
`````

| Type | Champs propres | Règle validée |
| --- | --- | --- |
| `single` | `choices` (≥ 2 ; chaîne seule = choix faux, ou `{ text, correct?, feedback? }`) | **exactement 1** choix `correct: true` |
| `multiple` | `choices` | **au moins 1** choix correct |
| `truefalse` | `answer: true` ou `false` | — |
| `short` | `answers` (≥ 1), `regex?`, `caseSensitive?`, `placeholder?` | comparaison insensible à la casse et aux espaces ; avec `regex: true`, chaque réponse est une expression régulière valide |
| `numeric` | `answer` (nombre, point décimal), `tolerance?` (défaut 0), `unit?` | — |
| `ordering` | `items` (**dans le bon ordre**, ≥ 2) | l'affichage les mélange |
| `matching` | `pairs` : `[gauche, droite]` ou `{ left, right }` (≥ 2) | — |

Conseils : les mauvaises réponses doivent être *plausibles* (erreurs réelles d'étudiants) ; utilisez `feedback` sur un choix pour expliquer **pourquoi** il est faux ; variez les types.

Question avec du code dans l'énoncé (clôture à 4 backticks) :

`````markdown
````quiz
title: Lire du code
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      for i in range(3):
          print(i)
      ```
    choices:
      - text: "`1 2 3`"
      - text: "`0 1 2`"
        correct: true
    explanation: "`range(3)` produit 0, 1, 2."
````
`````

---

## 8. Clôtures de code imbriquées (CommonMark)

Une clôture se ferme par une ligne contenant **autant de backticks (ou plus) que l'ouverture**, du même caractère. Pour mettre une clôture de 3 backticks *dans* une autre, ouvrez la clôture extérieure avec **4 backticks** (ou avec `~~~`).

- Quiz / exercice / accordéon dont le YAML contient du code → clôture extérieure à **4 backticks** (` ````quiz `).
- Montrer du Markdown à des étudiants (cours sur le Markdown, ` ```md `) → ` ````md ` ou ` ~~~md `.
- Dans une clôture de code, **rien n'est interprété** : ni `:::`, ni ` ```quiz `.
- Une clôture jamais refermée est une **erreur** (elle avalerait tout le reste de la leçon).
- Les blocs spéciaux ne sont reconnus qu'**en début de ligne** (sans indentation) et seulement hors d'un encadré ; dans un encadré, un ` ```quiz ` resterait du simple code.

---

## 9. Erreurs fréquentes

| Symptôme | Cause | Correction |
| --- | --- | --- |
| `YAML invalide : une valeur contient « : »` | `a: Voir ceci : cela` | Entre guillemets : `a: "Voir ceci : cela"` ou bloc `a: \|-` |
| `la ligne « for x in y: » contient « : »` (parsons, ordering) | `- for x in y:` lu comme un objet | `- "for x in y:"` |
| Indentation du code perdue dans `lines` | `- print(x)` sans guillemets | `- "    print(x)"` ou `lines: \|` |
| `BAD_INDENT`, `TAB_AS_INDENT` | Tabulation ou indentation irrégulière | 2 espaces par niveau |
| Valeur interprétée bizarrement | `@`, `` ` ``, `*`, `&`, `!`, `%`, `{`, `[` en début de valeur | Entre guillemets : `text: "`int`"` |
| Le quiz s'arrête au milieu d'un énoncé | Code en 3 backticks dans un ` ```quiz ` en 3 backticks | Ouvrir avec 4 backticks |
| Texte multi-ligne tronqué ou erreur YAML | Retour à la ligne sans bloc littéral | `prompt: \|-` puis texte indenté de 2 espaces |
| `clé inconnue « choice »` | Faute de frappe (`choice` au lieu de `choices`) | Utiliser les clés documentées |
| `une question « single » doit avoir exactement 1 choix correct` | `correct: true` oublié ou en double | Un seul `correct: true` |
| Paire de `match` mal lue | Virgule ou deux-points dans un élément | `- ["gauche, avec virgule", droite]` |
| Leçon absente du cours | Fichier non listé dans `modules[].lessons` | Ajouter le nom (sans `.md`) |
| `front matter absent` | Fichier qui ne commence pas par `---` | Première ligne = `---` |
| Un `:::` apparaît dans le rendu | Encadré mal fermé / imbriqué | Une ligne `:::` seule pour fermer ; pas d'imbrication |
| Guillemets doubles à l'intérieur de guillemets doubles | `"il dit "bonjour""` | Guillemets simples extérieurs : `'il dit "bonjour"'` |

Astuce YAML : pour tout texte contenant `:`, `#`, des guillemets ou du code, utilisez un **bloc littéral** `|-` — tout ce qui est indenté dessous est pris tel quel.

---

## 10. Règles vérifiées par `content:validate`

**Erreurs (bloquantes)** : YAML invalide ; clé inconnue ; champ obligatoire manquant ; slug invalide ; leçon listée mais absente, listée deux fois, ou slug de leçon en double ; module sans leçon ; `faq[].lesson` inconnue ; parcours → cours ou école inexistants, cours en double dans un parcours ; préréglage de thème inconnu ; clôture non fermée ; encadré inconnu / non fermé / imbriqué ; `run` sur un langage non exécutable ; quiz sans question, type de question inconnu, `single` ≠ 1 bonne réponse, `multiple` sans bonne réponse, regex invalide, ids de question en double ; `parsons` < 2 lignes ; `fill` sans trou ; `exercise` sans `solution` ; URL non sûre ; ids de bloc explicites en double.

**Avertissements (non bloquants)** : leçon < 400 mots (hors code, hors leçons `kind: quiz`) ; cours sans quiz ; module à 1 leçon ; leçon sans bloc interactif ; durée manquante ; leçon orpheline ; question sans `explanation` ; exercice sans `tests` ; image sans `alt` ; choix de quiz en double ; leurre identique à une ligne correcte ; cours publié dans un parcours publié mais en brouillon.

---

## 11. Import en base (`content:sync`)

- **Idempotent** : relancer sans changement ne modifie rien (empreinte `sourceHash` par cours). Les ids existants (cours, modules, leçons, quiz) sont conservés — la progression des étudiants reste intacte.
- Leçons, quiz et FAQ **retirés des fichiers** sont supprimés en base (avec leurs données associées : progression, notes, tentatives).
- Un cours **modifié dans l'application** (champ `appEditedAt`) n'est **jamais écrasé** sans `--force` ; il en va de même d'un cours créé dans l'application avec le même slug.
- Les cours supprimés de `content/` restent en base (signalés dans le récapitulatif).
- Les modules sont associés **par position** (réordonner deux modules réutilise leurs ids dans l'ordre) ; les leçons par **slug**, les quiz par **clé**, les FAQ par **texte de la question**.

---

## 12. Check-list qualité avant de rendre

- [ ] `npm run content:validate` : **0 erreur**, et un minimum d'avertissements (justifiés).
- [ ] Chaque leçon commence par `---`, a `title`, `duration`, et est listée dans `course.yaml`.
- [ ] Les `objectives` du cours sont tous travaillés **et** évalués (quiz/exercices).
- [ ] Au moins **deux blocs interactifs** par leçon ; un quiz de fin de leçon (3 à 5 questions variées) ; un quiz de fin de module ; un quiz final (`kind: final`) et un mini-projet pour le cours.
- [ ] Tout code est **correct et exécutable tel quel** (versions actuelles) ; les `tests` d'exercices passent avec la `solution`.
- [ ] Chaque question a une `explanation` ; les mauvaises réponses sont plausibles ; les bonnes réponses ne sont pas toujours la plus longue ni au même rang.
- [ ] Chaque image a un `alt` ; les liens sont en `https://`.
- [ ] Aucune mention d'école dans les leçons (l'alignement se fait dans les parcours).
- [ ] Français soigné : vouvoiement, phrases courtes, termes techniques définis à leur première apparition.
- [ ] `npm run content:sync` puis relecture dans l'application (lecteur de leçon) : rendu des encadrés, du code, des quiz.
