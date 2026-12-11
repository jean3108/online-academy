---
title: Le flux normal et le positionnement
summary: Comprendre display et le flux, puis utiliser relative, absolute, fixed, sticky et z-index.
duration: 30
kind: lesson
---

Vous voulez épingler un badge « Nouveau » dans le coin d'une carte, ou garder l'en-tête visible quand on défile. Sans comprendre comment le navigateur place les éléments par défaut, on empile les astuces et la page devient fragile. Cette leçon pose les règles du jeu avant d'attaquer Flexbox et Grid.

**Objectifs de la leçon**

- Expliquer le flux normal et le rôle de la propriété `display`.
- Choisir entre `static`, `relative`, `absolute`, `fixed` et `sticky`.
- Décaler un élément avec `top`, `right`, `bottom`, `left` et superposer avec `z-index`.
- Gérer le débordement avec `overflow`.

## Le flux normal et `display`

Sans aucune règle, les éléments se placent dans le **flux normal** : les blocs s'empilent verticalement, les éléments en ligne s'alignent horizontalement et reviennent à la ligne en bout d'espace. Le comportement dépend de la propriété `display`.

| Valeur | Effet |
| --- | --- |
| `block` | Occupe toute la largeur, commence une nouvelle ligne ; accepte `width`, `height` et marges verticales |
| `inline` | Reste dans la ligne de texte ; **ignore** `width`, `height` et les marges verticales |
| `inline-block` | Reste dans la ligne mais accepte largeur, hauteur et marges |
| `none` | L'élément disparaît complètement, sans occuper de place |
| `flex`, `grid` | Active la mise en page Flexbox ou Grid pour les enfants (leçons suivantes) |

```html run
<p>Voici trois étiquettes :
  <span class="tag">HTML</span>
  <span class="tag">CSS</span>
  <span class="tag">Web</span>
</p>

<style>
  .tag {
    background: lightsteelblue;
    padding: 0.5rem 1rem;
    margin: 1rem 0;
    width: 200px;           /* ignoré tant que display reste inline */
    /* Décommentez la ligne suivante pour qu'ils respectent la largeur et les marges */
    /* display: inline-block; */
  }
</style>
```

:::warning `display: none` n'est pas `visibility: hidden`
`display: none` retire l'élément du flux **et** de l'arbre d'accessibilité. `visibility: hidden` le rend invisible mais garde sa place. Pour masquer un texte visuellement tout en le gardant pour les lecteurs d'écran, on utilise une classe « visually-hidden » à base de `position: absolute` et de dimensions minuscules.
:::

## `position` : sortir du flux (ou pas)

La propriété `position` définit comment un élément est placé. Les propriétés `top`, `right`, `bottom` et `left` n'ont d'effet que si `position` n'est pas `static`.

```mermaid
%% caption: Le choix de la valeur de position
flowchart TD
  A{Que voulez-vous ?} -->|Rien de spécial| S[static : valeur par défaut]
  A -->|Décaler un peu sans casser le flux| R[relative]
  A -->|Placer par rapport à un parent| AB[absolute]
  A -->|Coller à la fenêtre| F[fixed]
  A -->|Coller après un certain défilement| ST[sticky]
```

| Valeur | Comportement |
| --- | --- |
| `static` | Position normale dans le flux (défaut) ; `top`, `left`… sont ignorés |
| `relative` | Reste dans le flux, mais peut être décalé par rapport à **sa position d'origine** ; l'espace d'origine reste réservé |
| `absolute` | Retiré du flux ; positionné par rapport à son **plus proche ancêtre positionné** (sinon la page) |
| `fixed` | Retiré du flux ; positionné par rapport à la **fenêtre** et ne bouge pas au défilement |
| `sticky` | Se comporte comme `relative` puis se « colle » à une position quand on défile jusqu'à elle |

Le motif le plus courant combine deux positions : un parent en `position: relative` (sans décalage) sert de **repère** à un enfant en `position: absolute`.

```html run
<div class="carte">
  <span class="badge">Nouveau</span>
  <h2>Cours de CSS</h2>
  <p>Une carte avec un badge placé dans le coin supérieur droit.</p>
</div>

<style>
  .carte {
    position: relative;        /* repère pour le badge */
    width: 16rem;
    padding: 1.5rem 1rem 1rem;
    border: 2px solid steelblue;
    border-radius: 8px;
    font-family: sans-serif;
  }
  .badge {
    position: absolute;        /* placé par rapport à .carte */
    top: -0.75rem;
    right: 0.75rem;
    background: crimson;
    color: white;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
  }
</style>
```

Si vous retirez `position: relative` de `.carte`, le badge se repère par rapport à la page entière et saute en haut à droite de la fenêtre. C'est l'erreur la plus fréquente avec `absolute`.

## Superposer avec `z-index`

Quand deux éléments se chevauchent, celui qui vient plus tard dans le code passe devant. La propriété `z-index` change l'ordre : plus la valeur est grande, plus l'élément est devant. Elle ne s'applique qu'aux éléments positionnés (et aux enfants de conteneurs flex ou grid).

```html run
<div class="pile">
  <div class="bloc bleu">1</div>
  <div class="bloc rouge">2</div>
</div>

<style>
  .pile { position: relative; height: 8rem; }
  .bloc { position: absolute; width: 6rem; height: 6rem; color: white; font: bold 2rem sans-serif; padding: .5rem; }
  .bleu  { background: royalblue; left: 0; top: 0; z-index: 2; }
  .rouge { background: crimson; left: 3rem; top: 2rem; z-index: 1; }
  /* Échangez les z-index pour inverser l'ordre */
</style>
```

:::tip Un en-tête qui reste visible
`position: sticky; top: 0;` colle l'en-tête en haut de la fenêtre dès qu'on atteint sa position. Plus simple et plus fluide que `fixed`, car l'élément reste dans le flux et ne recouvre pas le contenu qui suit.
:::

## Gérer le débordement

Quand le contenu est plus grand que sa boîte, il **déborde**. La propriété `overflow` décide du comportement : `visible` (défaut, le contenu dépasse), `hidden` (coupé), `scroll` (barres de défilement), `auto` (barres seulement si nécessaire).

```html run
<div class="zone">
  Ce texte est volontairement long pour dépasser de la zone qui le contient. Essayez de remplacer auto par hidden ou visible et observez la différence de comportement de la zone.
</div>

<style>
  .zone { width: 12rem; height: 4rem; border: 2px solid gray; overflow: auto; font-family: sans-serif; }
</style>
```

## Exercices

```exercise
title: Un bouton fixé en bas à droite
language: html
instructions: |-
  Le bouton « ↑ Haut » doit rester **fixé** à 1 rem du bord bas et du bord droit de la fenêtre, quel que soit le défilement. Complétez la règle `.haut`, sans modifier le HTML.
starter: |-
  <p>Défilez dans cette longue page.</p>
  <div style="height: 150vh"></div>
  <a class="haut" href="#">↑ Haut</a>

  <style>
    .haut {
      background: navy;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 999px;
      text-decoration: none;
      /* À compléter */
    }
  </style>
solution: |-
  <p>Défilez dans cette longue page.</p>
  <div style="height: 150vh"></div>
  <a class="haut" href="#">↑ Haut</a>

  <style>
    .haut {
      background: navy;
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 999px;
      text-decoration: none;
      position: fixed;
      bottom: 1rem;
      right: 1rem;
    }
  </style>
hints:
  - Il faut une position liée à la fenêtre, pas au parent.
  - "`position: fixed` puis les décalages `bottom` et `right`."
```

```match
title: Valeur de position et comportement
pairs:
  - [static, Position normale du flux ; top et left sont ignorés]
  - [relative, Décalé depuis sa position d'origine ; l'espace reste réservé]
  - [absolute, Retiré du flux ; repéré par l'ancêtre positionné le plus proche]
  - [fixed, Collé à la fenêtre ; ne bouge pas au défilement]
  - [sticky, Normal puis collé à un seuil de défilement]
```

````quiz
title: Quiz — Flux et positionnement
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: "Vous appliquez `width: 200px` à un `<span>` sans autre règle. Que se passe-t-il ?"
    choices:
      - text: La largeur est ignorée.
        correct: true
      - text: Le span mesure 200 px de large.
        feedback: Un élément `inline` ignore `width` et `height`.
      - text: Le span devient un bloc.
    explanation: "Les éléments `inline` ne prennent pas `width`/`height`. Il faut `display: inline-block` (ou `block`)."
    difficulty: moyen
  - type: single
    prompt: "Un enfant en `position: absolute` s'affiche en haut de la fenêtre au lieu de rester dans sa carte. Quelle est la cause la plus probable ?"
    choices:
      - text: "L'enfant a besoin de `display: block`."
      - text: L'enfant n'a pas de `z-index`.
      - text: "La carte n'a pas `position: relative` (ni aucune autre position)."
        correct: true
    explanation: Un élément absolu se repère par rapport à l'ancêtre positionné le plus proche ; sans ancêtre positionné, c'est la page.
    difficulty: moyen
  - type: truefalse
    prompt: "`top: 20px` déplace un élément qui a `position: static`."
    answer: false
    explanation: Les décalages ne fonctionnent que sur un élément positionné (relative, absolute, fixed ou sticky).
    difficulty: moyen
  - type: single
    prompt: Quelle valeur garde l'espace d'origine de l'élément réservé quand on le décale ?
    choices:
      - text: "`absolute`"
      - text: "`relative`"
        correct: true
      - text: "`fixed`"
    explanation: "`absolute` et `fixed` sortent l'élément du flux : sa place d'origine est reprise par les voisins."
    difficulty: moyen
  - type: short
    prompt: Quelle propriété contrôle l'ordre de superposition de deux éléments positionnés ?
    answers:
      - z-index
      - "`z-index`"
    explanation: "`z-index` : la valeur la plus élevée passe devant."
    difficulty: facile
````

:::remember À retenir
- Le flux normal empile les blocs et aligne les éléments en ligne ; `display` change ce comportement.
- `relative` décale en gardant l'espace ; `absolute` se repère par rapport à l'ancêtre positionné ; `fixed` se colle à la fenêtre ; `sticky` se colle après défilement.
- Le duo « parent `relative` + enfant `absolute` » place un badge ou une icône dans un coin.
- `z-index` ordonne la superposition ; `overflow` gère le contenu qui déborde.

Pour disposer des éléments proprement en ligne ou en colonne, rendez-vous dans la leçon Flexbox.
:::
