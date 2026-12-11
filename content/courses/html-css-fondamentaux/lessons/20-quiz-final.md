---
title: Quiz final — HTML et CSS
summary: Dix-neuf questions pour valider l'ensemble du cours.
duration: 25
kind: quiz
---

Dix-neuf questions couvrent tout le cours : web, HTML sémantique, formulaires, accessibilité, CSS, mise en page, responsive et qualité. Le seuil de réussite est de 70 %.

````quiz
id: quiz-final
title: Quiz final — HTML et CSS
kind: final
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Quel code de statut HTTP signale une ressource introuvable ?
    choices:
      - text: "`404`"
        correct: true
      - text: "`200`"
      - text: "`500`"
        feedback: "`500` signale une erreur interne du serveur, pas une ressource absente."
    explanation: "`404` indique que le serveur n'a pas trouvé la ressource demandée."
    difficulty: facile
  - type: single
    prompt: Quel élément doit apparaître une seule fois par page et contenir son contenu principal ?
    choices:
      - text: "`<article>`"
      - text: "`<main>`"
        correct: true
      - text: "`<section>`"
    explanation: "`<main>` désigne le contenu principal unique de la page."
    difficulty: facile
  - type: truefalse
    prompt: Un `<h3>` peut suivre directement un `<h1>` si l'on préfère la taille du `<h3>`.
    answer: false
    explanation: Les niveaux de titre expriment la hiérarchie et ne doivent pas être choisis pour leur taille. La taille se règle en CSS.
    difficulty: facile
  - type: single
    prompt: Quel attribut associe un `<label>` à son champ ?
    choices:
      - text: "`href`"
      - text: "`name`, qui reprend le `name` du champ"
        feedback: "`name` identifie la donnée envoyée, il ne relie pas l'étiquette."
      - text: "`for`, qui reprend l'`id` du champ"
        correct: true
    explanation: "`for` référence l'`id` du champ associé."
    difficulty: moyen
  - type: short
    prompt: Quelle valeur d'attribut `alt` convient à une image purement décorative ? Écrivez-la, guillemets compris.
    answers:
      - '""'
      - "alt=\"\""
    explanation: Un `alt` vide (présent mais sans contenu) indique que l'image doit être ignorée par les lecteurs d'écran.
    difficulty: facile
  - type: numeric
    prompt: "Quel est le rapport de contraste minimal (niveau AA) pour un texte normal ? Donnez le premier nombre du rapport « X : 1 », avec un point comme séparateur décimal."
    answer: 4.5
    tolerance: 0
    explanation: Le niveau AA exige 4,5 pour 1 pour le texte normal.
    difficulty: facile
  - type: single
    prompt: |-
      Quelle couleur aura le titre ?

      ```html
      <h1 class="titre" id="haut">Bonjour</h1>
      ```
      ```css
      h1 { color: green; }
      .titre { color: orange; }
      #haut { color: blue; }
      ```
    choices:
      - text: Bleu
        correct: true
      - text: Orange
        feedback: Une classe est moins spécifique qu'un identifiant.
      - text: Vert
    explanation: "`#haut` vaut (1, 0, 0), `.titre` (0, 1, 0) et `h1` (0, 0, 1) : l'identifiant l'emporte."
    difficulty: difficile
  - type: multiple
    prompt: Quelles propriétés sont héritées par défaut ?
    choices:
      - text: "`color`"
        correct: true
      - text: "`font-family`"
        correct: true
      - text: "`border`"
      - text: "`margin`"
    explanation: Les propriétés de texte se transmettent aux enfants ; les propriétés de boîte non.
    difficulty: moyen
  - type: numeric
    prompt: "Un bloc a `box-sizing: content-box`, `width: 300px`, `padding: 10px` et `border: 5px solid`. Quelle est sa largeur totale en pixels ?"
    answer: 330
    tolerance: 0
    unit: px
    explanation: "300 + 2 × 10 + 2 × 5 = 330. Avec `border-box`, elle serait de 300 px."
    difficulty: moyen
  - type: single
    prompt: Quelle unité respecte le réglage de taille de texte de l'utilisateur ?
    choices:
      - text: "`px`"
      - text: "`rem`"
        correct: true
      - text: "`pt`"
    explanation: "`rem` est relatif à la taille de la racine, modifiable par l'utilisateur."
    difficulty: facile
  - type: single
    prompt: Dans un conteneur flex en `row`, comment centrer verticalement ses enfants ?
    choices:
      - text: "`align-items: center`"
        correct: true
      - text: "`justify-content: center`"
        feedback: Cela centre sur l'axe principal, ici horizontal.
      - text: "`vertical-align: center`"
    explanation: "`align-items` agit sur l'axe transversal, vertical en `row`."
    difficulty: facile
  - type: single
    prompt: Quelle déclaration crée une galerie dont le nombre de colonnes s'adapte, chacune d'au moins 12 rem ?
    choices:
      - text: "`grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr))`"
        correct: true
      - text: "`grid-template-columns: 12rem 12rem`"
      - text: "`display: flex; width: 12rem`"
    explanation: "`auto-fit` et `minmax` créent autant de colonnes que l'espace le permet."
    difficulty: difficile
  - type: single
    prompt: "Un enfant en `position: absolute` se retrouve dans le coin de la page au lieu de sa carte. Que faut-il ajouter à la carte ?"
    choices:
      - text: "`z-index: 1` sans position"
        feedback: "`z-index` ne règle pas le repère de positionnement."
      - text: "`display: block`"
      - text: "`position: relative`"
        correct: true
    explanation: Un ancêtre positionné sert de repère à un enfant absolu.
    difficulty: moyen
  - type: ordering
    prompt: Classez ces étapes d'une approche mobile first.
    items:
      - Déclarer la balise viewport
      - Écrire le CSS de base pour une colonne
      - Ajouter une media query min-width
      - Tester sur plusieurs largeurs
    explanation: On prépare le viewport, on écrit la base mobile, on enrichit pour les grands écrans, puis on teste.
    difficulty: moyen
  - type: single
    prompt: Quel attribut interdit l'envoi d'un champ de formulaire laissé vide, sans écrire de JavaScript ?
    choices:
      - text: "`required`"
        correct: true
      - text: "`placeholder`"
        feedback: Le texte indicatif guide la saisie mais ne bloque rien.
      - text: "`minlength=\"0\"`"
      - text: "`name`"
    explanation: "`required` active la validation native : le navigateur refuse l'envoi tant que le champ est vide. Le serveur doit malgré tout revalider les données."
    difficulty: facile
  - type: single
    prompt: Dans un tableau de données, comment indiquer qu'une cellule d'en-tête décrit toute sa ligne ?
    choices:
      - text: "`<td scope=\"row\">`"
        feedback: "`scope` se place sur une cellule d'en-tête `<th>`, pas sur une cellule de données."
      - text: "`<th scope=\"row\">`"
        correct: true
      - text: "`<caption scope=\"row\">`"
    explanation: "`<th scope=\"row\">` permet au lecteur d'écran d'annoncer l'en-tête de ligne avant chaque valeur."
    difficulty: moyen
  - type: truefalse
    prompt: Une variable CSS déclarée sur `:root` est utilisable dans toute la page, et peut être redéfinie localement sur un composant.
    answer: true
    explanation: Les propriétés personnalisées sont héritées. Déclarée sur `:root`, elle atteint tous les éléments ; la redéfinir sur un élément ne change que ses descendants.
    difficulty: moyen
  - type: single
    prompt: Un bouton ne contient que l'icône ✕. Quelle solution rend son nom accessible, en priorité ?
    choices:
      - text: "`aria-label=\"Fermer\"` sur le `<button>`"
        correct: true
      - text: "`aria-hidden=\"true\"` sur le `<button>`"
        feedback: Cela cacherait le bouton aux lecteurs d'écran au lieu de le nommer.
      - text: "`title` seul sur un `<div>` cliquable"
    explanation: Un vrai `<button>` reçoit le focus au clavier ; `aria-label` lui donne un nom que le lecteur d'écran annonce. Un `div` cliquable ne serait pas atteignable au clavier.
    difficulty: difficile
  - type: matching
    prompt: Associez chaque élément du cours à son usage.
    pairs:
      - left: "`var(--nom)`"
        right: Lire une variable CSS
      - left: "`prefers-reduced-motion`"
        right: Limiter les animations
      - left: "`srcset`"
        right: Proposer plusieurs tailles d'une image
      - left: Validateur W3C
        right: Détecter les erreurs de syntaxe HTML
    explanation: Chaque outil répond à un besoin précis de qualité, de performance ou d'accessibilité.
    difficulty: difficile
````
