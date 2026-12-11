---
title: Quiz du module 1 — Premiers pas
summary: Vérifiez vos acquis sur les variables, les types, les expressions et les conditions.
duration: 15
kind: quiz
---

Vous avez vu les variables, les types, les expressions, les saisies et les conditions. Ce quiz de synthèse mélange ces notions : **prédisez** d'abord le résultat dans votre tête, puis répondez. Vous pouvez recopier un extrait dans un bloc exécutable pour vérifier, mais essayez d'abord sans.

Un score de 70 % valide le module. En cas de doute, retournez relire la leçon concernée : les explications des réponses vous indiquent laquelle.

````quiz
id: quiz-module-1
title: Quiz du module 1 — Premiers pas
kind: graded
description: Variables, types, expressions, saisie et conditions.
settings:
  passingScore: 70
  shuffleQuestions: false
  feedback: end
questions:
  - type: single
    prompt: |-
      Que fait l'instruction `score = 10` ?
    choices:
      - text: Elle affirme que `score` est égal à 10 pour toute la suite du programme.
        feedback: Ce serait vrai en mathématiques, mais ici la valeur peut être remplacée plus tard.
      - text: Elle range la valeur 10 dans la variable `score`.
        correct: true
      - text: Elle compare `score` à 10 et renvoie un booléen.
    explanation: "`=` est une affectation. La comparaison s'écrit `==`."
    difficulty: facile
  - type: single
    prompt: |-
      Quel est le type de la valeur `"3.14"` ?
    choices:
      - text: "`float`"
        feedback: Les guillemets en font du texte, même si le contenu ressemble à un nombre.
      - text: "`str`"
        correct: true
      - text: "`int`"
    explanation: Tout ce qui est entre guillemets est une chaîne de caractères (`str`).
    difficulty: facile
  - type: numeric
    prompt: Que vaut `47 // 10` ?
    answer: 4
    tolerance: 0
    explanation: "`//` est la division entière : 47 contient 4 fois 10 (le reste, `47 % 10`, vaut 7)."
    difficulty: facile
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      a = "5"
      b = 3
      print(a * b)
      ```
    answers:
      - "555"
    placeholder: Le texte affiché
    explanation: "Un texte multiplié par un entier est répété : `\"5\" * 3` donne `\"555\"`. Aucune erreur, mais aucune multiplication de nombres non plus : il fallait `int(a) * b` pour obtenir 15."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes d'un programme qui demande l'année de naissance et affiche l'âge.
    items:
      - Lire la saisie avec `input()`
      - Convertir le texte en entier avec `int()`
      - Calculer l'âge par une soustraction
      - Afficher le résultat avec `print()`
    explanation: Le texte saisi doit être converti avant de servir au calcul, et l'affichage vient en dernier.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque expression à sa valeur.
    pairs:
      - left: "`9 % 4`"
        right: "1"
      - left: "`9 // 4`"
        right: "2"
      - left: "`9 / 4`"
        right: "2.25"
      - left: "`2 ** 3`"
        right: "8"
    explanation: "Le modulo `%` donne le reste, `//` le quotient entier, `/` la division décimale et `**` la puissance."
    difficulty: moyen
  - type: truefalse
    prompt: "`input()` renvoie un entier lorsque l'utilisateur tape des chiffres."
    answer: false
    explanation: "`input()` renvoie toujours un `str`. Il faut convertir avec `int()` ou `float()`."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      n = 7
      if n % 2 == 0:
          print("pair")
      elif n > 5:
          print("grand impair")
      else:
          print("petit impair")
      ```
    choices:
      - text: "`pair`"
      - text: "`grand impair`"
        correct: true
      - text: "`petit impair`"
      - text: "`grand impair` puis `petit impair`"
        feedback: Un seul bloc d'une chaîne if/elif/else est exécuté.
    explanation: "7 n'est pas pair ; le test `n > 5` est vrai, on affiche donc `grand impair` et on saute le `else`."
    difficulty: moyen
  - type: multiple
    prompt: "Quelles lignes provoquent une erreur à l'exécution ou à la lecture du code ?"
    choices:
      - text: "`print(\"Total : \" + 12)`"
        correct: true
        feedback: Impossible de concaténer un texte et un entier sans conversion.
      - text: "`prix_ttc = 12 * 1.2`"
      - text: "`2eme_place = 3`"
        correct: true
        feedback: Un nom de variable ne peut pas commencer par un chiffre.
      - text: "`print(f\"Total : {12}\")`"
    explanation: "Seules deux lignes sont invalides. Les f-strings savent formater des nombres sans conversion explicite."
    difficulty: moyen
  - type: single
    prompt: |-
      On veut afficher « mineur » pour un âge inférieur à 18, « majeur » sinon. Quelle écriture est correcte ?
    choices:
      - text: |-
          `if age < 18 print("mineur")`
        feedback: Il manque les deux-points et le retour à la ligne indenté.
      - text: |-
          `if age < 18: print("mineur") else: print("majeur")`
      - text: |-
          `if age < 18:` puis, indenté, `print("mineur")`, puis `else:` puis, indenté, `print("majeur")`
        correct: true
    explanation: Chaque branche est introduite par un mot-clé suivi de deux-points, et son bloc est indenté. La forme sur une seule ligne n'est pas valide ainsi.
    difficulty: difficile
````
