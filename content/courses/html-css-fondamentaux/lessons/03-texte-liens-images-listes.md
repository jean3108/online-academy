---
title: Texte, liens, images et listes
summary: Titres, paragraphes, mise en valeur, liens relatifs et absolus, images et listes.
duration: 30
kind: lesson
---

Un article sans titres ni listes est un mur de texte. Une image sans description est invisible pour une personne aveugle. Un lien intitulé « cliquez ici » ne dit rien à personne. Les éléments de contenu de HTML sont simples, mais bien les utiliser fait toute la différence.

**Objectifs de la leçon**

- Hiérarchiser un texte avec les titres, paragraphes et éléments de mise en valeur.
- Écrire des liens (absolus, relatifs, ancres, e-mail) avec un intitulé explicite.
- Insérer une image avec un texte alternatif pertinent.
- Choisir entre liste à puces, liste numérotée et liste de définitions.

## Titres et paragraphes

Les titres vont de `<h1>` (le plus important) à `<h6>`. Ils forment le **plan** de la page : les lecteurs d'écran permettent de naviguer de titre en titre, comme dans une table des matières.

- Un seul `<h1>` par page : le sujet principal.
- Ne sautez pas de niveau : un `<h2>` est suivi de `<h3>`, pas de `<h5>`.
- Ne choisissez **jamais** un titre pour sa taille. La taille se règle en CSS.

Un paragraphe s'écrit avec `<p>`. Le navigateur fusionne les espaces et retours à la ligne du code source : plusieurs lignes vides n'ajoutent rien. Pour un saut de ligne volontaire (adresse, poème), utilisez `<br>`.

| Élément | Sens | Rendu par défaut |
| --- | --- | --- |
| `<strong>` | Importance forte | Gras |
| `<em>` | Emphase (change le sens à la lecture) | Italique |
| `<mark>` | Passage surligné pour sa pertinence | Fond jaune |
| `<code>` | Extrait de code | Police à chasse fixe |
| `<blockquote>` | Citation longue | Bloc en retrait |

:::warning `<b>` et `<i>` ne sont pas des synonymes
`<strong>` et `<em>` portent un **sens** que les lecteurs d'écran peuvent restituer. Gardez `<b>` et `<i>` pour de la mise en forme sans sens (un nom de navire, un terme étranger), et préférez la CSS pour le reste.
:::

```html run
<h1>Les tomates</h1>
<p>La tomate se plante <strong>après les gelées</strong>. Arrosez <em>au pied</em>, jamais sur les feuilles.</p>
<h2>Variétés</h2>
<p>Voici trois variétés : <mark>cœur de bœuf</mark>, cerise et roma.</p>
<blockquote>On ne récolte que ce que l'on sème.</blockquote>
```

## Les liens

Le lien est ce qui fait du web un *réseau*. L'élément `<a>` (ancre) porte un attribut `href` qui contient la destination.

```html
<!-- Lien absolu : adresse complète d'un autre site -->
<a href="https://developer.mozilla.org/fr/">Documentation MDN</a>

<!-- Lien relatif : une page du même site -->
<a href="contact.html">Nous contacter</a>
<a href="../index.html">Retour à l'accueil</a>

<!-- Lien vers une ancre, dans la même page -->
<a href="#tarifs">Voir les tarifs</a>
<h2 id="tarifs">Tarifs</h2>

<!-- Lien e-mail -->
<a href="mailto:contact@exemple.fr">Écrire à l'équipe</a>
```

Un chemin **relatif** part du fichier courant : `contact.html` désigne un fichier voisin, `../` remonte d'un dossier, `images/photo.jpg` descend dans un sous-dossier. Préférez-le pour les liens internes : le site reste fonctionnel s'il change de domaine.

:::tip Un intitulé qui se suffit à lui-même
Un lecteur d'écran peut lister tous les liens d'une page, hors contexte. « En savoir plus » répété dix fois est inutilisable. Écrivez « Lire l'article sur les tomates » plutôt que « cliquez ici ».
:::

:::warning target="_blank"
Ouvrir un lien dans un nouvel onglet (`target="_blank"`) désoriente certaines personnes. Si vous le faites, prévenez-les dans l'intitulé, par exemple « (nouvel onglet) ».
:::

## Les images

`<img>` est un élément vide qui affiche une image. Deux attributs sont indispensables : `src` (où trouver le fichier) et `alt` (le **texte alternatif**, lu à la place de l'image).

```html
<img src="images/tomate.jpg" alt="Tomate cœur de bœuf coupée en deux sur une planche" width="400" height="300">
```

Les attributs `width` et `height` réservent la place de l'image avant son chargement et évitent que le texte « saute » quand elle apparaît.

Rédiger un bon `alt` :

- une image **informative** reçoit une description courte de ce qu'elle apporte ;
- une image **décorative** reçoit `alt=""` (vide, mais présent), pour être ignorée ;
- une image qui est un lien décrit la **destination**, pas l'image ;
- on n'écrit pas « image de… » : le lecteur d'écran l'annonce déjà.

Pour associer une légende, utilisez `<figure>` et `<figcaption>`. Ici l'image est dessinée en SVG intégré pour que l'exemple fonctionne sans fichier externe.

```html run
<figure>
  <svg width="160" height="90" viewBox="0 0 160 90" role="img" aria-label="Un soleil jaune au-dessus d'une colline verte">
    <rect width="160" height="90" fill="lightskyblue"/>
    <circle cx="120" cy="25" r="14" fill="gold"/>
    <ellipse cx="60" cy="100" rx="90" ry="35" fill="seagreen"/>
  </svg>
  <figcaption>Figure 1 : un paysage simple dessiné en SVG.</figcaption>
</figure>
```

## Les listes

HTML propose trois sortes de listes. Chacune exprime une relation différente entre ses éléments.

```html run
<h2>Ingrédients (ordre indifférent)</h2>
<ul>
  <li>Tomates</li>
  <li>Basilic</li>
  <li>Huile d'olive</li>
</ul>

<h2>Préparation (ordre important)</h2>
<ol>
  <li>Laver les tomates</li>
  <li>Les couper en quartiers</li>
  <li>Assaisonner</li>
</ol>

<h2>Glossaire</h2>
<dl>
  <dt>Coulis</dt>
  <dd>Sauce épaisse obtenue en réduisant des fruits ou des légumes.</dd>
</dl>
```

- `<ul>` : liste non ordonnée (à puces) ; `<ol>` : liste ordonnée (numérotée) ; `<dl>` : liste de termes (`<dt>`) et de descriptions (`<dd>`).
- Seul `<li>` est un enfant direct de `<ul>` et `<ol>`. Pour imbriquer une sous-liste, placez-la **dans** un `<li>`.
- Un menu de navigation est une liste de liens : `<nav><ul><li><a>…</a></li></ul></nav>`.

## Exercices

```exercise
title: Un article bien structuré
language: html
instructions: |-
  Transformez le texte brut en HTML : un `h1` « Les bienfaits du vélo », un paragraphe d'introduction avec le mot « santé » en `strong`, un `h2` « Pourquoi pédaler ? » suivi d'une liste à puces de trois avantages, puis un lien vers `https://www.mozilla.org` intitulé « Découvrir Mozilla ».
starter: |-
  Les bienfaits du vélo
  Le vélo est bon pour la santé.
  Pourquoi pédaler ?
  Économique
  Écologique
  Agréable
  Découvrir Mozilla
solution: |-
  <h1>Les bienfaits du vélo</h1>
  <p>Le vélo est bon pour la <strong>santé</strong>.</p>
  <h2>Pourquoi pédaler ?</h2>
  <ul>
    <li>Économique</li>
    <li>Écologique</li>
    <li>Agréable</li>
  </ul>
  <p><a href="https://www.mozilla.org">Découvrir Mozilla</a></p>
hints:
  - Chaque ligne de texte devient un élément ; commencez par les titres.
  - Les trois avantages sont des éléments `li` dans un `ul`.
  - Le lien est de la forme `<a href="…">intitulé</a>` ; placez-le dans un paragraphe.
```

```fill
title: Compléter une image accessible
instructions: Complétez la balise pour une image décorative, puis pour une image informative.
code: true
language: html
text: |-
  <img src="separateur.png" {{alt=""}}>
  <img src="graphique.png" {{alt}}="Ventes en hausse de 20 % en 2025">
```

````quiz
title: Quiz — Texte, liens, images et listes
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Vous voulez mettre un titre en petits caractères sur votre page. Quelle est la bonne approche ?
    choices:
      - text: Utiliser un `<h6>` à la place d'un `<h2>`.
        feedback: On ne choisit pas le niveau d'un titre pour sa taille, car cela casse le plan de la page.
      - text: Utiliser un paragraphe en gras.
      - text: Garder le bon niveau de titre et régler la taille en CSS.
        correct: true
    explanation: Le niveau de titre exprime la hiérarchie du contenu. La taille relève du CSS.
    difficulty: facile
  - type: single
    prompt: Depuis `blog/articles/post.html`, quel `href` pointe vers `blog/index.html` ?
    choices:
      - text: "`../index.html`"
        correct: true
      - text: "`index.html`"
        feedback: Ce chemin chercherait `blog/articles/index.html`.
      - text: "`/blog/articles/index.html`"
      - text: "`articles/index.html`"
    explanation: "`../` remonte d'un dossier : on passe de `blog/articles` à `blog`."
    difficulty: moyen
  - type: truefalse
    prompt: Une image purement décorative doit avoir `alt=""` (attribut présent mais vide).
    answer: true
    explanation: L'attribut vide indique aux lecteurs d'écran d'ignorer l'image. Omettre l'attribut `alt` est une erreur, car le lecteur annonce alors souvent le nom du fichier.
    difficulty: moyen
  - type: single
    prompt: Quelle liste convient pour les étapes d'une recette ?
    choices:
      - text: "`<ul>`"
      - text: "`<ol>`"
        correct: true
      - text: "`<dl>`"
    explanation: L'ordre des étapes compte, donc une liste ordonnée `<ol>`. Une `<ul>` convient quand l'ordre est indifférent.
    difficulty: facile
  - type: short
    prompt: Quel attribut de `<a>` contient l'adresse de destination du lien ?
    answers:
      - href
      - "`href`"
    explanation: "`href` (*hypertext reference*) contient l'URL ou le chemin de destination."
    difficulty: facile
````

:::remember À retenir
- Les titres `h1` à `h6` forment le plan de la page : un seul `h1`, aucun niveau sauté, la taille se règle en CSS.
- `strong` et `em` portent un sens ; un lien doit avoir un intitulé explicite.
- Toute image a un `alt` : descriptif si elle informe, vide si elle décore.
- `ul`, `ol` et `dl` expriment trois relations différentes ; `li` est le seul enfant direct de `ul` et `ol`.

Dans la leçon suivante, vous organisez des données avec des tableaux et vous recueillez des informations avec des formulaires.
:::
