---
title: Sélecteurs, cascade, spécificité et héritage
summary: Cibler des éléments, comprendre quelle règle l'emporte et ce qui se transmet aux enfants.
duration: 35
kind: lesson
---

Vous écrivez `p { color: red; }` et un paragraphe reste obstinément noir. Vous ajoutez `!important` en désespoir de cause, et plus rien ne se maîtrise. Ce n'est pas de la malchance : le CSS a des règles précises pour arbitrer les conflits. Une fois qu'on les connaît, on sait toujours pourquoi une déclaration gagne.

**Objectifs de la leçon**

- Écrire une règle CSS complète et la rattacher à un document.
- Cibler des éléments avec des sélecteurs de type, de classe, d'identifiant, d'attribut et de relation.
- Calculer la spécificité de deux sélecteurs et prédire le gagnant.
- Distinguer propriétés héritées et non héritées.

## Anatomie d'une règle

Le CSS (*Cascading Style Sheets*) est une liste de **règles**. Chacune comporte un **sélecteur** (quoi cibler) et un bloc de **déclarations** (quoi appliquer), formées d'une **propriété** et d'une **valeur**.

```css
selecteur {
  propriete: valeur;
  autre-propriete: autre-valeur;
}
```

Il existe trois façons de relier du CSS à une page.

| Méthode | Exemple | Avis |
| --- | --- | --- |
| Feuille externe | `<link rel="stylesheet" href="style.css">` | **À privilégier** : une feuille pour toutes les pages, mise en cache |
| Élément `<style>` | `<style> p { color: teal; } </style>` | Pratique pour une démonstration ou un test |
| Attribut `style` | `<p style="color: teal;">` | À éviter : très prioritaire, impossible à réutiliser |

Dans les démonstrations de ce cours, nous utilisons `<style>` pour garder HTML et CSS au même endroit.

## Les sélecteurs

```html run
<h1>Les sélecteurs</h1>
<p>Un paragraphe ordinaire.</p>
<p class="alerte">Un paragraphe d'alerte.</p>
<p id="special">Le paragraphe unique.</p>
<ul class="menu">
  <li><a href="https://exemple.fr">Lien externe</a></li>
  <li><a href="page.html">Lien interne</a></li>
</ul>

<style>
  /* Sélecteur de type : tous les <h1> */
  h1 { color: navy; }

  /* Sélecteur de classe : tout élément avec class="alerte" */
  .alerte { color: crimson; font-weight: bold; }

  /* Sélecteur d'identifiant : l'élément avec id="special" */
  #special { background: lightyellow; }

  /* Descendant : les <a> à l'intérieur de .menu */
  .menu a { text-decoration: none; }

  /* Attribut : les liens dont l'href commence par https */
  a[href^="https"] { color: green; }
</style>
```

| Sélecteur | Écriture | Cible |
| --- | --- | --- |
| Type | `p` | Tous les éléments `<p>` |
| Classe | `.alerte` | Les éléments portant `class="alerte"` |
| Identifiant | `#special` | L'unique élément portant `id="special"` |
| Universel | `*` | Tous les éléments |
| Groupe | `h1, h2` | Plusieurs sélecteurs, mêmes déclarations |
| Descendant | `nav a` | Un `a` n'importe où dans un `nav` |
| Enfant direct | `ul > li` | Un `li` directement enfant d'un `ul` |
| Frère adjacent | `h2 + p` | Le `p` juste après un `h2` |
| Attribut | `a[target="_blank"]` | Les éléments ayant cet attribut |
| Pseudo-classe | `a:hover`, `li:first-child`, `input:focus` | Un état ou une position |
| Pseudo-élément | `p::first-line`, `.nom::before` | Une partie ou un ajout virtuel |

:::tip Préférez les classes
Les classes sont réutilisables, d'une spécificité modérée et faciles à retrouver. Les identifiants ne servent bien qu'aux ancres et aux `label for` ; en CSS, évitez-les. Une classe se nomme d'après son **rôle** (`.carte`, `.bouton-principal`), pas son apparence (`.rouge`, `.gros`).
:::

## La cascade : qui gagne ?

Plusieurs règles peuvent viser le même élément avec des valeurs différentes. La **cascade** tranche selon cet ordre de critères.

```mermaid
%% caption: Comment le navigateur départage deux déclarations
flowchart TD
  A[Deux déclarations en conflit] --> B{Origine et !important}
  B -->|différentes| W1[La plus prioritaire gagne]
  B -->|égales| C{Spécificité du sélecteur}
  C -->|différente| W2[La plus spécifique gagne]
  C -->|égale| D{Ordre d'écriture}
  D --> W3[La dernière gagne]
```

1. **Origine et importance** : les déclarations `!important` passent avant les autres ; les styles de l'auteur (vous) l'emportent sur ceux du navigateur.
2. **Spécificité** : le sélecteur le plus précis gagne.
3. **Ordre** : à égalité, la règle écrite en dernier gagne.

## Calculer la spécificité

On compte les composants du sélecteur dans trois colonnes, lues de gauche à droite comme un nombre.

| Colonne | Ce qu'on y compte |
| --- | --- |
| A | Identifiants (`#id`) |
| B | Classes, attributs, pseudo-classes |
| C | Types et pseudo-éléments |

| Sélecteur | Spécificité (A, B, C) |
| --- | --- |
| `p` | 0, 0, 1 |
| `.alerte` | 0, 1, 0 |
| `p.alerte` | 0, 1, 1 |
| `nav a:hover` | 0, 1, 2 |
| `#special` | 1, 0, 0 |
| `#special p.alerte` | 1, 1, 1 |

Une seule classe (0, 1, 0) l'emporte sur **n'importe quel nombre** de types (0, 0, 9), parce que la colonne B pèse plus que la colonne C. Le style en ligne (attribut `style`) passe avant tous les sélecteurs.

```html run
<p class="alerte" id="special">De quelle couleur suis-je ?</p>

<style>
  p        { color: green; }    /* 0,0,1 */
  .alerte  { color: orange; }   /* 0,1,0 */
  #special { color: blue; }     /* 1,0,0 */
  /* Supprimez la règle #special : quelle couleur apparaît ? */
</style>
```

:::warning Évitez `!important`
`!important` brise la logique de la cascade : pour le contrecarrer, il faut un autre `!important` plus spécifique, et la feuille devient ingérable. Réservez-le à de rares cas (styles utilitaires). Si vous en avez besoin pour que votre règle fonctionne, c'est le signe que votre sélecteur est mal conçu.
:::

## L'héritage

Certaines propriétés **se transmettent** des parents aux enfants : si vous réglez `color` ou `font-family` sur `body`, tout le texte de la page l'hérite. D'autres ne se transmettent pas, comme `border`, `margin`, `padding` ou `background`. C'est logique : on ne veut pas qu'une bordure autour d'un conteneur s'applique aussi à chacun de ses enfants.

```html run
<div class="carte">
  <h2>Titre</h2>
  <p>Texte de la carte.</p>
</div>

<style>
  .carte {
    color: darkslateblue;       /* hérité par h2 et p */
    font-family: Georgia, serif; /* hérité aussi */
    border: 3px solid tomato;    /* NON hérité : seule la carte a une bordure */
    padding: 1rem;               /* NON hérité */
  }
</style>
```

Trois mots-clés permettent de piloter l'héritage : `inherit` (prendre la valeur du parent), `initial` (revenir à la valeur par défaut de la propriété) et `unset` (hériter si la propriété est héritée, sinon `initial`).

## Exercices

```exercise
title: Faire gagner la bonne règle
language: html
instructions: |-
  Le titre `h2.promo` doit s'afficher en **rouge** sans utiliser `!important` ni attribut `style`. Complétez la feuille de style en écrivant un sélecteur dont la spécificité dépasse celle de `#haut h2`.
starter: |-
  <section id="haut">
    <h2 class="promo">Offre du mois</h2>
  </section>

  <style>
    #haut h2 { color: blue; }
    /* À compléter : une règle qui rend .promo rouge */
  </style>
solution: |-
  <section id="haut">
    <h2 class="promo">Offre du mois</h2>
  </section>

  <style>
    #haut h2 { color: blue; }
    #haut h2.promo { color: red; }
  </style>
hints:
  - "`#haut h2` vaut (1, 0, 1). Il faut au moins égaler cela, puis être placé après."
  - Ajoutez la classe au sélecteur existant pour gagner une unité dans la colonne B.
```

```fill
title: Compléter les sélecteurs
instructions: Complétez chaque sélecteur CSS.
code: true
language: css
text: |-
  {{.}}carte { }          /* tous les éléments de classe carte */
  {{#}}intro { }          /* l'élément d'identifiant intro */
  nav {{a}} { }           /* les liens dans un nav (descendants) */
  ul {{>}} li { }         /* les li enfants directs d'un ul */
  a{{:hover}} { }         /* quand la souris survole le lien */
```

````quiz
title: Quiz — Sélecteurs et cascade
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Quelle est la couleur du paragraphe ?

      ```html
      <p class="a" id="b">Texte</p>
      ```
      ```css
      #b { color: red; }
      p.a { color: blue; }
      p { color: green; }
      ```
    choices:
      - text: Rouge
        correct: true
      - text: Bleu
        feedback: "`p.a` vaut (0, 1, 1), inférieur à `#b` qui vaut (1, 0, 0), peu importe l'ordre."
      - text: Vert
    explanation: L'identifiant pèse dans la colonne A, la plus forte. La règle `#b` l'emporte donc, même écrite en premier.
    difficulty: moyen
  - type: truefalse
    prompt: Un sélecteur contenant 10 noms d'éléments (par exemple `div div div div div div div div div div`) l'emporte sur un sélecteur de classe.
    answer: false
    explanation: Les colonnes se comparent de gauche à droite. Une classe (0, 1, 0) bat toujours des types (0, 0, 10).
    difficulty: difficile
  - type: single
    prompt: Laquelle de ces propriétés est héritée par défaut ?
    choices:
      - text: "`border`"
      - text: "`margin`"
      - text: "`color`"
        correct: true
      - text: "`background`"
    explanation: "`color` et les propriétés de typographie se transmettent aux enfants. Les propriétés de boîte (`border`, `margin`, `padding`, `background`) ne s'héritent pas."
    difficulty: facile
  - type: short
    prompt: Quel sélecteur cible les `<li>` directement enfants d'un `<ul>` ? Écrivez-le sans espaces superflus.
    answers:
      - ul>li
      - ul > li
    explanation: "Le symbole `>` désigne l'enfant direct. L'espace seul (`ul li`) désignerait tous les descendants."
    difficulty: moyen
  - type: ordering
    prompt: Classez ces sélecteurs du MOINS au PLUS spécifique.
    items:
      - "`p`"
      - "`.carte`"
      - "`p.carte`"
      - "`#titre`"
    explanation: "`p` (0,0,1), `.carte` (0,1,0), `p.carte` (0,1,1), `#titre` (1,0,0)."
    difficulty: difficile
````

:::remember À retenir
- Une règle = sélecteur + déclarations (propriété : valeur). Reliez-la à la page avec une feuille externe `<link rel="stylesheet">`.
- La cascade départage : importance, puis spécificité (identifiants, classes, types), puis ordre d'écriture.
- Préférez les classes ; évitez `!important` et les styles en ligne.
- `color` et la typographie sont héritées ; les propriétés de boîte ne le sont pas.

Prochaine étape : comprendre comment chaque élément est dessiné comme une boîte, et comment la dimensionner.
:::
