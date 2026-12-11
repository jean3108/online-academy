---
title: Quiz du module 3 — Chaînes et collections
summary: Vérifiez votre maîtrise des chaînes, listes, tuples, dictionnaires, ensembles et compréhensions.
duration: 20
kind: quiz
---

Chaînes, listes, tuples, dictionnaires, ensembles, compréhensions : ce quiz vous demande surtout de **choisir la bonne structure** et de **prédire le résultat** d'un petit programme. Prenez le temps de dérouler le code à la main avant de répondre.

````quiz
id: quiz-module-3
title: Quiz du module 3 — Chaînes et collections
kind: graded
description: Chaînes, listes, tuples, dictionnaires, ensembles et compréhensions.
settings:
  passingScore: 70
  feedback: end
questions:
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      s = "algorithme"
      print(s[:4] + s[-2:])
      ```
    answers:
      - "algome"
    placeholder: Un mot
    explanation: "`s[:4]` donne « algo » et `s[-2:]` les deux derniers caractères « me » : on obtient « algome »."
    difficulty: moyen
  - type: single
    prompt: |-
      Que contient `mots` après ce code ?

      ```python
      mots = "un deux  trois".split(" ")
      ```
    choices:
      - text: "`['un', 'deux', 'trois']`"
        feedback: Avec `split(" ")`, deux espaces consécutifs produisent une chaîne vide.
      - text: "`['un', 'deux', '', 'trois']`"
        correct: true
      - text: "`['un deux  trois']`"
    explanation: "`split(\" \")` coupe à chaque espace, donc deux espaces de suite créent un élément vide. `split()` sans argument évite ce piège."
    difficulty: difficile
  - type: single
    prompt: |-
      Quelle valeur vaut `l` à la fin ?

      ```python
      l = [3, 1, 2]
      m = sorted(l)
      ```
    choices:
      - text: "`[1, 2, 3]`"
      - text: "`[3, 1, 2]`"
        correct: true
    explanation: "`sorted` renvoie une nouvelle liste triée et laisse `l` inchangée (ici `m` vaut `[1, 2, 3]`). C'est `l.sort()` qui trierait en place."
    difficulty: moyen
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      a = [1, 2]
      b = a
      b.append(3)
      c = a[:]
      c.append(4)
      print(a)
      ```
    choices:
      - text: "`[1, 2]`"
      - text: "`[1, 2, 3]`"
        correct: true
      - text: "`[1, 2, 3, 4]`"
        feedback: "`c = a[:]` est une vraie copie : l'ajout dans `c` n'affecte pas `a`."
    explanation: "`b` est un alias de `a` (l'ajout de 3 se voit dans `a`), tandis que `c = a[:]` est une copie indépendante."
    difficulty: moyen
  - type: truefalse
    prompt: Un dictionnaire peut contenir deux fois la même clé avec des valeurs différentes.
    answer: false
    explanation: Les clés sont uniques ; affecter une valeur à une clé existante remplace l'ancienne.
    difficulty: facile
  - type: numeric
    prompt: |-
      Que vaut `len({"a": 1, "b": 2, "a": 3})` ?
    answer: 2
    tolerance: 0
    explanation: La clé "a" apparaît deux fois, la seconde valeur (3) remplace la première ; il reste deux clés, "a" et "b".
    difficulty: difficile
  - type: matching
    prompt: Associez chaque besoin à la structure la plus adaptée.
    pairs:
      - left: Associer un nom de produit à son prix
        right: Dictionnaire
      - left: Garder la liste des inscrits sans doublon
        right: Ensemble
      - left: Mémoriser un couple de coordonnées fixe
        right: Tuple
      - left: Ajouter des messages dans l'ordre d'arrivée
        right: Liste
    explanation: Chaque structure a un usage privilégié, déterminé par l'accès voulu (par nom, par appartenance, par position) et par la modifiabilité.
    difficulty: facile
  - type: single
    prompt: |-
      Que contient `r` ?

      ```python
      r = [x * 2 for x in range(5) if x % 2 == 1]
      ```
    choices:
      - text: "`[2, 6]`"
        correct: true
      - text: "`[0, 4, 8]`"
        feedback: Ce sont les doubles des nombres pairs ; le filtre garde les impairs.
      - text: "`[1, 3]`"
    explanation: "Les impairs de `range(5)` sont 1 et 3 ; leurs doubles sont 2 et 6."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes pour compter les mots d'une liste avec un dictionnaire.
    items:
      - Créer un dictionnaire vide
      - Parcourir chaque mot de la liste
      - Lire le total actuel du mot, ou 0 s'il est absent
      - Stocker ce total augmenté de 1
    explanation: On initialise avant la boucle, puis à chaque tour on lit le compteur (avec `get`) et on le met à jour.
    difficulty: moyen
  - type: multiple
    prompt: Lesquelles de ces instructions provoquent une erreur ?
    choices:
      - text: "`t = (1, 2); t[0] = 5`"
        correct: true
      - text: "`s = \"abc\"; s[1] = \"x\"`"
        correct: true
      - text: "`l = [1, 2]; l[0] = 5`"
      - text: "`d = {\"a\": 1}; d[\"b\"] = 2`"
    explanation: Tuples et chaînes sont immuables ; listes et dictionnaires acceptent la modification d'un élément ou l'ajout d'une clé.
    difficulty: moyen
````
