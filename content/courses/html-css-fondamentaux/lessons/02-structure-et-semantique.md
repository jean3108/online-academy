---
title: Structure d'un document HTML5 et balises sémantiques
summary: Écrire un document valide et choisir la balise qui décrit le mieux chaque morceau de contenu.
duration: 30
kind: lesson
---

Ouvrez deux pages qui se ressemblent visuellement : l'une est construite avec des dizaines de `<div>`, l'autre avec des balises qui disent ce qu'elles contiennent. Pour un moteur de recherche ou un lecteur d'écran, elles n'ont rien à voir. Le choix de la bonne balise est la compétence centrale de HTML.

**Objectifs de la leçon**

- Écrire le squelette d'un document HTML5 valide.
- Expliquer le rôle de `<head>` et de `<body>`.
- Choisir entre `header`, `nav`, `main`, `section`, `article`, `aside`, `footer` et `div`.
- Distinguer éléments de type bloc et éléments en ligne.

## Le squelette d'un document

Un document HTML est un texte composé d'**éléments**. Un élément s'écrit en général avec une balise ouvrante, un contenu et une balise fermante : `<p>Bonjour</p>`. Les éléments s'emboîtent comme des poupées russes et forment un arbre.

```html
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ma première page</title>
  </head>
  <body>
    <h1>Bonjour</h1>
    <p>Contenu visible de la page.</p>
  </body>
</html>
```

Chaque ligne a une raison d'être.

| Ligne | Rôle |
| --- | --- |
| `<!DOCTYPE html>` | Demande au navigateur d'utiliser le mode standard moderne |
| `<html lang="fr">` | Racine du document ; `lang` indique la langue (lecteurs d'écran, traduction) |
| `<meta charset="utf-8">` | Encodage des caractères : sans lui, `é` peut devenir `Ã©` |
| `<meta name="viewport" …>` | Nécessaire pour un affichage correct sur mobile |
| `<title>` | Titre de l'onglet, des favoris et des résultats de recherche |
| `<body>` | Tout ce qui s'affiche dans la fenêtre |

:::definition Élément, balise, attribut
Un **élément** est l'ensemble ouvrante + contenu + fermante. Une **balise** est le marqueur `<p>` ou `</p>`. Un **attribut** est une information ajoutée dans la balise ouvrante : `lang="fr"`. Certains éléments sont « vides » et n'ont pas de balise fermante : `<meta>`, `<img>`, `<br>`, `<input>`.
:::

Dans `<head>`, rien ne s'affiche dans la page : ce sont des informations *sur* la page. Dans `<body>`, tout est visible.

```html run
<h1>Un document minimal</h1>
<p>Dans cette démonstration, seul le contenu de body est affiché.</p>
<p>Ajoutez un deuxième paragraphe, puis relancez.</p>
```

## Du contenu qui a un sens : la sémantique

Avant HTML5, on construisait tout avec des `<div>` anonymes. HTML5 a introduit des éléments dont le **nom décrit le rôle**. Ils s'affichent presque comme un `div`, mais apportent trois bénéfices : les lecteurs d'écran proposent de naviguer par région, les moteurs de recherche comprennent mieux la page, et votre code devient lisible.

```mermaid
%% caption: Une page découpée en régions sémantiques
flowchart TB
  P[body] --> HE[header : en-tête du site]
  P --> NA[nav : navigation principale]
  P --> MA[main : contenu principal unique]
  P --> FO[footer : pied de page]
  MA --> AR[article : contenu autonome]
  MA --> SE[section : thème avec un titre]
  MA --> AS[aside : contenu annexe]
```

| Élément | Quand l'utiliser |
| --- | --- |
| `<header>` | En-tête d'une page ou d'une section (logo, titre, introduction) |
| `<nav>` | Un bloc de liens de navigation principaux |
| `<main>` | Le contenu propre à la page ; **un seul** par page |
| `<article>` | Un contenu qui garde du sens isolé (billet, fiche produit, commentaire) |
| `<section>` | Un regroupement thématique, normalement introduit par un titre |
| `<aside>` | Un contenu en marge (encadré, publicité, liens connexes) |
| `<footer>` | Pied de page ou de section (mentions, contacts) |
| `<div>` | Un conteneur **sans sens**, seulement pour grouper à des fins de mise en forme |

:::tip Le test de la suppression
Pour savoir si `<section>` est justifié, demandez-vous : « Aurait-il un titre naturel ? ». Si non, c'est probablement un `<div>`. Et si le contenu pouvait être publié seul (flux RSS, partage), c'est un `<article>`.
:::

Voici une page structurée. Remarquez que sans CSS, l'aspect reste simple mais la structure est claire.

```html run
<header>
  <h1>Le Carnet du Jardinier</h1>
  <nav>
    <a href="#">Accueil</a> |
    <a href="#">Articles</a> |
    <a href="#">Contact</a>
  </nav>
</header>

<main>
  <article>
    <h2>Planter des tomates</h2>
    <p>Choisissez un emplacement ensoleillé et abrité du vent.</p>
  </article>
  <aside>
    <h2>Le saviez-vous ?</h2>
    <p>La tomate est techniquement un fruit.</p>
  </aside>
</main>

<footer>
  <p>© 2026 Le Carnet du Jardinier</p>
</footer>
```

## Bloc ou en ligne ?

Les éléments se comportent de deux façons par défaut. Les éléments de **type bloc** (`<p>`, `<div>`, `<h1>`, `<section>`…) occupent toute la largeur disponible et commencent sur une nouvelle ligne. Les éléments **en ligne** (`<a>`, `<strong>`, `<em>`, `<span>`, `<img>`) restent dans le fil du texte.

```html run
<p>Un paragraphe est un bloc. Il contient du texte avec un
<strong>mot important</strong> et un <a href="#">lien</a> en ligne.</p>
<div>Un div est un bloc.</div>
<span>Un span</span> <span>est en ligne.</span>
```

:::warning Règles d'imbrication
On ne peut pas mettre n'importe quoi dans n'importe quoi. Un `<p>` ne peut pas contenir un autre `<p>` ni un `<div>`, et il faut **fermer dans l'ordre inverse de l'ouverture** : `<strong><em>x</em></strong>`, jamais `<strong><em>x</strong></em>`. Le navigateur corrige silencieusement, mais pas toujours comme vous l'attendez.
:::

## Exercices

```exercise
title: Écrire une page structurée
language: html
instructions: |-
  Complétez la page pour qu'elle contienne, dans l'ordre : un `header` avec un titre `h1`, un `main` avec un `article` contenant un titre `h2` et un paragraphe, puis un `footer` avec un paragraphe. Utilisez les bonnes balises sémantiques et aucun `div`.
starter: |-
  <!-- À compléter -->
  <div>
    <h1>Mon blog</h1>
  </div>
  <div>
    <h2>Premier article</h2>
    <p>Bienvenue sur mon blog.</p>
  </div>
solution: |-
  <header>
    <h1>Mon blog</h1>
  </header>
  <main>
    <article>
      <h2>Premier article</h2>
      <p>Bienvenue sur mon blog.</p>
    </article>
  </main>
  <footer>
    <p>© 2026 Mon blog</p>
  </footer>
hints:
  - Remplacez chaque div par l'élément qui décrit son rôle.
  - L'article est le contenu principal ; il se place dans main.
  - Le pied de page se place après main et contient un paragraphe.
```

```parsons
title: Ordonner un squelette HTML
instructions: Remettez les lignes dans l'ordre pour obtenir un document valide.
language: html
lines:
  - "<!DOCTYPE html>"
  - '<html lang="fr">'
  - "<head>"
  - '  <meta charset="utf-8">'
  - "  <title>Accueil</title>"
  - "</head>"
  - "<body>"
  - "  <p>Bonjour</p>"
  - "</body>"
  - "</html>"
```

````quiz
title: Quiz — Structure et sémantique
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Quel élément doit exister en un seul exemplaire par page et contenir son contenu principal ?
    choices:
      - text: "`<section>`"
      - text: "`<div>`"
      - text: "`<article>`"
        feedback: Une page peut contenir plusieurs articles.
      - text: "`<main>`"
        correct: true
    explanation: "`<main>` désigne le contenu principal et ne doit apparaître qu'une fois. `<article>` et `<section>` peuvent se répéter."
    difficulty: facile
  - type: single
    prompt: Où doit se trouver `<title>` ?
    choices:
      - text: Dans `<body>`, au début
        feedback: Le titre du document est une information sur la page, pas du contenu visible.
      - text: Dans `<head>`
        correct: true
      - text: Juste avant `<!DOCTYPE html>`
    explanation: "`<title>` appartient à l'en-tête du document : il alimente l'onglet, les favoris et les résultats de recherche."
    difficulty: facile
  - type: truefalse
    prompt: L'attribut `lang` de la balise `html` n'a aucun effet pratique.
    answer: false
    explanation: Il aide les lecteurs d'écran à choisir la bonne prononciation, les navigateurs à proposer une traduction et la correction orthographique à utiliser la bonne langue.
    difficulty: moyen
  - type: multiple
    prompt: Lesquels de ces éléments sont de type bloc par défaut ?
    choices:
      - text: "`<p>`"
        correct: true
      - text: "`<span>`"
      - text: "`<div>`"
        correct: true
      - text: "`<strong>`"
    explanation: "`p` et `div` occupent toute la largeur. `span` et `strong` restent dans le fil du texte."
    difficulty: moyen
  - type: short
    prompt: Quel élément sans signification particulière sert de simple conteneur de bloc ?
    answers:
      - div
      - "<div>"
      - "`div`"
    placeholder: Nom de la balise
    explanation: "`<div>` regroupe sans rien dire sur le contenu ; on l'emploie quand aucun élément sémantique ne convient."
    difficulty: facile
````

:::remember À retenir
- Un document valide commence par `<!DOCTYPE html>`, déclare `lang`, l'encodage `utf-8` et un `<title>`.
- `<head>` contient des informations sur la page ; `<body>` contient ce qui s'affiche.
- Choisissez la balise qui **décrit** le contenu : `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`. Gardez `div` en dernier recours.
- Les éléments sont de type bloc ou en ligne, et doivent être imbriqués puis fermés dans le bon ordre.

Dans la leçon suivante, vous remplissez ces structures avec du texte, des liens, des images et des listes.
:::
