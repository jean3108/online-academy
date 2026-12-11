---
title: "CSS Grid : composer des mises en page en deux dimensions"
summary: Définir colonnes et lignes, placer les éléments, zones nommées et grilles adaptatives.
duration: 35
kind: lesson
---

Une galerie de cartes alignées en colonnes, une page avec en-tête, barre latérale, contenu et pied de page : ces dispositions demandent de contrôler lignes **et** colonnes en même temps. Flexbox peut s'en approcher, mais Grid est l'outil conçu pour cela, et il est étonnamment simple.

**Objectifs de la leçon**

- Créer une grille avec `grid-template-columns` et l'unité `fr`.
- Placer des éléments par lignes ou par zones nommées.
- Réaliser une grille adaptative avec `repeat`, `auto-fit` et `minmax`.
- Choisir entre Flexbox et Grid.

## Une grille en trois lignes

Comme pour Flexbox, on active Grid sur le parent avec `display: grid`, puis on décrit les colonnes. Les enfants directs se placent automatiquement, de gauche à droite puis de haut en bas.

```html run
<div class="grille">
  <div>1</div><div>2</div><div>3</div>
  <div>4</div><div>5</div><div>6</div>
</div>

<style>
  .grille {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 1rem;
  }
  .grille div { background: lightsteelblue; padding: 1.5rem; text-align: center; font: bold 1.2rem sans-serif; }
</style>
```

La nouvelle unité **`fr`** (*fraction*) représente une part de l'espace disponible. `1fr 1fr 1fr` = trois colonnes égales ; `1fr 2fr` = la deuxième colonne est deux fois plus large que la première. On peut mélanger : `12rem 1fr` donne une colonne fixe de 12 rem et une colonne qui prend le reste.

La fonction `repeat()` évite la répétition : `repeat(3, 1fr)` équivaut à `1fr 1fr 1fr`.

| Propriété (sur le conteneur) | Rôle |
| --- | --- |
| `grid-template-columns` | Définit les colonnes |
| `grid-template-rows` | Définit les lignes (souvent inutile : elles se créent seules) |
| `gap` | Espace entre lignes et colonnes (`row-gap`, `column-gap`) |
| `justify-items`, `align-items` | Alignent les éléments dans leur cellule |
| `grid-auto-rows` | Hauteur des lignes créées automatiquement |

## Placer et étendre des éléments

Les lignes de la grille sont numérotées à partir de 1 ; une grille de 3 colonnes a 4 lignes verticales (numérotées 1 à 4). Un élément peut s'étendre sur plusieurs cellules.

```html run
<div class="grille">
  <div class="large">Large : 2 colonnes</div>
  <div>B</div>
  <div>C</div>
  <div class="haut">Haut : 2 lignes</div>
  <div>E</div>
  <div>F</div>
</div>

<style>
  .grille { display: grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; }
  .grille div { background: lightgreen; padding: 1rem; font-family: sans-serif; }
  .large { grid-column: span 2; background: gold !important; }
  .haut  { grid-row: span 2; background: lightcoral !important; }
</style>
```

`grid-column: span 2` signifie « occupe 2 colonnes ». On peut aussi viser des lignes précises : `grid-column: 1 / 3` va de la ligne 1 à la ligne 3.

## Les zones nommées

Pour une page entière, on **dessine** la disposition avec `grid-template-areas`. Chaque chaîne représente une ligne ; chaque mot, une cellule.

```html run
<div class="page">
  <header>En-tête</header>
  <nav>Navigation</nav>
  <main>Contenu principal</main>
  <footer>Pied de page</footer>
</div>

<style>
  .page {
    display: grid;
    grid-template-columns: 10rem 1fr;
    grid-template-areas:
      "entete entete"
      "menu   contenu"
      "pied   pied";
    gap: .5rem;
    min-height: 14rem;
    font-family: sans-serif;
  }
  header { grid-area: entete; background: lightsteelblue; padding: .5rem; }
  nav    { grid-area: menu;   background: khaki;          padding: .5rem; }
  main   { grid-area: contenu; background: lightgreen;    padding: .5rem; }
  footer { grid-area: pied;   background: lightcoral;     padding: .5rem; }
</style>
```

Le code se lit comme un plan : on **voit** la page. Pour réorganiser sur mobile, il suffira de changer les chaînes dans une media query (leçon sur le responsive).

## Une grille adaptative sans media query

La combinaison `repeat(auto-fit, minmax(…, 1fr))` crée autant de colonnes que possible, chacune d'au moins une largeur minimale, et les étire pour remplir la ligne.

```html run
<div class="cartes">
  <article>Carte 1</article><article>Carte 2</article><article>Carte 3</article>
  <article>Carte 4</article><article>Carte 5</article>
</div>

<style>
  .cartes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: 1rem;
  }
  .cartes article { background: #fff3cd; border: 1px solid goldenrod; padding: 1.5rem; font-family: sans-serif; }
  /* Redimensionnez la fenêtre : le nombre de colonnes s'adapte tout seul */
</style>
```

C'est l'un des motifs les plus utiles du CSS moderne : une galerie qui passe de 1 à 4 colonnes sans écrire une seule règle de breakpoint.

## Flexbox ou Grid ?

| Question | Réponse |
| --- | --- |
| Je dispose des éléments sur une **seule** ligne ou colonne ? | Flexbox |
| Je veux contrôler lignes **et** colonnes ? | Grid |
| La taille du contenu doit dicter la mise en page ? | Flexbox |
| La mise en page doit dicter la taille du contenu ? | Grid |
| Un composant à l'intérieur d'une page ? | Souvent Flexbox ; Grid pour la page |

Les deux se combinent : une page en Grid, avec une barre de navigation en Flexbox à l'intérieur de l'en-tête.

:::tip Les outils de développement dessinent la grille
Dans Firefox et Chrome, un petit badge « grid » à côté d'un élément active la superposition qui montre lignes, colonnes et numéros. Précieux pour comprendre ce qu'on a écrit.
:::

## Exercices

```exercise
title: Une galerie de trois colonnes
language: html
instructions: |-
  Transformez `.galerie` en grille de **trois colonnes égales** avec `1.5rem` d'espace, et faites occuper à la première image **deux colonnes** (`.vedette`).
starter: |-
  <div class="galerie">
    <div class="vedette">Vedette</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
    <div>5</div>
  </div>

  <style>
    .galerie {
      /* À compléter */
    }
    .vedette {
      /* À compléter */
    }
    .galerie div { background: lightsteelblue; padding: 1.5rem; font-family: sans-serif; }
  </style>
solution: |-
  <div class="galerie">
    <div class="vedette">Vedette</div>
    <div>2</div>
    <div>3</div>
    <div>4</div>
    <div>5</div>
  </div>

  <style>
    .galerie {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }
    .vedette {
      grid-column: span 2;
    }
    .galerie div { background: lightsteelblue; padding: 1.5rem; font-family: sans-serif; }
  </style>
hints:
  - "`display: grid` puis `grid-template-columns`."
  - "`repeat(3, 1fr)` donne trois colonnes égales."
  - "`grid-column: span 2` étend l'élément sur deux colonnes."
```

```match
title: Propriété Grid et rôle
pairs:
  - [grid-template-columns, Définit le nombre et la largeur des colonnes]
  - [fr, Unité représentant une part de l'espace disponible]
  - [grid-template-areas, Dessine la page avec des zones nommées]
  - ["grid-column: span 2", Étend un élément sur deux colonnes]
```

````quiz
title: Quiz — CSS Grid
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: "Que produit `grid-template-columns: 1fr 2fr` ?"
    choices:
      - text: Deux colonnes égales
      - text: Deux colonnes, la seconde deux fois plus large que la première
        correct: true
      - text: Une colonne de 1 px et une de 2 px
        feedback: "`fr` n'est pas une unité de pixel, mais une fraction de l'espace disponible."
    explanation: "`fr` répartit l'espace disponible en parts proportionnelles."
    difficulty: facile
  - type: single
    prompt: Vous voulez une galerie dont le nombre de colonnes s'adapte à la largeur disponible, chaque colonne mesurant au moins 12 rem. Quelle déclaration convient ?
    choices:
      - text: "`grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr))`"
        correct: true
      - text: "`grid-template-columns: 12rem`"
      - text: "`grid-template-columns: repeat(3, 12rem)`"
    explanation: "`auto-fit` crée autant de colonnes que possible, `minmax(12rem, 1fr)` impose le minimum de 12 rem et laisse les colonnes se partager le reste."
    difficulty: difficile
  - type: truefalse
    prompt: "Grid et Flexbox sont exclusifs : on ne peut pas imbriquer l'un dans l'autre."
    answer: false
    explanation: "Ils se combinent très bien : une page en Grid, avec des composants en Flexbox à l'intérieur."
    difficulty: facile
  - type: short
    prompt: Quelle propriété décrit une mise en page sous forme de zones nommées ? (nom complet)
    answers:
      - grid-template-areas
      - "`grid-template-areas`"
    explanation: "`grid-template-areas` associe des chaînes à des zones, et `grid-area` rattache chaque élément à sa zone."
    difficulty: moyen
  - type: single
    prompt: Pour aligner des boutons sur une seule ligne et les répartir, quel outil est le plus naturel ?
    choices:
      - text: Flexbox
        correct: true
      - text: Grid avec zones nommées
      - text: Des tableaux HTML
        feedback: Un tableau sert aux données, jamais à la mise en page.
    explanation: Pour un seul axe, Flexbox est le plus simple. Grid devient pertinent quand lignes et colonnes se contrôlent ensemble.
    difficulty: moyen
````

:::remember À retenir
- `display: grid` plus `grid-template-columns` crée une grille ; l'unité `fr` répartit l'espace disponible.
- `grid-column: span n` étend un élément ; `grid-template-areas` dessine la page en zones nommées.
- `repeat(auto-fit, minmax(…, 1fr))` produit des grilles adaptatives sans media query.
- Flexbox pour un axe, Grid pour deux ; on les combine.

Testez maintenant vos connaissances de mise en page avec le quiz du module.
:::
