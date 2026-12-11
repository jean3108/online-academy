---
title: Quiz du module 2 — Accessibilité et bases de CSS
summary: Contrôlez vos acquis sur l'accessibilité, les sélecteurs, la cascade, le modèle de boîte et la typographie.
duration: 15
kind: quiz
---

Dix questions pour valider le module. Les explications sont aussi importantes que les réponses.

````quiz
id: quiz-module-2
title: Quiz du module 2
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Quel élément est le plus approprié pour une action déclenchée par un clic (par exemple « Ajouter au panier ») ?
    choices:
      - text: "`<button>`"
        correct: true
      - text: "`<div onclick=\"...\">`"
      - text: "`<span onclick=\"...\">`"
    explanation: "`<button>` reçoit le focus, s'active au clavier et est annoncé comme un bouton. Un `div` ou un `span` demandent du code supplémentaire pour y parvenir."
    difficulty: facile
  - type: numeric
    prompt: "Le contraste minimal AA pour un texte normal est de X : 1. Que vaut X ? (Séparateur décimal : le point.)"
    answer: 4.5
    tolerance: 0
    explanation: Le niveau AA exige 4,5 pour 1 pour le texte normal (3 pour 1 pour le texte large).
    difficulty: moyen
  - type: truefalse
    prompt: "`alt=\"\"` est une erreur : toutes les images doivent avoir un texte alternatif non vide."
    answer: false
    explanation: Pour une image décorative, un `alt` vide est la bonne pratique. Il indique qu'aucune information n'est à restituer.
    difficulty: moyen
  - type: single
    prompt: |-
      Quelle est la couleur du lien ?

      ```html
      <a class="nav-lien" href="#">Accueil</a>
      ```
      ```css
      a { color: red; }
      .nav-lien { color: green; }
      a { color: blue; }
      ```
    choices:
      - text: Rouge
      - text: Vert
        correct: true
      - text: Bleu
        feedback: "Le dernier `a` est écrit après, mais sa spécificité (0, 0, 1) est inférieure à celle de `.nav-lien` (0, 1, 0). L'ordre ne départage que des spécificités égales."
    explanation: La classe l'emporte sur le sélecteur de type, quel que soit l'ordre d'écriture.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque sélecteur à ce qu'il cible.
    pairs:
      - left: ".carte"
        right: Les éléments de classe carte
      - left: "#haut"
        right: L'élément d'identifiant haut
      - left: "ul > li"
        right: Les li enfants directs d'un ul
      - left: "a:hover"
        right: Un lien survolé
    explanation: Le point désigne une classe, le dièse un identifiant, le chevron un enfant direct et les deux-points une pseudo-classe.
    difficulty: facile
  - type: single
    prompt: "Un bloc de `width: 300px` possède `padding: 10px` et `border: 2px solid` avec `box-sizing: border-box`. Quelle est sa largeur affichée ?"
    choices:
      - text: 300 px
        correct: true
      - text: 324 px
        feedback: C'est le résultat avec `content-box`, où padding et bordure s'ajoutent.
      - text: 312 px
    explanation: Avec `border-box`, `width` inclut padding et bordure ; la boîte mesure donc exactement 300 px.
    difficulty: moyen
  - type: multiple
    prompt: Parmi ces propriétés, lesquelles sont héritées par défaut ?
    choices:
      - text: "`color`"
        correct: true
      - text: "`padding`"
      - text: "`font-size`"
        correct: true
      - text: "`background-color`"
    explanation: La couleur du texte et la taille de police se transmettent. Padding et fond sont propres à chaque boîte.
    difficulty: moyen
  - type: ordering
    prompt: Classez ces sélecteurs du MOINS au PLUS spécifique.
    items:
      - "`li`"
      - "`ul li`"
      - "`.menu li`"
      - "`#nav li`"
    explanation: "`li` (0,0,1), `ul li` (0,0,2), `.menu li` (0,1,1), `#nav li` (1,0,1)."
    difficulty: difficile
  - type: single
    prompt: Quelle unité respecte le réglage de taille de texte choisi par l'utilisateur dans son navigateur ?
    choices:
      - text: "`rem`"
        correct: true
      - text: "`px`"
      - text: "`pt`"
    explanation: "`rem` repose sur la taille de police de la racine, que l'utilisateur peut modifier. `px` et `pt` sont absolues."
    difficulty: facile
  - type: short
    prompt: Quelle propriété CSS règle l'espace extérieur autour d'une boîte ?
    answers:
      - margin
      - "`margin`"
    explanation: La marge sépare la boîte de ses voisines ; le padding, lui, est à l'intérieur de la bordure.
    difficulty: facile
````
