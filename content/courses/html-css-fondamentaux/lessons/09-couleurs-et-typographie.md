---
title: Couleurs et typographie
summary: Exprimer les couleurs en CSS, régler police, taille, interligne, et soigner la lisibilité.
duration: 30
kind: lesson
---

Deux pages au contenu identique : l'une est agréable à lire, l'autre fatigue au bout de trois lignes. La différence tient rarement au « design » mais à quelques réglages : une police lisible, une taille confortable, un interligne généreux, un contraste suffisant. Ces réglages sont à votre portée.

**Objectifs de la leçon**

- Écrire une couleur en nom, hexadécimal, `rgb()`, `hsl()` et avec transparence.
- Régler `font-family`, `font-size`, `font-weight`, `line-height` et `text-align`.
- Définir une pile de polices avec solutions de repli.
- Appliquer des règles de lisibilité (longueur de ligne, interligne, contraste).

## Les couleurs

CSS propose plusieurs notations. Elles désignent les mêmes couleurs ; seul le confort d'écriture change.

| Notation | Exemple | Remarque |
| --- | --- | --- |
| Nom | `tomato`, `navy` | Environ 150 noms prédéfinis ; pratique pour tester |
| Hexadécimal | `#ff6347` | Rouge, vert, bleu en base 16 (`#ff6633` s'abrège en `#f63`) ; la plus répandue |
| `rgb()` | `rgb(255 99 71)` | Rouge, vert, bleu de 0 à 255 |
| `hsl()` | `hsl(9 100% 64%)` | Teinte (0-360°), saturation, luminosité : la plus intuitive |
| Avec transparence | `rgb(0 0 0 / 50%)` | Un quatrième paramètre, après la barre oblique |

La notation `hsl()` est précieuse pour construire une palette : pour obtenir une version plus claire ou plus sombre d'une couleur, vous ne changez que la **luminosité**.

```html run
<div class="palette">
  <span style="background: hsl(210 80% 20%)"></span>
  <span style="background: hsl(210 80% 40%)"></span>
  <span style="background: hsl(210 80% 60%)"></span>
  <span style="background: hsl(210 80% 80%)"></span>
  <span style="background: hsl(210 80% 95%)"></span>
</div>
<p style="background: rgb(0 0 0 / 60%); color: white; padding: 1rem; font-family: sans-serif">Fond noir à 60 % d'opacité</p>

<style>
  .palette { display: flex; }
  .palette span { width: 4rem; height: 4rem; }
</style>
```

Deux propriétés de couleur essentielles : `color` pour le texte et `background-color` (ou `background`) pour le fond. Pensez toujours au contraste de la leçon sur l'accessibilité.

:::tip Définissez une palette courte
Un site cohérent utilise peu de couleurs : une couleur principale, une d'accent, des gris, et les couleurs de statut (succès, erreur). Nous les stockerons bientôt dans des variables CSS.
:::

## Choisir une police

La propriété `font-family` accepte une **pile** de polices séparées par des virgules. Le navigateur utilise la première disponible. Terminez toujours par une famille générique : `serif` (avec empattements), `sans-serif` (sans), `monospace` (chasse fixe).

```css
body {
  font-family: "Helvetica Neue", Arial, sans-serif;
}
code {
  font-family: ui-monospace, "Courier New", monospace;
}
```

Les noms de polices contenant des espaces vont entre guillemets. Les polices « système » (`system-ui`) s'affichent instantanément et se fondent dans l'appareil de l'utilisateur ; elles constituent un excellent choix par défaut.

:::info Polices web
Pour charger une police personnalisée, on utilise la règle `@font-face` ou un service de polices. Chaque police est un fichier à télécharger : limitez-vous à une ou deux familles et deux ou trois graisses, et ajoutez `font-display: swap` pour que le texte reste lisible pendant le chargement.
:::

## Taille, graisse, interligne

| Propriété | Rôle | Valeur typique |
| --- | --- | --- |
| `font-size` | Taille du texte | `1rem` pour le corps, `2rem` pour un titre |
| `font-weight` | Graisse | `400` normal, `700` gras |
| `font-style` | Style | `italic` |
| `line-height` | Hauteur de ligne | `1.5` (sans unité) |
| `letter-spacing` | Espacement des lettres | `0.02em` |
| `text-align` | Alignement | `left`, `center`, `justify` |
| `text-decoration` | Soulignement | `underline`, `none` |
| `text-transform` | Casse | `uppercase`, `capitalize` |

Écrivez `line-height` **sans unité** : `1.5` signifie « 1,5 fois la taille de police de chaque élément », ce qui s'adapte aux tailles différentes. Avec `line-height: 24px`, un titre grand aurait des lignes qui se chevauchent.

```html run
<article>
  <h1>Lire confortablement</h1>
  <p>Un texte lisible s'appuie sur une taille de base d'au moins un rem, un interligne d'environ 1,5, une longueur de ligne de 60 à 75 caractères et un contraste d'au moins 4,5 pour 1. Modifiez les valeurs de la feuille de style pour voir leur effet immédiat sur le confort de lecture.</p>
</article>

<style>
  article {
    max-width: 65ch;
    margin: 0 auto;
    font-family: system-ui, sans-serif;
    font-size: 1.125rem;
    line-height: 1.6;
    color: #1f2933;
  }
  h1 { font-size: 2rem; line-height: 1.2; }
</style>
```

## Règles de lisibilité

- **Corps de texte** : 16 px au minimum (`1rem`), jamais en dessous sur mobile.
- **Longueur de ligne** : entre 45 et 75 caractères ; `max-width: 65ch` règle cela d'une ligne.
- **Interligne** : 1,4 à 1,6 pour le texte courant, 1,1 à 1,3 pour les titres.
- **Alignement** : à gauche pour les textes longs en français ; évitez `justify`, qui crée des trous irréguliers entre les mots sans césure.
- **Hiérarchie** : 3 à 4 tailles bien contrastées suffisent (corps, sous-titre, titre, grand titre).

:::warning Pas de texte dans les images
Un titre dessiné dans une image ne s'agrandit pas, ne se traduit pas, ne se sélectionne pas et n'est pas lu par les lecteurs d'écran. Écrivez le texte en HTML et stylez-le en CSS.
:::

## Exercices

```exercise
title: Mettre en forme un article
language: html
instructions: |-
  Stylez l'article : police `system-ui, sans-serif`, taille de base `1.125rem`, interligne `1.6`, texte `#1f2933` sur fond `#fdfdfb`, largeur maximale de `60ch` centrée avec `margin: 0 auto`, et titre `h1` en `hsl(210 80% 30%)`.
starter: |-
  <article>
    <h1>Le jardin en hiver</h1>
    <p>En hiver, le jardin se repose. C'est le moment de tailler, de planifier et de rêver aux semis du printemps.</p>
  </article>

  <style>
    /* À compléter */
  </style>
solution: |-
  <article>
    <h1>Le jardin en hiver</h1>
    <p>En hiver, le jardin se repose. C'est le moment de tailler, de planifier et de rêver aux semis du printemps.</p>
  </article>

  <style>
    article {
      font-family: system-ui, sans-serif;
      font-size: 1.125rem;
      line-height: 1.6;
      color: #1f2933;
      background: #fdfdfb;
      max-width: 60ch;
      margin: 0 auto;
    }
    h1 { color: hsl(210 80% 30%); }
  </style>
hints:
  - Les propriétés de texte se règlent sur `article` et sont héritées par les enfants.
  - "`max-width: 60ch` limite la longueur de ligne ; `margin: 0 auto` centre le bloc."
  - Seul le `h1` reçoit une couleur différente.
```

```flashcards
title: Typographie et couleurs
cards:
  - front: hsl()
    back: Notation par teinte, saturation et luminosité ; idéale pour décliner une couleur en tons plus clairs ou plus sombres.
  - front: Pile de polices
    back: Liste de polices de repli séparées par des virgules, terminée par une famille générique.
  - front: line-height sans unité
    back: Multiple de la taille de police de chaque élément ; évite les chevauchements dans les titres.
  - front: ch
    back: Unité relative à la largeur du caractère « 0 » ; pratique pour limiter la longueur d'une ligne.
  - front: font-display swap
    back: Affiche d'abord une police de repli, puis la police web une fois chargée.
  - front: Longueur de ligne idéale
    back: Environ 45 à 75 caractères.
```

````quiz
title: Quiz — Couleurs et typographie
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Quelle déclaration produit un texte noir à 50 % de transparence ?
    choices:
      - text: "`color: rgb(0 0 0 / 50%)`"
        correct: true
      - text: "`color: black 50%`"
      - text: "`color: #000000 half`"
    explanation: La notation moderne ajoute la transparence après une barre oblique. Les deux autres écritures n'existent pas en CSS.
    difficulty: moyen
  - type: single
    prompt: "Pourquoi écrire `line-height: 1.5` plutôt que `line-height: 24px` ?"
    choices:
      - text: Parce que `1.5` est plus rapide à charger.
      - text: Parce que `px` est interdit en CSS.
        feedback: "`px` est une unité valide ; le problème est qu'elle est fixe."
      - text: Parce que le résultat s'adapte à la taille de police de chaque élément.
        correct: true
    explanation: Une valeur sans unité est un multiple de la taille de police ; un titre grand obtient donc des lignes plus hautes qu'un texte courant.
    difficulty: moyen
  - type: truefalse
    prompt: Une pile de polices doit toujours se terminer par une famille générique comme `sans-serif`.
    answer: true
    explanation: Si aucune police nommée n'est disponible, le navigateur retombe sur la famille générique, au lieu d'une police arbitraire.
    difficulty: facile
  - type: single
    prompt: Quelle largeur de ligne est la plus confortable pour un texte long ?
    choices:
      - text: 30 caractères
      - text: Environ 65 caractères
        correct: true
      - text: 140 caractères
    explanation: Au-delà de 75 caractères, l'œil perd sa ligne au retour ; en deçà de 45, la lecture est hachée.
    difficulty: facile
  - type: multiple
    prompt: Lesquelles de ces propriétés sont héritées par les éléments enfants ?
    choices:
      - text: "`font-family`"
        correct: true
      - text: "`line-height`"
        correct: true
      - text: "`border`"
      - text: "`margin`"
    explanation: Les propriétés de texte se transmettent. Les propriétés de boîte, non.
    difficulty: moyen
````

:::remember À retenir
- Une couleur s'écrit en nom, hexadécimal, `rgb()` ou `hsl()` ; la transparence se note avec `/`.
- `font-family` est une pile de repli terminée par une famille générique.
- Texte courant : au moins `1rem`, `line-height` d'environ 1,5 sans unité, ligne de 45 à 75 caractères.
- Le texte doit rester du texte, jamais une image.

Vérifiez maintenant l'ensemble du module avec son quiz.
:::
