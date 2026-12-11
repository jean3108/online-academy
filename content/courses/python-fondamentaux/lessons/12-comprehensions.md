---
title: Parcours élégants et compréhensions
summary: Parcourir plusieurs collections à la fois, puis construire des listes, dictionnaires et ensembles en une seule expression.
duration: 30
kind: lesson
---

Calculer le carré de chaque nombre d'une liste demande quatre lignes avec une boucle : créer la liste vide, boucler, calculer, ajouter. Python permet de dire la même chose en une ligne lisible, comme une phrase : « les carrés de n, pour chaque n de la liste ». C'est une **compréhension**. Mais d'abord, quelques outils de parcours qui rendent vos boucles plus propres.

À la fin de cette leçon, vous saurez :

- parcourir deux listes en parallèle (`zip`), trier selon un critère (`key`) ;
- écrire une compréhension de liste avec ou sans filtre ;
- écrire des compréhensions de dictionnaire et d'ensemble ;
- tester une collection avec `any` et `all`, et savoir quand préférer une boucle classique.

## Quelques outils de parcours

Vous connaissez `for` et `enumerate`. `zip` associe les éléments de plusieurs séquences, position par position ; `reversed` parcourt à l'envers ; `sorted` accepte un argument `key` qui indique **sur quoi** trier.

```python run
prenoms = ["Ada", "Alan", "Grace"]
notes = [17, 14, 19]

for prenom, note in zip(prenoms, notes):
    print(prenom, note)

for p in reversed(prenoms):
    print(p, end=" ")
print()

mots = ["pomme", "kiwi", "banane", "fig"]
print(sorted(mots))                       # ordre alphabétique
print(sorted(mots, key=len))              # par longueur
print(sorted(mots, key=len, reverse=True))
```

## La compréhension de liste

Reprenons les carrés. Voici d'abord la boucle classique, puis la compréhension équivalente.

```python run
nombres = [1, 2, 3, 4, 5]

# Version boucle
carres = []
for n in nombres:
    carres.append(n ** 2)
print(carres)

# Version compréhension
carres = [n ** 2 for n in nombres]
print(carres)
```

:::definition Compréhension de liste
`[expression for élément in collection]` construit une **nouvelle liste** en calculant `expression` pour chaque `élément`. On peut ajouter un filtre : `[expression for élément in collection if condition]` ne retient que les éléments qui satisfont la condition.
:::

```python run
nombres = list(range(1, 11))
pairs = [n for n in nombres if n % 2 == 0]
carres_impairs = [n * n for n in nombres if n % 2 == 1]
print(pairs)
print(carres_impairs)

mots = ["Python", "est", "un", "langage", "simple"]
longs = [m.upper() for m in mots if len(m) > 3]
print(longs)
print([len(m) for m in mots])
```

On lit une compréhension de gauche à droite comme une phrase : « *m en majuscules*, pour chaque *m* dans *mots*, si *m* a plus de 3 lettres ».

```mermaid
%% caption: Anatomie d'une compréhension de liste
flowchart LR
  A["[ n ** 2"] --> B["for n in nombres"] --> C["if n % 2 == 0 ]"]
```

:::tip Compréhension ou boucle ?
Une compréhension sert à **construire** une collection à partir d'une autre. Si vous avez besoin d'effets (afficher, écrire dans un fichier), de plusieurs étapes ou de `break`, une boucle `for` classique reste le meilleur choix. Si la compréhension ne tient plus lisiblement sur une ligne, écrivez une boucle.
:::

## Dictionnaires et ensembles en compréhension

Le même principe s'applique aux dictionnaires (`{clé: valeur for ...}`) et aux ensembles (`{expression for ...}`).

```python run
mots = ["chat", "chien", "oiseau"]
longueurs = {m: len(m) for m in mots}
print(longueurs)

inverse = {v: k for k, v in longueurs.items()}
print(inverse)

initiales = {m[0] for m in ["avion", "arbre", "bus", "voiture", "vélo"]}
print(sorted(initiales))

table = {n: n * 7 for n in range(1, 4)}
print(table)
```

:::warning Attention aux parenthèses
`[ ... for ...]` produit une liste, `{ ... for ...}` un ensemble, `{k: v for ...}` un dictionnaire. Avec des parenthèses, `( ... for ...)` ne produit **pas** un tuple mais un générateur. Utilisé directement dans `sum(...)`, `max(...)`, `any(...)`, c'est pratique et économe en mémoire.
:::

## Tester une collection : sum, any, all

`any` renvoie `True` si **au moins un** élément est vrai ; `all`, si **tous** le sont. Associées à une expression génératrice, elles remplacent bien des boucles.

```python run
notes = [12, 15, 9, 18]
print(sum(n for n in notes if n >= 10))     # somme des notes d'au moins 10
print(any(n < 10 for n in notes))           # y a-t-il une note en dessous de 10 ?
print(all(n >= 10 for n in notes))          # toutes les notes sont-elles au moins 10 ?
print(any([]), all([]))                     # cas de la collection vide
```

## Un exemple complet : du parcours à la compréhension

Voici un cas réaliste. On dispose de deux listes (noms et notes) et l'on veut un dictionnaire qui donne le résultat de chaque personne. `zip` associe les deux listes, `dict` fabrique le dictionnaire, et une compréhension le transforme.

```python run
noms = ["Ada", "Alan", "Grace"]
notes = [17, 9, 14]

par_nom = dict(zip(noms, notes))
print(par_nom)

resultats = {n: ("reçu" if v >= 10 else "ajourné") for n, v in par_nom.items()}
print(resultats)
print([n for n, v in par_nom.items() if v >= 14])
print(list(zip("ab", [1, 2, 3])))       # zip s'arrête à la plus courte
```

Remarquez que `zip` s'arrête dès que la plus courte des séquences est épuisée : aucune erreur, mais des éléments peuvent être ignorés sans prévenir. Vérifiez donc que vos listes ont bien la même longueur quand c'est important.

## Lire une compréhension complexe

Face à une compréhension qui vous semble obscure, décomposez-la. `[(x, y) for x in range(3) for y in range(2)]` contient deux boucles `for` : la première est la boucle **externe**, la seconde la boucle **interne**, exactement dans le même ordre que si vous les écriviez sur plusieurs lignes. Le résultat est la liste de tous les couples possibles.

Une règle simple pour rester lisible : une compréhension ne devrait pas contenir plus d'une boucle et d'une condition. Au-delà, nommez des étapes intermédiaires ou revenez à une boucle classique. Un code que l'on ne comprend pas au premier regard n'est pas « intelligent », il est simplement fragile.

## Pratiquons

```exercise
title: Les carrés des nombres pairs
language: python
instructions: |-
  Écrivez `carres_pairs(nombres)` qui renvoie, **avec une compréhension de liste**, la liste des carrés des nombres pairs de `nombres`, dans l'ordre.

  Exemple : `carres_pairs([1, 2, 3, 4])` renvoie `[4, 16]`.
starter: |-
  def carres_pairs(nombres):
      # À compléter
      pass
solution: |-
  def carres_pairs(nombres):
      return [n * n for n in nombres if n % 2 == 0]
tests: |-
  assert carres_pairs([1, 2, 3, 4]) == [4, 16]
  assert carres_pairs([]) == []
  assert carres_pairs([1, 3, 5]) == []
  assert carres_pairs([-2, 0, 6]) == [4, 0, 36]
hints:
  - "Forme générale : `[expression for n in nombres if condition]`."
  - "La condition « pair » s'écrit `n % 2 == 0`."
  - "`[n * n for n in nombres if n % 2 == 0]`"
```

```exercise
title: Dictionnaire des longueurs
language: python
instructions: |-
  Écrivez `longueurs_mots(texte)` qui renvoie un dictionnaire associant chaque mot du texte (séparés par des espaces, déjà en minuscules) à sa longueur, avec une compréhension de dictionnaire.

  Exemple : `longueurs_mots("le chat dort")` renvoie `{"le": 2, "chat": 4, "dort": 4}`.
starter: |-
  def longueurs_mots(texte):
      # À compléter
      pass
solution: |-
  def longueurs_mots(texte):
      return {mot: len(mot) for mot in texte.split()}
tests: |-
  assert longueurs_mots("le chat dort") == {"le": 2, "chat": 4, "dort": 4}
  assert longueurs_mots("") == {}
  assert longueurs_mots("a a a") == {"a": 1}
hints:
  - "`texte.split()` donne la liste des mots."
  - "Forme générale : `{cle: valeur for element in collection}`."
```

```parsons
title: Noms en majuscules de plus de 3 lettres
instructions: Remettez les lignes dans l'ordre pour afficher la liste filtrée.
language: python
lines:
  - noms = ["Ada", "Alan", "Grace", "Tim"]
  - resultat = [n.upper() for n in noms if len(n) > 3]
  - print(resultat)
distractors:
  - resultat = [n.upper() for n in noms if len(n) > 3
```

## Quiz de fin de leçon

````quiz
title: Quiz — Compréhensions
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Que contient `x` ?

      ```python
      x = [n + 1 for n in range(3)]
      ```
    choices:
      - text: "`[1, 2, 3]`"
        correct: true
      - text: "`[1, 2, 3, 4]`"
        feedback: "`range(3)` produit 0, 1, 2 : trois éléments seulement."
      - text: "`[0, 1, 2]`"
    explanation: "`range(3)` donne 0, 1, 2 et l'expression ajoute 1 à chacun : `[1, 2, 3]`."
    difficulty: facile
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      print([c for c in "banane" if c != "a"])
      ```
    answers:
      - "['b', 'n', 'n', 'e']"
      - '["b", "n", "n", "e"]'
    placeholder: Une liste
    explanation: "La compréhension garde les caractères différents de « a », dans l'ordre : b, n, n, e."
    difficulty: moyen
  - type: truefalse
    prompt: "`(n * 2 for n in range(5))` crée un tuple de 5 éléments."
    answer: false
    explanation: "Il n'existe pas de « compréhension de tuple » : cette écriture crée un générateur, qui produit les valeurs à la demande."
    difficulty: difficile
  - type: single
    prompt: |-
      Qu'affiche `print(all(n > 0 for n in [3, 0, 5]))` ?
    choices:
      - text: "`True`"
      - text: "`False`"
        correct: true
        feedback: Un seul élément faux (0) suffit pour que `all` renvoie False.
    explanation: "`all` exige que **tous** les éléments soient vrais. Ici `0 > 0` est faux, donc le résultat est `False`."
    difficulty: moyen
  - type: single
    prompt: Dans quel cas vaut-il mieux préférer une boucle `for` classique à une compréhension ?
    choices:
      - text: Quand on veut construire une liste de carrés
      - text: Quand le corps de la boucle affiche des lignes et écrit dans un fichier
        correct: true
      - text: Quand on veut filtrer les valeurs paires
    explanation: Une compréhension sert à construire une collection ; pour produire des effets (affichage, écriture), la boucle est plus claire.
    difficulty: moyen
````

:::remember À retenir
- `zip` parcourt plusieurs séquences ensemble, `sorted(..., key=...)` trie selon un critère.
- `[expr for x in coll if cond]` construit une liste ; `{k: v for ...}` un dictionnaire ; `{expr for ...}` un ensemble.
- `any` / `all` testent « au moins un » / « tous » ; `sum(... for ...)` évite de construire une liste intermédiaire.
- La lisibilité prime : si la compréhension devient longue, revenez à une boucle.

Vous avez les outils pour organiser vos données. Un dernier quiz de module pour les consolider.
:::
