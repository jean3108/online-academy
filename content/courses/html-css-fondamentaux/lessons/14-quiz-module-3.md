---
title: Quiz du module 3 — Maîtriser la mise en page
summary: "Flux, positionnement, Flexbox et Grid : vérifiez que vous savez choisir le bon outil."
duration: 15
kind: quiz
---

Neuf questions pour valider le module.

````quiz
id: quiz-module-3
title: Quiz du module 3
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Quel élément est de type bloc par défaut ?
    choices:
      - text: "`<div>`"
        correct: true
      - text: "`<span>`"
      - text: "`<a>`"
    explanation: "`div` occupe toute la largeur disponible. `span` et `a` sont en ligne."
    difficulty: facile
  - type: single
    prompt: Quelle valeur de `position` retire un élément du flux et le repère par rapport à la fenêtre ?
    choices:
      - text: "`relative`"
      - text: "`absolute`"
        feedback: "`absolute` se repère par rapport à l'ancêtre positionné le plus proche, pas forcément la fenêtre."
      - text: "`sticky`"
      - text: "`fixed`"
        correct: true
    explanation: "`fixed` se repère par rapport à la fenêtre et ne bouge pas au défilement."
    difficulty: moyen
  - type: truefalse
    prompt: "`display: none` masque visuellement l'élément mais conserve sa place dans la mise en page."
    answer: false
    explanation: "`display: none` retire l'élément du flux. C'est `visibility: hidden` qui conserve la place."
    difficulty: moyen
  - type: single
    prompt: "Dans un conteneur `display: flex` en `flex-direction: row`, quelle propriété centre les éléments verticalement ?"
    choices:
      - text: "`justify-content: center`"
      - text: "`align-items: center`"
        correct: true
      - text: "`text-align: center`"
    explanation: En ligne, l'axe transversal est vertical, et `align-items` agit dessus.
    difficulty: moyen
  - type: single
    prompt: Dans un conteneur flex, comment faire occuper à `main` tout l'espace restant à côté d'un menu fixe ?
    choices:
      - text: "`position: absolute` sur `main`"
      - text: "`display: block` sur `main`"
      - text: "`flex: 1` sur `main`"
        correct: true
    explanation: "`flex: 1` donne au contenu une part de l'espace libre."
    difficulty: moyen
  - type: numeric
    prompt: "Une grille a `grid-template-columns: repeat(4, 1fr)`. Combien de colonnes compte-t-elle ?"
    answer: 4
    tolerance: 0
    explanation: "`repeat(4, 1fr)` équivaut à `1fr 1fr 1fr 1fr`."
    difficulty: facile
  - type: matching
    prompt: Associez chaque besoin à l'outil le plus adapté.
    pairs:
      - left: Barre de navigation en ligne
        right: Flexbox
      - left: Page avec en-tête, barre latérale et pied
        right: Grid
      - left: Badge dans le coin d'une carte
        right: position absolute
      - left: En-tête qui reste visible au défilement
        right: position sticky
    explanation: Le choix de l'outil dépend de la dimension du problème (un axe ou deux) et du besoin de sortir du flux.
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes pour créer une galerie en Grid.
    items:
      - Écrire un conteneur avec plusieurs enfants
      - Activer display grid sur le conteneur
      - Définir grid-template-columns
      - Ajouter gap entre les cellules
    explanation: On crée d'abord la structure HTML, puis on active la grille, on décrit les colonnes et on règle les espaces.
    difficulty: facile
  - type: single
    prompt: "Un enfant en `position: absolute` doit se placer dans le coin de sa carte. Que faut-il ajouter à la carte ?"
    choices:
      - text: "`position: relative`"
        correct: true
      - text: "`display: block`"
      - text: "`overflow: hidden`"
    explanation: Une position non statique sur le parent en fait le repère du positionnement absolu de l'enfant.
    difficulty: moyen
````
