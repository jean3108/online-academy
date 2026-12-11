---
title: Le modèle de boîte et les unités
summary: Content, padding, border, margin, box-sizing, et choisir entre px, em, rem, %, vw.
duration: 35
kind: lesson
---

Vous donnez `width: 300px` à un bloc, ajoutez un peu de marge intérieure et une bordure, et soudain il déborde de son conteneur. Pas de bug : le navigateur a fait exactement ce qu'on lui a demandé, en additionnant. Comprendre le modèle de boîte, c'est comprendre pourquoi les éléments occupent la place qu'ils occupent.

**Objectifs de la leçon**

- Décrire les quatre couches d'une boîte : contenu, padding, bordure, marge.
- Utiliser `box-sizing: border-box` pour des dimensions prévisibles.
- Comprendre la fusion des marges verticales.
- Choisir une unité adaptée : `px`, `%`, `em`, `rem`, `vw`, `vh`.

## Tout élément est une boîte

Le navigateur dessine chaque élément comme un rectangle à quatre couches, de l'intérieur vers l'extérieur.

```mermaid
%% caption: Les couches d'une boîte, de l'intérieur vers l'extérieur
flowchart LR
  C[Contenu : texte, image] --> P[padding : espace intérieur]
  P --> B[border : bordure]
  B --> M[margin : espace extérieur]
```

| Couche | Propriété | Rôle |
| --- | --- | --- |
| Contenu | `width`, `height` | La zone du texte ou de l'image |
| Padding | `padding` | Espace entre le contenu et la bordure ; il est coloré par le fond |
| Bordure | `border` | Le trait autour du padding |
| Marge | `margin` | Espace transparent qui sépare de ses voisins |

Les raccourcis acceptent une à quatre valeurs : `padding: 10px` (partout), `padding: 10px 20px` (haut-bas, gauche-droite), `padding: 10px 20px 5px` (haut, gauche-droite, bas), `padding: 10px 20px 5px 0` (haut, droite, bas, gauche : sens des aiguilles d'une montre).

```html run
<div class="boite">Une boîte</div>

<style>
  .boite {
    width: 200px;
    padding: 20px;
    border: 5px solid navy;
    margin: 30px;
    background: lightsteelblue;
  }
</style>
```

Ouvrez les outils de développement (F12), inspectez la boîte : un schéma coloré montre contenu, padding, bordure et marge avec leurs valeurs.

## Le piège de la largeur : `box-sizing`

Par défaut, `width` ne mesure que le **contenu**. Notre boîte ci-dessus occupe donc `200 + 2×20 + 2×5 = 250 px` de large, hors marges. Ajoutez du padding et la boîte grossit : c'est le comportement `content-box`.

Avec `box-sizing: border-box`, `width` inclut padding et bordure : la boîte mesure exactement 200 px, et c'est le contenu qui se réduit. Beaucoup plus intuitif.

```html run
<div class="a">content-box : 200 px + padding + bordure</div>
<div class="b">border-box : 200 px au total</div>

<style>
  div { width: 200px; padding: 20px; border: 5px solid navy; margin-bottom: 10px; }
  .a { box-sizing: content-box; background: lightcoral; }
  .b { box-sizing: border-box;  background: lightgreen; }
</style>
```

:::tip La réinitialisation à connaître
Presque toutes les feuilles de style modernes commencent par :
```css
*, *::before, *::after { box-sizing: border-box; }
```
Ainsi, la largeur que vous écrivez est la largeur que vous obtenez.
:::

## Les marges : centrage et fusion

Une marge extérieure sépare la boîte de ses voisines. Deux comportements surprennent les débutants.

**Le centrage horizontal** d'un bloc de largeur fixée se fait avec `margin: 0 auto` : les marges gauche et droite se partagent l'espace restant.

**La fusion des marges verticales** : quand la marge basse d'un élément touche la marge haute du suivant, elles ne s'additionnent pas ; c'est la plus grande qui s'applique. Un paragraphe avec `margin-bottom: 30px` suivi d'un autre avec `margin-top: 20px` laisse 30 px entre eux, pas 50.

```html run
<p class="p1">Premier paragraphe (marge basse 30 px)</p>
<p class="p2">Deuxième paragraphe (marge haute 20 px) : l'écart entre les deux est de 30 px.</p>

<div class="centre">Un bloc centré de 60 % de large</div>

<style>
  .p1 { margin: 0 0 30px; background: #eef; }
  .p2 { margin: 20px 0 0; background: #efe; }
  .centre { width: 60%; margin: 2rem auto; padding: 1rem; background: gold; box-sizing: border-box; }
</style>
```

## Choisir ses unités

| Unité | Nature | Référence | Usage conseillé |
| --- | --- | --- | --- |
| `px` | Absolue | Pixel de l'écran | Bordures fines, ombres, détails |
| `%` | Relative | Dimension du parent | Largeurs fluides |
| `em` | Relative | Taille de police de l'élément | Espacements proportionnels au texte |
| `rem` | Relative | Taille de police de la racine (`html`) | **Tailles de texte, espacements** |
| `vw`, `vh` | Relative | 1 % de la largeur / hauteur de la fenêtre | Éléments plein écran, titres fluides |
| `ch` | Relative | Largeur du caractère « 0 » | Longueur de ligne de texte |

Par défaut, `1rem` vaut 16 px, mais l'utilisateur peut augmenter cette taille de base dans les réglages de son navigateur. Un texte en `rem` suit ce réglage ; un texte en `px` l'ignore. C'est une raison d'accessibilité de préférer `rem`.

```html run
<p class="px">Texte en 20px : fixe.</p>
<p class="rem">Texte en 1.25rem : proportionnel à la taille de base.</p>
<p class="mesure">Ce paragraphe limite sa largeur à 40ch afin de rester agréable à lire : une ligne idéale compte environ 60 à 75 caractères.</p>

<style>
  .px { font-size: 20px; }
  .rem { font-size: 1.25rem; }
  .mesure { max-width: 40ch; }
</style>
```

:::warning Le piège de `em`
`em` se compose avec l'héritage : dans un élément déjà en `1.5em`, un enfant en `1.5em` mesure `1.5 × 1.5 = 2.25` fois la base. Pour des tailles de texte prévisibles, `rem` évite ce piège.
:::

## Exercices

```exercise
title: Une carte aux dimensions exactes
language: html
instructions: |-
  La carte doit mesurer **exactement 300 px de large** (padding et bordure compris), avoir 16 px de padding, une bordure de 2 px, et être centrée horizontalement dans la page. Complétez la règle `.carte`.
starter: |-
  <div class="carte">Bienvenue !</div>

  <style>
    .carte {
      background: #fff8dc;
      /* À compléter */
    }
  </style>
solution: |-
  <div class="carte">Bienvenue !</div>

  <style>
    .carte {
      background: #fff8dc;
      box-sizing: border-box;
      width: 300px;
      padding: 16px;
      border: 2px solid #8b6914;
      margin: 0 auto;
    }
  </style>
hints:
  - "Avec `box-sizing: border-box`, width inclut padding et bordure."
  - Pour centrer un bloc de largeur définie, mettez ses marges gauche et droite à `auto`.
```

```parsons
title: Une règle de boîte
instructions: Remettez les lignes dans l'ordre pour obtenir une règle CSS complète.
language: css
lines:
  - ".encart {"
  - "  box-sizing: border-box;"
  - "  width: 20rem;"
  - "  padding: 1rem;"
  - "  margin: 0 auto;"
  - "}"
```

````quiz
title: Quiz — Modèle de boîte et unités
kind: practice
settings:
  feedback: immediate
questions:
  - type: numeric
    prompt: |-
      Avec `box-sizing: content-box`, un bloc a `width: 200px`, `padding: 20px` et `border: 5px solid`. Quelle est sa largeur totale en pixels, marges exclues ?
    answer: 250
    tolerance: 0
    unit: px
    explanation: "200 (contenu) + 2 × 20 (padding) + 2 × 5 (bordure) = 250. Avec `border-box`, on aurait obtenu 200."
    difficulty: moyen
  - type: single
    prompt: Quelle déclaration centre horizontalement un bloc de largeur fixée ?
    choices:
      - text: "`text-align: center`"
        feedback: Cela centre le texte à l'intérieur du bloc, pas le bloc lui-même.
      - text: "`margin: 0 auto`"
        correct: true
      - text: "`padding: auto`"
    explanation: Avec `auto` sur les marges gauche et droite, le navigateur répartit l'espace restant de chaque côté.
    difficulty: facile
  - type: numeric
    prompt: "Un paragraphe a `margin-bottom: 30px`, le suivant `margin-top: 20px`. Quel est l'écart vertical entre eux, en pixels ?"
    answer: 30
    tolerance: 0
    unit: px
    explanation: Les marges verticales adjacentes fusionnent ; la plus grande l'emporte. L'écart est donc 30 px et non 50 px.
    difficulty: difficile
  - type: single
    prompt: Pourquoi privilégier `rem` pour les tailles de texte ?
    choices:
      - text: Parce qu'il est plus court à écrire.
      - text: Parce qu'il respecte la taille de base choisie par l'utilisateur dans son navigateur.
        correct: true
      - text: Parce qu'il est ignoré sur mobile.
    explanation: "`rem` est relatif à la taille de la racine, que l'utilisateur peut agrandir. Un texte en `px` ne s'adapte pas."
    difficulty: moyen
  - type: matching
    prompt: Associez chaque propriété à son effet.
    pairs:
      - left: padding
        right: Espace entre le contenu et la bordure
      - left: margin
        right: Espace entre la boîte et ses voisines
      - left: border
        right: Trait autour du padding
      - left: box-sizing
        right: Définit ce que mesure width
    explanation: Chaque couche du modèle de boîte a sa propriété. `box-sizing` ne dessine rien, il règle seulement le calcul des dimensions.
    difficulty: facile
````

:::remember À retenir
- Chaque élément est une boîte : contenu, padding, bordure, marge.
- `box-sizing: border-box` rend `width` prévisible ; appliquez-le à tous les éléments.
- `margin: 0 auto` centre un bloc de largeur fixée ; les marges verticales adjacentes fusionnent.
- Préférez `rem` pour le texte et `%`, `vw` ou `ch` pour des dimensions fluides.

Dans la prochaine leçon, vous donnez de la couleur et de la personnalité au texte.
:::
