---
title: "Flexbox : aligner et répartir sur un axe"
summary: Conteneur flex, axes, justify-content, align-items, gap, wrap et propriétés des éléments.
duration: 35
kind: lesson
---

Centrer un élément verticalement a longtemps été la blague récurrente du CSS. Barre de navigation, rangée de boutons, carte avec pied de page collé en bas : avec Flexbox, ces cas courants se règlent en deux ou trois lignes. Mais pour s'en servir sans tâtonner, il faut comprendre le modèle des deux axes.

**Objectifs de la leçon**

- Activer Flexbox et identifier l'axe principal et l'axe transversal.
- Aligner et répartir avec `justify-content`, `align-items` et `gap`.
- Gérer le retour à la ligne et la croissance des éléments avec `flex-wrap` et `flex`.
- Réaliser une barre de navigation et un centrage parfait.

## Activer Flexbox

Flexbox s'applique à un **conteneur** (le parent) et organise ses **enfants directs** (les éléments flex). Une seule déclaration suffit pour commencer : `display: flex`. Les enfants se placent alors **côte à côte** sur un axe.

```html run
<div class="rangee">
  <div>Un</div>
  <div>Deux</div>
  <div>Trois</div>
</div>

<style>
  .rangee { display: flex; gap: 1rem; }
  .rangee div { background: lightsteelblue; padding: 1rem; font-family: sans-serif; }
</style>
```

Sans `display: flex`, les trois `div` s'empileraient. Avec, ils se placent en ligne, et `gap` règle l'espace entre eux (plus propre que des marges).

## Deux axes

Tout dépend de deux axes perpendiculaires.

```mermaid
%% caption: Les deux axes de Flexbox (flex-direction: row)
flowchart LR
  A[Axe principal : horizontal par défaut] --- B[Axe transversal : vertical par défaut]
```

- **L'axe principal** suit `flex-direction` : `row` (défaut, de gauche à droite) ou `column` (de haut en bas). Les propriétés `justify-content` et les tailles `flex` agissent dessus.
- **L'axe transversal** lui est perpendiculaire. `align-items` agit dessus.

Si vous passez en `flex-direction: column`, les rôles s'inversent : `justify-content` devient vertical. C'est la raison pour laquelle on parle d'axes et non de « horizontal » et « vertical ».

## Aligner et répartir

| Propriété (sur le conteneur) | Rôle |
| --- | --- |
| `flex-direction` | `row` ou `column` : définit l'axe principal |
| `justify-content` | Répartit sur l'axe principal : `flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly` |
| `align-items` | Aligne sur l'axe transversal : `stretch` (défaut), `flex-start`, `center`, `flex-end` |
| `flex-wrap` | `nowrap` (défaut) ou `wrap` : autorise le retour à la ligne |
| `gap` | Espace entre les éléments |

Voici le célèbre **centrage parfait** : horizontal et vertical, avec deux propriétés.

```html run
<div class="centre">
  <p>Centré !</p>
</div>

<style>
  .centre {
    display: flex;
    justify-content: center;  /* axe principal : horizontal */
    align-items: center;      /* axe transversal : vertical */
    height: 10rem;
    background: lightyellow;
    border: 2px dashed goldenrod;
    font-family: sans-serif;
  }
</style>
```

Et une **barre de navigation** classique : le logo à gauche, les liens à droite.

```html run
<header class="bar">
  <strong class="logo">MonSite</strong>
  <nav>
    <ul>
      <li><a href="#">Accueil</a></li>
      <li><a href="#">Cours</a></li>
      <li><a href="#">Contact</a></li>
    </ul>
  </nav>
</header>

<style>
  .bar { display: flex; justify-content: space-between; align-items: center;
         padding: 0.75rem 1rem; background: #0b3d6b; font-family: sans-serif; }
  .logo { color: white; }
  .bar ul { display: flex; gap: 1.5rem; list-style: none; margin: 0; padding: 0; }
  .bar a { color: white; text-decoration: none; }
  .bar a:hover { text-decoration: underline; }
</style>
```

Remarquez que la liste de liens est elle-même un conteneur flex : les mises en page Flexbox s'imbriquent naturellement.

## Les propriétés des éléments

Les enfants disposent de leurs propres réglages, résumés par le raccourci `flex`.

| Propriété | Rôle |
| --- | --- |
| `flex-grow` | Part de l'espace libre que l'élément absorbe (0 par défaut) |
| `flex-shrink` | Capacité à se réduire quand l'espace manque (1 par défaut) |
| `flex-basis` | Taille de départ sur l'axe principal |
| `flex: 1` | Raccourci : l'élément se répartit l'espace libre équitablement |
| `align-self` | Surcharge `align-items` pour un seul élément |
| `order` | Change l'ordre visuel (à utiliser avec prudence : le clavier suit l'ordre du code) |

```html run
<div class="ligne">
  <aside>Menu (fixe)</aside>
  <main>Contenu principal : il prend tout l'espace restant grâce à flex: 1.</main>
</div>

<style>
  .ligne { display: flex; gap: 1rem; font-family: sans-serif; }
  aside { flex: 0 0 8rem; background: lightcoral; padding: 1rem; }
  main  { flex: 1; background: lightgreen; padding: 1rem; }
</style>
```

Ici `flex: 0 0 8rem` signifie « ne grandis pas, ne rétrécis pas, base de 8 rem » ; `flex: 1` signifie « prends le reste ».

Avec `flex-wrap: wrap`, une galerie se répartit sur plusieurs lignes, et un `flex: 1 1 12rem` fait que chaque carte mesure au moins environ 12 rem avant de passer à la ligne.

:::tip Quand choisir Flexbox ?
Flexbox excelle pour un contenu à **une dimension** : une rangée ou une colonne. Quand vous voulez contrôler lignes **et** colonnes ensemble, passez à Grid (leçon suivante).
:::

:::warning Ordre visuel et ordre du code
`order` et `flex-direction: row-reverse` changent l'affichage mais pas l'ordre de tabulation ni de lecture. Gardez les deux cohérents sous peine de perdre les utilisateurs du clavier.
:::

## Exercices

```exercise
title: Une barre d'actions
language: html
instructions: |-
  Faites de `.actions` un conteneur Flexbox : les trois boutons doivent être alignés sur une ligne, séparés par `1rem`, et poussés à **droite** du conteneur. Le bouton « Annuler » doit rester à gauche, isolé des deux autres (utilisez `margin-right: auto` sur lui).
starter: |-
  <div class="actions">
    <button class="annuler">Annuler</button>
    <button>Enregistrer</button>
    <button>Publier</button>
  </div>

  <style>
    .actions {
      border: 1px solid gray;
      padding: 1rem;
      /* À compléter */
    }
    .annuler {
      /* À compléter */
    }
  </style>
solution: |-
  <div class="actions">
    <button class="annuler">Annuler</button>
    <button>Enregistrer</button>
    <button>Publier</button>
  </div>

  <style>
    .actions {
      border: 1px solid gray;
      padding: 1rem;
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }
    .annuler {
      margin-right: auto;
    }
  </style>
hints:
  - "`display: flex` active la rangée ; `gap` règle l'espacement."
  - "`justify-content: flex-end` pousse les éléments à droite de l'axe principal."
  - Une marge `auto` absorbe l'espace libre et repousse les voisins.
```

```fill
title: Les propriétés Flexbox
instructions: Complétez le CSS pour centrer le contenu dans les deux directions.
code: true
language: css
text: |-
  .boite {
    {{display}}: flex;
    justify-content: {{center}};
    {{align-items}}: center;
    gap: 1rem;
  }
```

````quiz
title: Quiz — Flexbox
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: "Dans un conteneur avec `flex-direction: row`, quelle propriété répartit les éléments horizontalement ?"
    choices:
      - text: "`justify-content`"
        correct: true
      - text: "`align-items`"
        feedback: "`align-items` agit sur l'axe transversal, ici vertical."
      - text: "`flex-wrap`"
    explanation: "`justify-content` agit sur l'axe principal, qui est horizontal en `row`."
    difficulty: facile
  - type: single
    prompt: "Vous passez à `flex-direction: column`. Que fait maintenant `justify-content` ?"
    choices:
      - text: Il agit toujours horizontalement.
      - text: Il ne fait plus rien.
      - text: Il agit verticalement, car l'axe principal est devenu vertical.
        correct: true
    explanation: Les axes suivent la direction. `justify-content` agit toujours sur l'axe principal, quel qu'il soit.
    difficulty: moyen
  - type: truefalse
    prompt: "`display: flex` sur un conteneur s'applique à tous ses descendants, y compris petits-enfants."
    answer: false
    explanation: Seuls les enfants directs deviennent des éléments flex. Un petit-enfant a besoin que son propre parent soit un conteneur flex.
    difficulty: moyen
  - type: single
    prompt: Dans une rangée, `main` doit prendre tout l'espace restant à côté d'un menu de largeur fixe. Quelle règle l'exprime le mieux sur `main` ?
    choices:
      - text: "`width: 100%`"
        feedback: Cela dépasserait avec le menu à côté, sauf rétrécissement.
      - text: "`flex: 1`"
        correct: true
      - text: "`order: 1`"
    explanation: "`flex: 1` donne à l'élément une part de l'espace libre : il s'étire pour remplir le reste."
    difficulty: moyen
  - type: short
    prompt: Quelle propriété ajoute un espace régulier entre les éléments d'un conteneur flex, sans utiliser de marges ?
    answers:
      - gap
      - "`gap`"
    explanation: "`gap` règle l'espacement entre éléments, sans espace superflu aux extrémités."
    difficulty: facile
````

:::remember À retenir
- `display: flex` sur le parent organise ses enfants directs sur un **axe principal**.
- `justify-content` agit sur l'axe principal, `align-items` sur l'axe transversal ; `flex-direction` choisit l'axe.
- `gap` espace les éléments, `flex-wrap: wrap` autorise le retour à la ligne, `flex: 1` répartit l'espace libre.
- Centrage parfait : `display: flex; justify-content: center; align-items: center`.

Pour composer des grilles à deux dimensions, voici CSS Grid.
:::
