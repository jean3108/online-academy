---
title: Quiz final — Python, les fondamentaux
summary: 18 questions pour valider l'ensemble du cours, des variables aux fichiers et aux exceptions.
duration: 25
kind: quiz
---

Voici le quiz final du cours (18 questions). Il couvre tout le programme : variables et types, conditions et boucles, fonctions, chaînes et collections, fichiers, exceptions, bibliothèque standard, tests et débogage. Les questions vont des plus accessibles aux plus subtiles. Dérouler le code **à la main**, sur papier, est la meilleure stratégie. Un score de 70 % valide le cours.

````quiz
id: quiz-final
title: Quiz final — Python, les fondamentaux
kind: final
description: Évaluation de fin de cours sur l'ensemble des notions.
settings:
  passingScore: 70
  shuffleQuestions: false
  feedback: end
questions:
  - type: single
    prompt: |-
      Quel est le type de la valeur `7 / 2` en Python ?
    choices:
      - text: "`int`, car 7 et 2 sont des entiers"
        feedback: L'opérateur `/` produit toujours un float.
      - text: "`float`"
        correct: true
      - text: "`str`"
    explanation: "La division `/` renvoie toujours un `float` (ici `3.5`). La division entière s'écrit `//` et donne `3`."
    difficulty: facile
  - type: truefalse
    prompt: "Écrire `if x = 3:` provoque une erreur de syntaxe, car la comparaison s'écrit `==`."
    answer: true
    explanation: "`=` est l'affectation, `==` la comparaison. Python refuse l'affectation dans une condition `if` écrite ainsi."
    difficulty: facile
  - type: short
    prompt: Quel mot-clé permet à une fonction de renvoyer une valeur à l'appelant ?
    answers:
      - return
    placeholder: Un mot-clé
    explanation: Sans `return`, une fonction renvoie `None`.
    difficulty: facile
  - type: short
    prompt: |-
      Qu'affiche `print("Python"[1:3])` ?
    answers:
      - "yt"
    placeholder: Deux lettres
    explanation: "La tranche `[1:3]` prend les indices 1 et 2 (la borne 3 est exclue) : « y » et « t »."
    difficulty: facile
  - type: single
    prompt: Selon les conventions PEP 8, quel nom convient pour une constante qui contient le taux de TVA ?
    choices:
      - text: "`TauxTva`"
        feedback: Le CamelCase est réservé aux noms de classes.
      - text: "`taux-tva`"
        feedback: Le tiret est lu comme une soustraction ; ce n'est pas un nom valide.
      - text: "`TAUX_TVA`"
        correct: true
    explanation: Les constantes s'écrivent en majuscules séparées par des tirets bas ; les variables et fonctions en minuscules avec tirets bas.
    difficulty: facile
  - type: multiple
    prompt: Quels noms sont des noms de variables valides en Python ?
    choices:
      - text: "`_total`"
        correct: true
      - text: "`prix2`"
        correct: true
      - text: "`2prix`"
        feedback: Un nom ne peut pas commencer par un chiffre.
      - text: "`mon-prix`"
        feedback: Le tiret est lu comme une soustraction.
    explanation: Un nom contient lettres, chiffres et tirets bas, sans commencer par un chiffre ; le tiret et l'espace sont interdits.
    difficulty: facile
  - type: matching
    prompt: Associez chaque besoin à la structure de données la plus adaptée.
    pairs:
      - left: Retrouver un prix à partir du nom d'un produit
        right: Dictionnaire
      - left: Supprimer les doublons dans une série de valeurs
        right: Ensemble
      - left: Mémoriser des coordonnées (x, y) fixes
        right: Tuple
      - left: Conserver des messages dans l'ordre d'arrivée
        right: Liste
    explanation: Le choix dépend de l'accès voulu (par clé, par appartenance, par position) et de la modifiabilité.
    difficulty: facile
  - type: numeric
    prompt: |-
      Quelle valeur affiche ce programme ?

      ```python
      total = 0
      for n in range(1, 8):
          if n % 3 == 0:
              continue
          total += n
      print(total)
      ```
    answer: 19
    tolerance: 0
    explanation: "`continue` saute les multiples de 3 (3 et 6). On additionne 1 + 2 + 4 + 5 + 7 = 19."
    difficulty: moyen
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      a = [1, 2, 3]
      b = a
      b[0] = 99
      print(a)
      ```
    choices:
      - text: "`[1, 2, 3]`"
        feedback: "`b = a` ne copie pas la liste, c'est un alias."
      - text: "`[99, 2, 3]`"
        correct: true
      - text: "`[99]`"
    explanation: "`a` et `b` désignent la même liste : la modification via `b` est visible via `a`. `b = a.copy()` aurait évité cela."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes d'un algorithme qui cherche le plus grand élément d'une liste non vide.
    items:
      - Initialiser le maximum avec le premier élément
      - Parcourir les éléments suivants
      - Si un élément dépasse le maximum, le mémoriser
      - Renvoyer le maximum
    explanation: On part d'une valeur de référence, on compare chaque élément à celle-ci en la mettant à jour si besoin, puis on renvoie le résultat une fois le parcours terminé.
    difficulty: moyen
  - type: numeric
    prompt: |-
      Que vaut `d["a"]` à la fin de ce programme ?

      ```python
      d = {}
      for c in "abca":
          d[c] = d.get(c, 0) + 1
      ```
    answer: 2
    tolerance: 0
    explanation: Le dictionnaire compte les occurrences ; la lettre « a » apparaît deux fois dans « abca ».
    difficulty: moyen
  - type: single
    prompt: |-
      Que contient `r` ?

      ```python
      r = [x for x in range(10) if x % 3 == 0]
      ```
    choices:
      - text: "`[3, 6, 9]`"
        feedback: "0 est divisible par 3 : `0 % 3 == 0`."
      - text: "`[0, 3, 6, 9]`"
        correct: true
      - text: "`[0, 3, 6, 9, 12]`"
    explanation: "`range(10)` va de 0 à 9. Les multiples de 3 sont 0, 3, 6 et 9 (12 est hors de la plage)."
    difficulty: moyen
  - type: truefalse
    prompt: "`open(\"scores.txt\", \"w\")` efface le contenu de `scores.txt` s'il existe déjà."
    answer: true
    explanation: Le mode `"w"` tronque le fichier à l'ouverture ; le mode `"a"` ajouterait à la fin.
    difficulty: moyen
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      def convertir(texte):
          try:
              return int(texte)
          except ValueError:
              return -1

      print(convertir("12"), convertir("douze"), convertir("3.5"))
      ```
    answers:
      - "12 -1 -1"
    placeholder: Trois valeurs séparées par des espaces
    explanation: "`int(\"12\")` vaut 12. `int(\"douze\")` et `int(\"3.5\")` lèvent une `ValueError`, attrapée : la fonction renvoie -1 dans les deux cas."
    difficulty: moyen
  - type: single
    prompt: |-
      Que se passe-t-il à l'exécution ?

      ```python
      x = 10

      def f():
          print(x)
          x = 5

      f()
      ```
    choices:
      - text: Affiche `10`
        feedback: Comme `x` est affectée dans `f`, Python la considère locale dans toute la fonction.
      - text: Affiche `5`
      - text: Lève une `UnboundLocalError`
        correct: true
      - text: Lève une `SyntaxError`
    explanation: "Une affectation dans la fonction rend `x` locale pour **tout** le corps ; le `print(x)` lit donc une variable locale qui n'a pas encore de valeur."
    difficulty: difficile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      def f():
          try:
              return "A"
          finally:
              print("B")

      print(f())
      ```
    choices:
      - text: "`A` seulement"
      - text: "`B` puis `A`"
        correct: true
        feedback: "`finally` s'exécute avant que la fonction ne rende réellement la main."
      - text: "`A` puis `B`"
    explanation: "Le `return \"A\"` prépare la valeur, mais `finally` s'exécute toujours avant la sortie de la fonction : `B` est affiché, puis la valeur `A` est affichée par le `print` extérieur."
    difficulty: difficile
  - type: multiple
    prompt: Lesquelles de ces assertions réussissent (aucune `AssertionError`) ?
    choices:
      - text: "`assert 0.1 + 0.2 == 0.3`"
        feedback: "La somme vaut `0.30000000000000004` à cause de la représentation binaire."
      - text: "`assert \"abc\"[::-1] == \"cba\"`"
        correct: true
      - text: "`assert sorted({3, 1, 2}) == [1, 2, 3]`"
        correct: true
      - text: "`assert round(2.5) == 3`"
        feedback: "`round(2.5)` renvoie 2 : Python arrondit les valeurs à égale distance vers l'entier pair."
    explanation: "Seules la tranche inversée et le tri d'un ensemble réussissent. Les flottants ne se comparent pas avec `==`, et `round` arrondit 2.5 à 2."
    difficulty: difficile
  - type: single
    prompt: |-
      Que renvoie `Counter("banane").most_common(1)` ?

      ```python
      from collections import Counter
      ```
    choices:
      - text: "`[('n', 2)]`"
        feedback: "« a » et « n » apparaissent chacun deux fois, mais « a » est rencontré en premier."
      - text: "`[('a', 2), ('n', 2)]`"
        feedback: "`most_common(1)` ne renvoie qu'un seul couple."
      - text: "`[('a', 2)]`"
        correct: true
    explanation: "« a » et « n » sont à égalité avec 2 occurrences. `Counter` classe les éléments à égalité dans leur ordre de première apparition : « a » vient avant « n », et `most_common(1)` ne garde qu'un couple."
    difficulty: difficile
````
