---
title: Invariants de boucle et terminaison
summary: Prouver qu'une boucle est correcte avec un invariant et qu'elle s'arrête avec un variant.
duration: 30
kind: lesson
---

Votre fonction passe trois tests, puis plante en production sur un cas que personne n'avait imaginé. Les tests montrent la **présence** de bugs, jamais leur **absence**. Pour être certain qu'une boucle fait ce qu'elle doit, il existe une méthode de raisonnement simple : l'**invariant**. Associée à un **variant**, elle prouve que la boucle est correcte *et* qu'elle s'arrête.

À la fin de cette leçon, vous saurez :

- énoncer un invariant de boucle et vérifier ses trois propriétés ;
- justifier la terminaison d'une boucle avec un variant ;
- repérer une boucle qui ne se termine pas ou qui est fausse « d'un cran ».

## Qu'est-ce qu'un invariant ?

Observez la boucle qui calcule la somme d'une liste. À chaque tour, `total` contient la somme des éléments déjà traités. Cette phrase est vraie **avant** la boucle, **après chaque tour**, et **à la sortie** : c'est un invariant.

:::definition Invariant de boucle
Un **invariant de boucle** est une propriété sur les variables qui est vraie **avant** la première itération (initialisation), qui reste vraie après chaque itération si elle l'était avant (conservation), et qui, à la sortie de la boucle, **entraîne le résultat voulu** (conclusion).
:::

Vérifions-le en pratique avec des `assert`. Lancez le code : aucune assertion ne doit échouer.

```python run
def somme(valeurs):
    total = 0
    for i in range(len(valeurs)):
        # Invariant : total == somme des i premiers éléments
        assert total == sum(valeurs[:i])
        total += valeurs[i]
    assert total == sum(valeurs)   # conclusion : i vaut len(valeurs)
    return total

print(somme([4, 8, 15, 16, 23, 42]))
```

Les trois propriétés se lisent ici :

| Propriété | Dans `somme` |
| --- | --- |
| Initialisation | Avant le 1er tour, `i = 0` et `total = 0` : somme de zéro élément |
| Conservation | Si `total` est la somme de `valeurs[:i]`, alors `total + valeurs[i]` est celle de `valeurs[:i+1]` |
| Conclusion | À la sortie, tous les éléments sont traités : `total` est la somme de la liste entière |

## Un invariant pour un vrai algorithme : le maximum

Reprenons `maximum`. Quel invariant ? « `meilleur` est le plus grand des éléments de `valeurs[:i]` ». Le piège est de l'énoncer trop vaguement (« `meilleur` est un bon candidat ») : un invariant utile doit être **assez précis pour conclure**.

```python run
def maximum(valeurs):
    meilleur = valeurs[0]
    for i in range(1, len(valeurs)):
        # Invariant : meilleur == max(valeurs[:i])
        assert meilleur == max(valeurs[:i])
        if valeurs[i] > meilleur:
            meilleur = valeurs[i]
    assert meilleur == max(valeurs)
    return meilleur

print(maximum([3, 9, 2, 9, 5]))
```

Ces assertions ne coûtent rien à écrire pendant le développement. On les retire ou on les désactive en production, car calculer `max(valeurs[:i])` à chaque tour change la complexité.

:::tip Chercher l'invariant
Posez-vous la question : « à mi-parcours, que sait-on **déjà** et que reste-t-il à faire ? ». La partie déjà faite décrit l'invariant ; la boucle ne fait qu'étendre cette partie d'un élément.
:::

## Terminaison : le variant

Un invariant seul n'empêche pas une boucle infinie. Pour prouver qu'elle s'arrête, on cherche un **variant** : une quantité entière qui décroît strictement à chaque tour tout en restant positive ou nulle.

:::definition Variant de boucle
Un **variant** est une expression à valeurs entières, **bornée inférieurement**, qui **diminue strictement** à chaque itération. Comme il n'existe pas de suite d'entiers positifs strictement décroissante infinie, la boucle s'arrête.
:::

Dans une boucle `for` sur `range`, le variant est le nombre d'itérations restantes : la terminaison est automatique. Dans une boucle `while`, il faut le chercher soi-même. Exemple : le PGCD d'Euclide.

```python run
def pgcd(a, b):
    # Précondition : a >= 0 et b >= 0, non tous deux nuls
    while b != 0:
        # Variant : b, entier >= 0 qui diminue strictement
        # Invariant : pgcd(a, b) est inchangé
        a, b = b, a % b
    return a

print(pgcd(84, 36))
print(pgcd(17, 5))
```

À chaque tour, le nouveau `b` vaut `a % b`, qui est **strictement inférieur** à l'ancien `b`. Le variant `b` décroît donc, reste positif, et atteint 0 : la boucle se termine. L'invariant « le PGCD de `(a, b)` ne change pas » prouve que le résultat final (`a` quand `b = 0`) est bien le PGCD de départ.

:::warning Le piège de la boucle while
Voici une boucle qui semble raisonnable. Pour `n = 7`, que se passe-t-il ?

```python
def tous_les_pairs(n):
    i = 0
    while i != n:
        i += 2
```

Pour `n` impair, `i` vaut 0, 2, 4, 6, 8, … et n'est **jamais égal** à `n` : la boucle est infinie. Le variant `n - i` n'est pas toujours positif. Le test `while i < n` règle le problème.
:::

## Invariant et recherche d'erreurs « d'un cran »

Les erreurs de borne (*off-by-one*) sont la première cause de bugs en algorithmique. L'invariant les repère. Que vaut cette fonction censée compter les éléments pairs ?

```python run
def compter_pairs(valeurs):
    compteur = 0
    for i in range(len(valeurs) - 1):    # bug volontaire
        if valeurs[i] % 2 == 0:
            compteur += 1
    return compteur

print(compter_pairs([2, 4, 6]))   # attendu : 3
```

L'invariant « `compteur` = nombre de pairs dans `valeurs[:i]` » est correct, mais à la sortie `i` vaut `len(valeurs) - 1` et non `len(valeurs)` : la **conclusion** échoue. Rédiger la conclusion explicitement révèle le bug. Corrigez-le dans l'exercice qui suit.

```exercise
title: Corriger la borne
language: python
instructions: |-
  La fonction `compter_pairs(valeurs)` doit renvoyer le nombre d'entiers **pairs** de la liste. Le code fourni oublie le dernier élément.

  Corrigez-la (la liste vide doit renvoyer `0`).
starter: |-
  def compter_pairs(valeurs):
      compteur = 0
      for i in range(len(valeurs) - 1):
          if valeurs[i] % 2 == 0:
              compteur += 1
      return compteur
solution: |-
  def compter_pairs(valeurs):
      compteur = 0
      for i in range(len(valeurs)):
          if valeurs[i] % 2 == 0:
              compteur += 1
      return compteur
tests: |-
  assert compter_pairs([2, 4, 6]) == 3
  assert compter_pairs([1, 3, 5]) == 0
  assert compter_pairs([]) == 0
  assert compter_pairs([7, 8]) == 1
  assert compter_pairs([8]) == 1
hints:
  - Combien d'éléments la boucle doit-elle parcourir ?
  - "`range(len(valeurs))` produit tous les indices de `0` à `len(valeurs) - 1`."
```

```exercise
title: Écrire une boucle avec variant
language: python
instructions: |-
  Écrivez `nb_chiffres(n)` qui renvoie le nombre de chiffres de l'entier `n >= 0` écrit en base 10, **sans** convertir en chaîne. On convient que `0` a un seul chiffre.

  Indice de raisonnement : le variant est `n` lui-même, qui diminue à chaque division entière par 10.
starter: |-
  def nb_chiffres(n):
      # À compléter
      pass
solution: |-
  def nb_chiffres(n):
      compteur = 1
      while n >= 10:
          n //= 10
          compteur += 1
      return compteur
tests: |-
  assert nb_chiffres(0) == 1
  assert nb_chiffres(7) == 1
  assert nb_chiffres(10) == 2
  assert nb_chiffres(99) == 2
  assert nb_chiffres(123456) == 6
hints:
  - Tant que `n >= 10`, divisez-le par 10 avec `//` et comptez.
  - Initialisez le compteur à 1 pour traiter `0` et les nombres à un chiffre.
```

```parsons
title: Algorithme d'Euclide
instructions: Remettez les lignes dans l'ordre pour obtenir le PGCD.
language: python
lines:
  - "def pgcd(a, b):"
  - "    while b != 0:"
  - "        a, b = b, a % b"
  - "    return a"
distractors:
  - "    while b == 0:"
```

```quiz
title: Quiz — Invariants et terminaison
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: À quoi sert le variant d'une boucle ?
    choices:
      - text: À prouver que le résultat est correct
        feedback: C'est le rôle de l'invariant.
      - text: À prouver que la boucle se termine
        correct: true
      - text: À accélérer la boucle
      - text: À éviter les erreurs de type
    explanation: Un variant est un entier borné qui décroît strictement à chaque tour. Il garantit la terminaison, pas la correction du résultat.
    difficulty: facile
  - type: multiple
    prompt: Quelles sont les trois étapes de la preuve par invariant ?
    choices:
      - text: Initialisation
        correct: true
      - text: Conservation
        correct: true
      - text: Optimisation
      - text: Conclusion
        correct: true
    explanation: L'invariant doit être vrai avant la boucle, rester vrai à chaque tour, puis permettre de conclure à la sortie. L'optimisation n'est pas une étape de preuve.
    difficulty: moyen
  - type: single
    prompt: |-
      Que vaut le variant naturel de cette boucle ?

      ```python
      i = 10
      while i > 0:
          i -= 3
      ```
    choices:
      - text: "`i`, qui diminue de 3 à chaque tour et reste borné par 0 tant que la condition tient"
        correct: true
      - text: "`i + 3`, qui augmente"
      - text: Il n'y en a pas, la boucle est infinie.
        feedback: "`i` vaut 10, 7, 4, 1 puis -2 : la condition `i > 0` devient fausse."
    explanation: "`i` est entier, diminue strictement de 3 à chaque tour et la boucle s'arrête dès que `i <= 0`."
    difficulty: moyen
  - type: truefalse
    prompt: "La boucle `while i != n: i += 2` se termine pour tout entier `n >= 0` (avec `i = 0` au départ)."
    answer: false
    explanation: Pour `n` impair, `i` prend les valeurs paires 0, 2, 4, … et ne vaut jamais `n`. Il faut tester `i < n`.
    difficulty: moyen
  - type: numeric
    prompt: |-
      Combien de tours effectue cette boucle ?

      ```python
      b = 36
      a = 84
      while b != 0:
          a, b = b, a % b
      ```
    answer: 2
    explanation: "Le couple (a, b) passe de (84, 36) à (36, 12), puis à (12, 0) : deux tours, et `a` vaut 12 en sortie."
    difficulty: difficile
```

:::remember À retenir
- Un **invariant** est vrai avant la boucle, conservé par chaque tour, et donne le résultat à la sortie.
- Un **variant** est un entier borné qui décroît strictement : il prouve la **terminaison**.
- Écrire la **conclusion** de l'invariant révèle les erreurs de borne.
- Les `assert` d'invariant sont un excellent outil de mise au point.

Nous savons maintenant qu'un algorithme est correct. Reste à savoir **combien il coûte** : place à la complexité.
:::
