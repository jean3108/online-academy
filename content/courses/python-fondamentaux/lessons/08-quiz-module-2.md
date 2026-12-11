---
title: Quiz du module 2 — Boucles et fonctions
summary: Vérifiez votre maîtrise des boucles, des fonctions, de la portée et des tests.
duration: 15
kind: quiz
---

Ce quiz porte sur les boucles `for` et `while`, les fonctions, la portée des variables et les tests avec `assert`. Plusieurs questions vous demandent de **suivre l'exécution** d'un programme : prenez un papier et notez la valeur des variables à chaque tour, c'est la meilleure méthode pour ne pas se tromper.

````quiz
id: quiz-module-2
title: Quiz du module 2 — Boucles et fonctions
kind: graded
description: Boucles, fonctions, portée, assert.
settings:
  passingScore: 70
  feedback: end
questions:
  - type: numeric
    prompt: |-
      Quelle valeur affiche ce programme ?

      ```python
      s = 0
      for i in range(1, 5):
          s += i
      print(s)
      ```
    answer: 10
    tolerance: 0
    explanation: "`range(1, 5)` produit 1, 2, 3, 4 dont la somme vaut 10. La valeur 5 est exclue."
    difficulty: facile
  - type: single
    prompt: Quelle est la liste produite par `list(range(10, 0, -3))` ?
    choices:
      - text: "`[10, 7, 4, 1]`"
        correct: true
      - text: "`[10, 7, 4, 1, 0]`"
        feedback: Le pas de -3 ne tombe pas sur 0, et 0 est de toute façon exclu.
      - text: "`[7, 4, 1]`"
      - text: Une liste vide
    explanation: "On part de 10 et on retire 3 tant que la valeur reste strictement supérieure à la borne 0 (exclue) : 10, 7, 4, 1."
    difficulty: moyen
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      n = 1
      while n < 50:
          n = n * 3
      print(n)
      ```
    answers:
      - "81"
    placeholder: Un nombre
    explanation: "n prend les valeurs 1, 3, 9, 27, puis 81. À 81 la condition `n < 50` est fausse : la boucle s'arrête et affiche 81."
    difficulty: moyen
  - type: truefalse
    prompt: "`continue` quitte complètement la boucle."
    answer: false
    explanation: "`continue` abandonne seulement le tour en cours et passe au suivant. C'est `break` qui quitte la boucle."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      def carre(x):
          return x * x
          print("fini")

      print(carre(3))
      ```
    choices:
      - text: "`9` seulement"
        correct: true
      - text: "`fini` puis `9`"
        feedback: Rien après un `return` n'est exécuté.
      - text: "`9` puis `fini`"
      - text: "`None`"
    explanation: "`return` termine la fonction : le `print(\"fini\")` n'est jamais atteint."
    difficulty: moyen
  - type: matching
    prompt: Associez chaque notion à sa description.
    pairs:
      - left: Paramètre
        right: Nom d'une valeur attendue dans la définition de la fonction
      - left: Argument
        right: Valeur fournie lors de l'appel
      - left: Variable locale
        right: Variable qui n'existe que pendant l'exécution de la fonction
      - left: "`assert`"
        right: Instruction qui vérifie une condition et lève une erreur sinon
    explanation: Ces quatre termes reviennent constamment dans la documentation et les messages d'erreur.
    difficulty: facile
  - type: single
    prompt: |-
      Que valent `a` et `b` à la fin ?

      ```python
      def f(x):
          x = x + 1
          return x

      a = 5
      b = f(a)
      ```
    choices:
      - text: "`a` vaut 6 et `b` vaut 6"
        feedback: "Le paramètre `x` est une variable locale : modifier `x` ne change pas `a`."
      - text: "`a` vaut 5 et `b` vaut 6"
        correct: true
      - text: "`a` vaut 5 et `b` vaut `None`"
    explanation: "`x` reçoit une copie de la valeur de `a`. Le `return` transmet 6 à `b` ; `a` reste à 5."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de la méthode « tests d'abord ».
    items:
      - Écrire des assertions décrivant le comportement attendu
      - Écrire une première version de la fonction
      - Lancer les tests
      - Corriger la fonction jusqu'à ce que tous les tests passent
    explanation: Les tests font office de cahier des charges ; on itère ensuite entre exécution et correction.
    difficulty: moyen
  - type: multiple
    prompt: Quels appels sont valides pour `def f(a, b=2, c=3):` ?
    choices:
      - text: "`f(1)`"
        correct: true
      - text: "`f(1, c=9)`"
        correct: true
      - text: "`f()`"
        feedback: "`a` n'a pas de valeur par défaut, il est obligatoire."
      - text: "`f(b=5, a=1)`"
        correct: true
    explanation: "Seul `a` est obligatoire ; `b` et `c` ont une valeur par défaut, et les arguments nommés peuvent être donnés dans n'importe quel ordre."
    difficulty: difficile
  - type: single
    prompt: |-
      Que va-t-il se passer ?

      ```python
      def somme(a, b):
          return a + b

      assert somme(2, 2) == 5
      print("fini")
      ```
    choices:
      - text: Le programme affiche `fini`.
      - text: Le programme s'arrête avec une `AssertionError` avant d'afficher `fini`.
        correct: true
      - text: Le programme affiche `False`.
    explanation: "`somme(2, 2)` vaut 4, la condition est fausse : `assert` lève une `AssertionError` et la ligne suivante n'est pas exécutée."
    difficulty: facile
````
