---
title: Quiz du module 4 — Fichiers, erreurs et qualité
summary: Vérifiez vos acquis sur les fichiers, les exceptions, les modules, le style PEP 8 et le débogage.
duration: 15
kind: quiz
---

Ce quiz clôt le dernier module de contenu. Il mêle fichiers texte, exceptions, bibliothèque standard, style et débogage. Comme d'habitude, prédisez le résultat avant de répondre ; le mini-projet qui suit réutilisera tout ce que vous venez de voir.

````quiz
id: quiz-module-4
title: Quiz du module 4 — Fichiers, erreurs et qualité
kind: graded
description: Fichiers texte, exceptions, modules standard, PEP 8 et débogage.
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: |-
      Que fait ce code si le fichier `donnees.txt` existait déjà avec du contenu ?

      ```python
      with open("donnees.txt", "w", encoding="utf-8") as f:
          f.write("neuf")
      ```
    choices:
      - text: Il ajoute « neuf » à la fin du fichier.
        feedback: Ce serait le mode "a".
      - text: Il remplace tout le contenu du fichier par « neuf ».
        correct: true
      - text: Il lève une erreur, car le fichier existe déjà.
    explanation: Le mode `"w"` ouvre le fichier en écriture après l'avoir vidé. Pour compléter un fichier existant, on utilise `"a"`.
    difficulty: facile
  - type: short
    prompt: |-
      Quel mode d'ouverture permet d'ajouter du texte à la fin d'un fichier sans l'effacer ? Répondez par la lettre.
    answers:
      - "a"
    placeholder: Une lettre
    explanation: "`\"a\"` (append) écrit à la fin du fichier existant."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      try:
          valeur = int("7.5")
          print("A")
      except ValueError:
          print("B")
      else:
          print("C")
      finally:
          print("D")
      ```
    choices:
      - text: "`A` puis `C` puis `D`"
      - text: "`B` puis `D`"
        correct: true
      - text: "`B` puis `C` puis `D`"
        feedback: Le bloc else ne s'exécute que si aucune exception n'est levée.
      - text: "`D` seulement"
    explanation: "`int(\"7.5\")` lève une `ValueError` : le `except` affiche B, le `else` est sauté, et `finally` s'exécute toujours (D)."
    difficulty: moyen
  - type: truefalse
    prompt: Une ligne lue dans un fichier avec `for ligne in f:` contient toujours un retour à la ligne final, même la dernière.
    answer: false
    explanation: La dernière ligne n'a pas de `\n` si le fichier ne se termine pas par un retour à la ligne. C'est une raison de plus d'utiliser `strip()`.
    difficulty: difficile
  - type: matching
    prompt: Associez chaque exception à sa cause typique.
    pairs:
      - left: "`FileNotFoundError`"
        right: Ouverture en lecture d'un fichier qui n'existe pas
      - left: "`KeyError`"
        right: Lecture d'une clé absente d'un dictionnaire
      - left: "`IndexError`"
        right: Accès à `liste[10]` dans une liste de 3 éléments
      - left: "`ValueError`"
        right: "`int(\"abc\")`"
    explanation: Chaque type d'exception décrit précisément une catégorie de problème, ce qui permet de n'attraper que celles que l'on sait traiter.
    difficulty: moyen
  - type: single
    prompt: |-
      Quelle est la différence entre `import random` et `from random import randint` ?
    choices:
      - text: Aucune, les deux écritures s'utilisent de la même façon.
      - text: Avec le premier on écrit `random.randint(...)`, avec le second `randint(...)`.
        correct: true
      - text: Le second est plus lent car il charge tout le module.
    explanation: Le premier importe le module et exige le préfixe ; le second importe directement le nom `randint`. Le choix est une question de lisibilité.
    difficulty: facile
  - type: numeric
    prompt: |-
      La ligne CSV `"Ada;15;17;12"` est découpée avec `ligne.split(";")`. Combien d'éléments la liste obtenue contient-elle ?
    answer: 4
    tolerance: 0
    explanation: Trois séparateurs donnent quatre morceaux, le nom et les trois notes. Tous sont des textes.
    difficulty: facile
  - type: multiple
    prompt: Quelles écritures respectent PEP 8 ?
    choices:
      - text: "`TAUX_TVA = 0.20`"
        correct: true
      - text: "`def CalculerPrix(prixHT):`"
        feedback: Le CamelCase n'est pas la convention pour les fonctions et paramètres.
      - text: "`total_general = prix * quantite`"
        correct: true
      - text: "`x=a+b`"
    explanation: Les constantes s'écrivent en majuscules, les variables et fonctions en minuscules avec des tirets bas, et on entoure les opérateurs d'espaces.
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes du traitement d'un fichier CSV de notes.
    items:
      - Ouvrir le fichier avec `with open(...)`
      - Lire une ligne et retirer le retour à la ligne
      - Découper la ligne avec `split`
      - Convertir les notes en nombres
    explanation: "On ouvre, on lit, on découpe puis on convertit : les champs lus sont toujours du texte."
    difficulty: moyen
  - type: single
    prompt: |-
      Ce programme termine sans erreur mais affiche une moyenne fausse. De quelle famille d'erreur s'agit-il ?
    choices:
      - text: Erreur de syntaxe
      - text: Erreur d'exécution
      - text: Erreur de logique
        correct: true
    explanation: "Aucun message n'est produit : le programme fait autre chose que ce que l'on voulait. Seuls des tests ou une relecture le révèlent."
    difficulty: facile
````
