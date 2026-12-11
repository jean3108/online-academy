---
title: Dictionnaires et ensembles
summary: Associer des valeurs à des clés avec un dictionnaire, et manipuler des collections sans doublons avec les ensembles.
duration: 35
kind: lesson
---

Dans un annuaire, on cherche un numéro **à partir d'un nom**, pas à partir de sa position dans le carnet. Python propose exactement cela avec les **dictionnaires** : des collections de paires *clé → valeur*. Leurs voisins, les **ensembles**, répondent à une autre question très fréquente : « cette valeur est-elle présente ? » et « quels éléments sont communs à deux groupes ? ».

À la fin de cette leçon, vous saurez :

- créer un dictionnaire, lire, ajouter, modifier et supprimer des entrées ;
- parcourir les clés, les valeurs ou les paires ;
- compter des occurrences avec un dictionnaire ;
- utiliser un ensemble pour supprimer des doublons et comparer des groupes.

## Le dictionnaire : des paires clé → valeur

Un dictionnaire se note avec des accolades : `{clé: valeur, ...}`. On accède à une valeur **par sa clé**, avec des crochets.

```python run
etudiant = {"nom": "Ada", "age": 19, "ville": "Lyon"}
print(etudiant["nom"])
etudiant["age"] = 20              # modification
etudiant["email"] = "ada@exemple.fr"   # ajout d'une nouvelle clé
print(etudiant)
print(len(etudiant), "nom" in etudiant, "telephone" in etudiant)
del etudiant["ville"]             # suppression
print(etudiant)
```

:::definition Clé
Une **clé** identifie une valeur ; elle est unique dans le dictionnaire. Les clés sont généralement des chaînes ou des nombres (des valeurs **immuables**). Les valeurs, elles, peuvent être de n'importe quel type, y compris des listes ou d'autres dictionnaires.
:::

Lire une clé absente provoque une `KeyError`. La méthode `get` renvoie à la place une valeur par défaut.

```python run
prix = {"pomme": 2.5, "poire": 3.0}
print(prix.get("pomme"))
print(prix.get("kiwi"))             # None
print(prix.get("kiwi", 0))          # 0 : valeur par défaut choisie
print(prix["kiwi"])                 # KeyError
```

## Parcourir un dictionnaire

Trois « vues » permettent de parcourir un dictionnaire : `keys()`, `values()` et `items()`. Une boucle `for` directe sur le dictionnaire parcourt ses clés. Les entrées sont conservées dans leur **ordre d'insertion**.

```python run
notes = {"Ada": 17, "Alan": 14, "Grace": 19}

for nom in notes:
    print(nom)

for nom, note in notes.items():
    print(f"{nom} : {note}/20")

print(list(notes.values()))
print(sum(notes.values()) / len(notes))
print(max(notes, key=notes.get))     # clé associée à la plus grande valeur
```

:::example Un dictionnaire de dictionnaires
Pour représenter plusieurs étudiants : `classe = {"Ada": {"age": 19, "notes": [17, 15]}, "Alan": {"age": 21, "notes": [14]}}`. L'expression `classe["Ada"]["notes"][0]` vaut alors `17`. On lit de gauche à droite : le dictionnaire, la clé, la liste, l'indice.
:::

## Compter avec un dictionnaire

Un usage typique : compter combien de fois chaque élément apparaît. On crée un dictionnaire vide, puis on met à jour la valeur de chaque clé.

```python run
mots = ["chat", "chien", "chat", "oiseau", "chat", "chien"]
compte = {}
for mot in mots:
    compte[mot] = compte.get(mot, 0) + 1
print(compte)
```

À chaque mot, `compte.get(mot, 0)` renvoie le total actuel (ou 0 s'il est inconnu), auquel on ajoute 1. Cette ligne est un idiome à connaître par cœur.

```mermaid
%% caption: Comptage des mots avec un dictionnaire
flowchart LR
  A[Lire un mot] --> B{Déjà dans le dictionnaire ?}
  B -- non --> C[compte du mot = 0 + 1]
  B -- oui --> D[compte du mot = ancien + 1]
  C --> E[Mot suivant]
  D --> E
```

## Les ensembles : pas de doublons, pas d'ordre

Un **ensemble** (`set`) est une collection d'éléments **uniques**, sans ordre ni indice. On le crée avec des accolades contenant des valeurs seules, ou avec `set(...)`. Attention : `{}` seul crée un **dictionnaire** vide ; pour un ensemble vide, écrivez `set()`.

```python run
couleurs = {"rouge", "vert", "rouge", "bleu"}
print(len(couleurs))                     # 3 : le doublon a disparu
print("vert" in couleurs)
couleurs.add("jaune")
couleurs.discard("rouge")
print(sorted(couleurs))                  # sorted donne une liste triée

# Supprimer les doublons d'une liste
notes = [12, 15, 12, 9, 15, 15]
print(sorted(set(notes)))
print(type({}), type(set()))
```

Les ensembles proposent les opérations mathématiques de la théorie des ensembles.

```python run
python = {"Ada", "Alan", "Grace", "Linus"}
sql = {"Grace", "Edgar", "Ada"}

print(sorted(python & sql))      # intersection : dans les deux
print(sorted(python | sql))      # union : dans l'un ou l'autre
print(sorted(python - sql))      # différence : dans python mais pas dans sql
print(sorted(python ^ sql))      # différence symétrique : dans un seul des deux
```

:::tip Quelle collection choisir ?
Un ordre ou des doublons à conserver : **liste**. Un accès par nom : **dictionnaire**. Une appartenance rapide, des doublons à éliminer, des comparaisons de groupes : **ensemble**. Une valeur fixe : **tuple**.
:::

## Fusionner, retirer, compléter

Trois méthodes complètent la boîte à outils : `update` fusionne un autre dictionnaire (les clés communes sont remplacées), `pop(cle, defaut)` retire une entrée **et** renvoie sa valeur, et `setdefault(cle, valeur)` crée l'entrée seulement si la clé est absente. Cette dernière est pratique pour regrouper des éléments dans des listes.

```python run
d = {"a": 1}
d.update({"b": 2, "a": 10})
print(d)
print(d.pop("b"), d)
print(d.pop("zzz", None))            # pas d'erreur grâce à la valeur par défaut

groupes = {}
for mot in ["avion", "arbre", "bus"]:
    groupes.setdefault(mot[0], []).append(mot)
print(groupes)
```

## Choisir ses clés et éviter les pièges

Les clés d'un dictionnaire doivent être **immuables** : des chaînes, des nombres ou des tuples conviennent, une liste est refusée (`TypeError`). Pour représenter des coordonnées, une clé `(2, 3)` fonctionne donc parfaitement. Choisissez des clés stables et explicites : l'identifiant d'un étudiant plutôt que son nom, qui peut changer ou se répéter.

Souvenez-vous aussi que modifier un dictionnaire pendant qu'on le parcourt provoque une erreur : construisez un nouveau dictionnaire ou parcourez une copie des clés (`list(d)`). Enfin, rappelez-vous qu'un ensemble ne conserve pas l'ordre : si l'ordre compte, passez par `sorted(...)` ou gardez une liste.

## Pratiquons

```exercise
title: Compter les occurrences
language: python
instructions: |-
  Écrivez `frequences(elements)` qui renvoie un dictionnaire associant à chaque élément de la liste son nombre d'occurrences.

  Exemple : `frequences(["a", "b", "a"])` renvoie `{"a": 2, "b": 1}`.
starter: |-
  def frequences(elements):
      # À compléter
      pass
solution: |-
  def frequences(elements):
      compte = {}
      for e in elements:
          compte[e] = compte.get(e, 0) + 1
      return compte
tests: |-
  assert frequences(["a", "b", "a"]) == {"a": 2, "b": 1}
  assert frequences([]) == {}
  assert frequences([3, 3, 3]) == {3: 3}
  assert frequences(list("banane")) == {"b": 1, "a": 2, "n": 2, "e": 1}
hints:
  - Partez d'un dictionnaire vide.
  - "`compte.get(e, 0)` donne le total courant, ou 0 si `e` est nouveau."
  - "`compte[e] = compte.get(e, 0) + 1`"
```

```exercise
title: Élèves communs
language: python
instructions: |-
  Deux listes contiennent les inscrits à deux ateliers. Écrivez `communs(a, b)` qui renvoie la **liste triée** (ordre alphabétique) des noms présents dans les deux listes, sans doublon.
starter: |-
  def communs(a, b):
      # À compléter
      pass
solution: |-
  def communs(a, b):
      return sorted(set(a) & set(b))
tests: |-
  assert communs(["Ada", "Alan", "Grace"], ["Grace", "Ada", "Linus"]) == ["Ada", "Grace"]
  assert communs(["Ada"], ["Alan"]) == []
  assert communs(["Ada", "Ada"], ["Ada"]) == ["Ada"]
  assert communs([], ["Ada"]) == []
hints:
  - Convertissez chaque liste en ensemble avec `set(...)`.
  - L'opérateur `&` calcule l'intersection de deux ensembles.
  - "Un ensemble n'est pas ordonné : terminez avec `sorted(...)`."
```

```match
title: Choisir la bonne structure
instructions: Associez chaque besoin à la structure la plus adaptée.
pairs:
  - ["Retrouver le prix d'un produit à partir de son nom", "dictionnaire"]
  - ["Éliminer les doublons d'une liste d'adresses", "ensemble"]
  - ["Conserver l'ordre d'arrivée de messages", "liste"]
  - ["Représenter un point (x, y) qui ne change pas", "tuple"]
```

## Quiz de fin de leçon

````quiz
title: Quiz — Dictionnaires et ensembles
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      d = {"a": 1, "b": 2}
      d["c"] = 3
      d["a"] = 10
      print(len(d), d["a"])
      ```
    choices:
      - text: "`2 10`"
      - text: "`3 10`"
        correct: true
      - text: "`4 10`"
        feedback: Modifier une clé existante n'ajoute pas d'entrée.
      - text: "`3 1`"
    explanation: "`d[\"c\"] = 3` ajoute une entrée (3 au total) ; `d[\"a\"] = 10` remplace la valeur existante sans créer de nouvelle clé."
    difficulty: moyen
  - type: single
    prompt: |-
      Que renvoie `{"x": 5}.get("y")` ?
    choices:
      - text: Une `KeyError`
        feedback: C'est `d["y"]` qui lève une KeyError, pas `get`.
      - text: "`None`"
        correct: true
      - text: "`0`"
    explanation: "`get` renvoie `None` quand la clé est absente, sauf si l'on fournit une valeur par défaut en second argument."
    difficulty: moyen
  - type: numeric
    prompt: |-
      Que vaut `len({1, 2, 2, 3, 3, 3})` ?
    answer: 3
    tolerance: 0
    explanation: "Un ensemble ne garde qu'un exemplaire de chaque valeur : {1, 2, 3}."
    difficulty: facile
  - type: truefalse
    prompt: "`x = {}` crée un ensemble vide."
    answer: false
    explanation: "`{}` crée un **dictionnaire** vide. Un ensemble vide s'obtient avec `set()`."
    difficulty: moyen
  - type: short
    prompt: |-
      Que vaut `sorted({1, 2, 3} & {2, 3, 4})` ? Écrivez la liste obtenue.
    answers:
      - "[2, 3]"
      - "[2,3]"
    placeholder: Une liste
    explanation: "`&` calcule l'intersection : les éléments communs sont 2 et 3, que `sorted` met dans une liste."
    difficulty: moyen
````

:::remember À retenir
- Un dictionnaire associe des clés uniques à des valeurs ; `d[cle]` lit (ou lève `KeyError`), `d.get(cle, defaut)` est plus tolérant.
- `for cle, valeur in d.items()` parcourt les paires ; `compte[x] = compte.get(x, 0) + 1` compte les occurrences.
- Un ensemble est sans doublon ni ordre ; `&`, `|`, `-`, `^` comparent des groupes.
- `{}` est un dictionnaire vide ; `set()` est un ensemble vide.

Vous savez maintenant construire et parcourir toutes les collections. La leçon suivante vous apprend à les **transformer** en une seule ligne.
:::
