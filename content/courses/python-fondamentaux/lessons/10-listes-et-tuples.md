---
title: Listes et tuples
summary: Regrouper plusieurs valeurs dans une liste modifiable ou un tuple immuable, et les parcourir.
duration: 35
kind: lesson
---

Comment stocker les notes de trente étudiants ? Créer trente variables `note1`, `note2`, `note3`... est impensable. Il nous faut une **collection** : une variable qui contient plusieurs valeurs. La liste est la collection la plus utilisée de Python, et ses cousins immuables, les tuples, servent à regrouper des valeurs qui ne bougent pas.

À la fin de cette leçon, vous saurez :

- créer une liste, lire et modifier ses éléments ;
- ajouter, retirer, trier et parcourir des éléments ;
- éviter le piège classique de la copie par référence ;
- choisir entre liste et tuple, et utiliser le déballage.

## Créer et lire une liste

Une **liste** est une suite ordonnée de valeurs, écrite entre crochets. Les indices, les tranches et `len` fonctionnent comme pour les chaînes.

```python run
notes = [12, 15.5, 9, 18, 7]
print(notes)
print(len(notes))
print(notes[0], notes[-1])
print(notes[1:3])
print(15.5 in notes, 10 in notes)
print(sum(notes), min(notes), max(notes))
```

Une liste peut contenir des valeurs de types différents (y compris d'autres listes), mais on y range en général des éléments de même nature. Contrairement aux chaînes, une liste est **modifiable** (mutable).

```python run
fruits = ["pomme", "poire", "cerise"]
fruits[1] = "kiwi"          # remplacement par indice
print(fruits)
print(fruits[3])            # IndexError : il n'y a que les indices 0, 1, 2
```

## Modifier une liste

| Méthode | Effet |
| --- | --- |
| `l.append(x)` | ajoute `x` à la fin |
| `l.insert(i, x)` | insère `x` à la position `i` |
| `l.remove(x)` | retire la première occurrence de `x` |
| `l.pop()` / `l.pop(i)` | retire et renvoie le dernier élément / celui d'indice `i` |
| `l.sort()` | trie la liste **en place** |
| `l.reverse()` | inverse la liste en place |

```python run
courses = ["pain", "lait"]
courses.append("oeufs")
courses.insert(0, "café")
print(courses)
courses.remove("lait")
dernier = courses.pop()
print(courses, dernier)

nombres = [5, 2, 9, 1]
nombres.sort()
print(nombres)
print(sorted([5, 2, 9, 1], reverse=True))   # sorted renvoie une nouvelle liste
```

:::warning Les méthodes de liste renvoient None
`l.sort()` et `l.append(x)` modifient la liste **en place** et renvoient `None`. L'erreur classique est d'écrire `nombres = nombres.sort()` : la variable contient alors `None`. Si vous voulez conserver l'original, utilisez la fonction `sorted(l)`, qui renvoie une nouvelle liste.
:::

## Parcourir une liste

On parcourt directement les éléments avec `for`. Si l'on a aussi besoin de l'indice, `enumerate` fournit les deux.

```python run
notes = [12, 15, 9]
for note in notes:
    print("Note :", note)

for i, note in enumerate(notes, start=1):
    print(f"Devoir {i} : {note}/20")

moyenne = sum(notes) / len(notes)
print(f"Moyenne : {moyenne:.2f}")
```

:::tip Parcourez les éléments, pas les indices
`for note in notes:` est plus lisible et moins risqué que `for i in range(len(notes)): ... notes[i]`. Gardez les indices pour le cas où vous en avez réellement besoin (et utilisez alors `enumerate`).
:::

## Attention aux alias : deux noms, une seule liste

Une variable ne contient pas la liste elle-même mais une **référence** vers elle. Écrire `b = a` ne copie donc rien : les deux noms désignent la **même** liste.

```python run
a = [1, 2, 3]
b = a                # alias : même liste
b.append(4)
print(a)             # [1, 2, 3, 4] : a a changé aussi !

c = a.copy()         # vraie copie (équivalent : a[:] ou list(a))
c.append(5)
print(a, c)
```

```mermaid
%% caption: b = a crée un alias, a.copy() crée une nouvelle liste
flowchart LR
  a((a)) --> L1["[1, 2, 3, 4]"]
  b((b)) --> L1
  c((c)) --> L2["[1, 2, 3, 4, 5]"]
```

## Les tuples : des listes immuables

Un **tuple** s'écrit entre parenthèses. Il se lit comme une liste, mais ne peut plus être modifié après sa création.

```python run
point = (3, 4)
print(point[0], point[1], len(point))
x, y = point               # déballage (unpacking)
print(f"x = {x}, y = {y}")
a, b = 1, 2
a, b = b, a                # échange de deux variables
print(a, b)
un_seul = (5,)             # la virgule fait le tuple à un élément
print(type(un_seul), type((5)))
point[0] = 9               # TypeError : un tuple est immuable
```

:::definition Liste ou tuple ?
Utilisez une **liste** pour une collection qui évolue (panier, notes). Utilisez un **tuple** pour un groupe fixe de valeurs de nature différente (coordonnées, couple nom/âge, résultat multiple d'une fonction). L'immuabilité protège contre les modifications accidentelles.
:::

## Chercher et assembler des listes

Trois outils complètent les méthodes précédentes : `l.index(x)` donne la position de la première occurrence (et lève une `ValueError` si `x` est absent), `l.count(x)` compte les occurrences, et `l.extend(autre)` ajoute **tous** les éléments d'une autre liste, là où `append` ajoute un objet unique. On peut aussi concaténer deux listes avec `+`, qui crée une nouvelle liste.

```python run
l = [1, 2]
l.extend([3, 4])
l.append([5])             # append ajoute UN élément : ici une liste entière
print(l)
print([1, 2, 3, 2].index(2), [1, 2, 3, 2].count(2))
print([1, 2] + [3])
```

## Listes de listes et erreurs courantes

Une liste peut contenir d'autres listes : c'est ainsi qu'on représente un tableau à deux dimensions. `grille = [[1, 2, 3], [4, 5, 6]]` possède deux lignes ; `grille[1][2]` vaut `6` (ligne d'indice 1, colonne d'indice 2). On la parcourt avec deux boucles imbriquées : une pour les lignes, une pour les valeurs de chaque ligne.

Trois erreurs reviennent sans cesse. Modifier une liste pendant qu'on la parcourt (retirer des éléments avec `remove` dans une boucle `for` saute des éléments) ; confondre `append` (ajoute **un** élément) et `extend` (ajoute **tous** les éléments d'une autre liste) ; et oublier qu'un indice hors limites déclenche une `IndexError`. Pour l'éviter, vérifiez `len(liste)` ou parcourez directement les éléments.

## Pratiquons

```exercise
title: Moyenne d'une liste
language: python
instructions: |-
  Écrivez `moyenne(notes)` qui renvoie la moyenne des nombres d'une liste. Si la liste est vide, la fonction renvoie `0`.

  Exemple : `moyenne([10, 15, 20])` renvoie `15.0`.
starter: |-
  def moyenne(notes):
      # À compléter
      pass
solution: |-
  def moyenne(notes):
      if len(notes) == 0:
          return 0
      return sum(notes) / len(notes)
tests: |-
  assert moyenne([10, 15, 20]) == 15
  assert moyenne([7]) == 7
  assert moyenne([]) == 0
  assert round(moyenne([12, 15.5, 9]), 2) == 12.17
hints:
  - La fonction `sum` additionne tous les éléments d'une liste.
  - Traitez d'abord le cas particulier de la liste vide, pour éviter une division par zéro.
  - "`return sum(notes) / len(notes)`"
```

```exercise
title: Garder les valeurs positives
language: python
instructions: |-
  Écrivez `positifs(nombres)` qui renvoie une **nouvelle liste** contenant uniquement les valeurs strictement positives, dans le même ordre. La liste d'origine ne doit pas être modifiée.
starter: |-
  def positifs(nombres):
      # À compléter
      pass
solution: |-
  def positifs(nombres):
      resultat = []
      for n in nombres:
          if n > 0:
              resultat.append(n)
      return resultat
tests: |-
  original = [3, -1, 0, 8, -5]
  assert positifs(original) == [3, 8]
  assert original == [3, -1, 0, 8, -5]
  assert positifs([]) == []
  assert positifs([-2, -3]) == []
hints:
  - Commencez par une liste vide `resultat = []`.
  - Parcourez les nombres et ajoutez-les avec `append` seulement s'ils sont strictement positifs.
  - Ne supprimez rien de la liste d'origine pendant le parcours.
```

```fill
title: Opérations sur liste
instructions: Complétez les appels pour obtenir la liste finale `[1, 2, 3, 4]`.
code: true
language: python
text: |-
  l = [2, 3]
  l.{{append}}(4)
  l.{{insert}}(0, 1)
  print(l)
```

```flashcards
title: Listes et tuples
cards:
  - front: Liste
    back: Collection ordonnée et modifiable, notée `[...]`.
  - front: Tuple
    back: Collection ordonnée et immuable, notée `(...)`.
  - front: Indice
    back: Position d'un élément, à partir de 0 ; `-1` désigne le dernier.
  - front: Alias
    back: Deux noms qui désignent la même liste (`b = a`) ; une modification est visible par les deux.
  - front: sorted(l)
    back: Renvoie une nouvelle liste triée, sans modifier `l`.
  - front: Déballage
    back: Affecter les éléments d'un tuple à plusieurs variables, `x, y = point`.
```

## Quiz de fin de leçon

````quiz
title: Quiz — Listes et tuples
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      a = [1, 2, 3]
      b = a
      b.append(4)
      print(len(a))
      ```
    choices:
      - text: "`3`"
        feedback: "`b = a` ne copie pas la liste, elle crée un alias."
      - text: "`4`"
        correct: true
      - text: Une erreur
    explanation: "`a` et `b` désignent la même liste. Pour une copie indépendante, il aurait fallu `b = a.copy()`."
    difficulty: moyen
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      l = [4, 8, 15, 16]
      print(l[-2])
      ```
    answers:
      - "15"
    placeholder: Un nombre
    explanation: "L'indice -1 désigne le dernier élément (16), -2 l'avant-dernier : 15."
    difficulty: facile
  - type: single
    prompt: |-
      Que contient `x` après `x = [3, 1, 2].sort()` ?
    choices:
      - text: "`[1, 2, 3]`"
        feedback: "`sort()` trie en place et renvoie `None`."
      - text: "`None`"
        correct: true
      - text: "`[3, 1, 2]`"
    explanation: "Les méthodes qui modifient une liste en place (`sort`, `append`, `reverse`...) renvoient `None`. Utilisez `sorted(...)` pour obtenir une nouvelle liste."
    difficulty: moyen
  - type: truefalse
    prompt: "Après `t = (1, 2, 3)`, l'instruction `t[0] = 10` modifie le premier élément du tuple."
    answer: false
    explanation: Un tuple est immuable ; cette instruction lève une `TypeError`.
    difficulty: facile
  - type: multiple
    prompt: Quelles situations conviennent mieux à un tuple qu'à une liste ?
    choices:
      - text: Les coordonnées `(latitude, longitude)` d'un lieu
        correct: true
      - text: Le panier d'un client auquel on ajoute des produits
        feedback: Le panier évolue, une liste convient mieux.
      - text: Un couple `(nom, âge)` renvoyé par une fonction
        correct: true
      - text: Les notes d'un étudiant qui s'allongent à chaque devoir
    explanation: Un tuple regroupe un nombre fixe de valeurs qui ne changent pas ; une liste est adaptée aux collections qui évoluent.
    difficulty: moyen
````

:::remember À retenir
- Une liste `[...]` est ordonnée et modifiable ; un tuple `(...)` est ordonné et immuable.
- `append`, `insert`, `remove`, `pop`, `sort` modifient la liste en place et renvoient `None` ; `sorted` renvoie une nouvelle liste.
- `b = a` crée un alias ; utilisez `a.copy()` pour dupliquer.
- Parcourez directement les éléments avec `for`, ou `enumerate` si l'indice est utile.

Et si l'on veut retrouver une valeur par son **nom** plutôt que par sa position ? C'est le rôle des dictionnaires.
:::
