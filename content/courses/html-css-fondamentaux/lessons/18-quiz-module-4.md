---
title: Quiz du module 4 — Responsive, organisation et qualité
summary: Responsive design, variables, transitions, outils de développement et validation.
duration: 15
kind: quiz
---

Neuf questions pour valider le module.

````quiz
id: quiz-module-4
title: Quiz du module 4
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Quelle balise `meta` est indispensable pour un rendu correct sur mobile ?
    choices:
      - text: "`<meta charset=\"utf-8\">`"
      - text: "`<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`"
        correct: true
      - text: "`<meta name=\"description\" content=\"...\">`"
    explanation: Le viewport indique au navigateur mobile d'utiliser la largeur réelle de l'appareil. Le charset concerne l'encodage et la description, le référencement.
    difficulty: facile
  - type: single
    prompt: Quelle media query suit l'approche mobile first ?
    choices:
      - text: "`@media (max-width: 40rem) { … }` pour cacher les éléments de bureau"
        feedback: C'est l'approche desktop first.
      - text: "`@media (min-width: 40rem) { … }` pour ajouter des règles aux écrans plus larges"
        correct: true
    explanation: En mobile first, la base cible les petits écrans et `min-width` ajoute des règles quand l'espace augmente.
    difficulty: moyen
  - type: truefalse
    prompt: "`max-width: 100%` associé à `height: auto` garde les proportions d'une image."
    answer: true
    explanation: La largeur est plafonnée, et la hauteur se recalcule à partir du ratio de l'image.
    difficulty: facile
  - type: single
    prompt: "`var(--accent)` ne renvoie rien. Quelle est la cause la plus probable ?"
    choices:
      - text: La variable n'est pas définie dans une portée qui englobe l'élément.
        correct: true
      - text: Les variables CSS ne fonctionnent pas sur `color`.
      - text: Il faut les écrire en majuscules.
    explanation: "Une variable est héritée : elle doit être déclarée sur l'élément ou sur l'un de ses ancêtres (souvent `:root`)."
    difficulty: moyen
  - type: single
    prompt: Quelles propriétés sont recommandées pour des animations fluides ?
    choices:
      - text: "`transform` et `opacity`"
        correct: true
      - text: "`width` et `height`"
        feedback: Elles déclenchent un recalcul de la mise en page, plus coûteux.
      - text: "`margin` et `padding`"
    explanation: Le navigateur peut animer `transform` et `opacity` sans recalculer la mise en page.
    difficulty: difficile
  - type: matching
    prompt: Associez chaque outil à son usage.
    pairs:
      - left: Inspecteur
        right: Voir les règles appliquées à un élément
      - left: Mode appareil
        right: Simuler un écran de téléphone
      - left: Validateur W3C
        right: Détecter les erreurs de syntaxe et d'imbrication
      - left: Panneau Réseau
        right: Contrôler les requêtes et leurs codes de statut
    explanation: Chaque outil couvre un type de diagnostic ; ils se complètent.
    difficulty: facile
  - type: ordering
    prompt: Classez ces blocs d'une feuille de style dans l'ordre recommandé.
    items:
      - Variables
      - Réinitialisation
      - Éléments de base
      - Composants
      - Utilitaires
    explanation: On va du plus général au plus particulier, ce qui correspond aussi au fonctionnement de la cascade.
    difficulty: moyen
  - type: truefalse
    prompt: Une page qui passe la validation W3C est automatiquement accessible.
    answer: false
    explanation: La validation vérifie la syntaxe. Un `alt` absurde, un contraste insuffisant ou un ordre de tabulation illogique restent valides.
    difficulty: moyen
  - type: single
    prompt: "Dans une media query `prefers-reduced-motion: reduce`, que faut-il faire ?"
    choices:
      - text: Supprimer ou atténuer les animations.
        correct: true
      - text: Réduire la taille du texte.
      - text: Passer en thème sombre.
    explanation: Cette préférence signale que l'utilisateur veut limiter les mouvements.
    difficulty: facile
````
