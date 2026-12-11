---
title: Prendre des décisions avec if, elif et else
summary: Comparer des valeurs, combiner des conditions et faire suivre à un programme des chemins différents.
duration: 30
kind: lesson
---

Un distributeur de billets refuse votre retrait si votre solde est insuffisant. Un site de cinéma applique un tarif réduit aux moins de 12 ans. Dans les deux cas, le programme **choisit** quoi faire selon une situation. Cette capacité de décision, c'est la **structure conditionnelle**, et c'est elle qui rend un programme vraiment utile.

À la fin de cette leçon, vous saurez :

- écrire une comparaison et combiner plusieurs conditions avec `and`, `or` et `not` ;
- écrire une structure `if` / `elif` / `else` correctement indentée ;
- éviter les pièges classiques (`=` contre `==`, ordre des tests).

## Les comparaisons produisent des booléens

Une **comparaison** est une expression dont le résultat est un booléen, c'est-à-dire `True` (vrai) ou `False` (faux).

| Opérateur | Signification | Exemple | Résultat |
| --- | --- | --- | --- |
| `==` | égal à | `3 == 3` | `True` |
| `!=` | différent de | `3 != 3` | `False` |
| `<` `<=` | inférieur (ou égal) | `2 < 5` | `True` |
| `>` `>=` | supérieur (ou égal) | `2 >= 5` | `False` |

```python run
age = 17
print(age >= 18)
print(age == 17)
print("chat" == "Chat")
print("a" < "b")
```

:::warning = contre ==
`age = 18` **affecte** la valeur 18 à `age`. `age == 18` **compare** et renvoie un booléen. Confondre les deux est l'erreur numéro un des débutants. Python vous protège un peu : `if age = 18:` provoque une `SyntaxError`.
:::

Les booléens se combinent avec trois opérateurs logiques.

| Opérateur | Vrai quand… | Exemple |
| --- | --- | --- |
| `and` | les deux conditions sont vraies | `age >= 18 and permis` |
| `or` | au moins une condition est vraie | `jour == "samedi" or jour == "dimanche"` |
| `not` | la condition est fausse | `not est_ferme` |

```python run
age = 25
a_le_permis = True
print(age >= 18 and a_le_permis)
print(age < 18 or age > 65)
print(not a_le_permis)
print(18 <= age < 30)       # Python autorise les comparaisons enchaînées
```

## La structure if / elif / else

On écrit `if`, une condition, deux-points, puis le bloc à exécuter **indenté** de 4 espaces. Si la condition est fausse, le bloc est ignoré.

:::definition Indentation
En Python, l'**indentation** (le retrait en début de ligne) n'est pas décorative : c'est elle qui délimite les blocs. Toutes les lignes d'un même bloc ont le même retrait (4 espaces par convention).
:::

```python run
temperature = 12

if temperature < 10:
    print("Il fait froid")
elif temperature < 20:
    print("Il fait frais")
else:
    print("Il fait bon")

print("Fin du programme")   # hors du bloc : toujours exécuté
```

`elif` (« sinon si ») ajoute des cas ; `else` (« sinon ») rassemble tout le reste et ne porte pas de condition. Python évalue les tests **dans l'ordre** et s'arrête au premier qui est vrai. Voici le cheminement.

```mermaid
%% caption: Le déroulement d'une structure if / elif / else
flowchart TD
  A[temperature = 12] --> B{temperature < 10 ?}
  B -- oui --> C[Il fait froid]
  B -- non --> D{temperature < 20 ?}
  D -- oui --> E[Il fait frais]
  D -- non --> F[Il fait bon]
  C --> G[Fin du programme]
  E --> G
  F --> G
```

## L'ordre des tests compte

Que se passe-t-il si l'on inverse les deux premiers tests ?

```python run
note = 17

if note >= 10:
    mention = "passable"
elif note >= 14:
    mention = "bien"
else:
    mention = "insuffisant"

print(mention)
```

La note 17 est `>= 10`, donc le premier bloc s'exécute et le test `>= 14` n'est jamais examiné : le résultat est « passable », ce qui est faux. Il faut toujours tester **le cas le plus restrictif d'abord**.

:::tip Une méthode fiable
Avant d'écrire une chaîne `if/elif/else`, listez les cas sur papier avec leurs seuils, du plus restrictif au plus large, puis testez avec une valeur de chaque cas, plus les valeurs « frontière » (ici 10 et 14).
:::

Une condition peut aussi s'appuyer directement sur une valeur : un entier `0`, un texte vide `""` ou une liste vide sont considérés comme faux, tout le reste comme vrai.

```python run
nom = ""
if nom:
    print("Bonjour", nom)
else:
    print("Le nom est vide")

parite = "pair" if 8 % 2 == 0 else "impair"   # expression conditionnelle
print(parite)
```

## Évaluation paresseuse de and et or

Python évalue `and` et `or` de gauche à droite et **s'arrête dès que le résultat est connu**. Si la première partie d'un `and` est fausse, la seconde n'est jamais examinée. On en profite pour se protéger d'une erreur.

```python run
a, b = 8, 0
if b != 0 and a / b > 1:      # a / b n'est pas évalué quand b vaut 0
    print("rapport supérieur à 1")
else:
    print("division évitée")
```

Inverser les deux parties (`a / b > 1 and b != 0`) provoquerait une `ZeroDivisionError`. L'ordre des conditions n'est donc pas qu'une question de style.

## Simplifier ses conditions

Une condition qui renvoie déjà un booléen n'a pas besoin d'être comparée à `True`. Écrivez `if est_majeur:` plutôt que `if est_majeur == True:`, et `if not liste:` pour tester une liste vide. De même, évitez les `if` qui ne font que renvoyer `True` ou `False` : `return age >= 18` remplace avantageusement `if age >= 18: return True else: return False`.

Quand plusieurs conditions imbriquées s'accumulent (`if a:` puis, à l'intérieur, `if b:` puis `if c:`), cherchez à les combiner avec `and`, ou à sortir plus tôt d'une fonction avec `return`. Un code plat se relit bien mieux qu'une pyramide d'indentations.

## Pratiquons

```exercise
title: Tarif selon l'âge
language: python
instructions: |-
  Un musée applique ces tarifs : **gratuit** pour les moins de 6 ans, **réduit** de 6 à 17 ans inclus, **normal** de 18 à 64 ans, **senior** à partir de 65 ans.

  La variable `age` vaut 65, une valeur frontière qui piège les seuils mal écrits. Écrivez une structure conditionnelle qui range dans `tarif` le texte `"gratuit"`, `"reduit"`, `"normal"` ou `"senior"`. Changez `age` vous-même pour vérifier les autres cas.
starter: |-
  age = 65
  tarif = ""

  # À compléter : if / elif / else
solution: |-
  age = 65
  tarif = ""

  if age < 6:
      tarif = "gratuit"
  elif age < 18:
      tarif = "reduit"
  elif age < 65:
      tarif = "normal"
  else:
      tarif = "senior"
tests: |-
  assert age == 65
  assert tarif == "senior"
hints:
  - "Testez les seuils dans l'ordre croissant : `age < 6`, puis `age < 18`, puis `age < 65`."
  - Le dernier cas (65 ans et plus) correspond au `else`.
  - "N'oubliez ni les deux-points ni l'indentation de 4 espaces."
```

```parsons
title: Mention au baccalauréat
instructions: Remettez les lignes dans l'ordre pour classer une moyenne. Un piège s'est glissé dans les lignes proposées.
language: python
lines:
  - "if moyenne >= 16:"
  - "    mention = \"très bien\""
  - "elif moyenne >= 12:"
  - "    mention = \"bien\""
  - "else:"
  - "    mention = \"aucune\""
distractors:
  - "elif moyenne = 12:"
```

```fill
title: Compléter les conditions
instructions: Complétez pour n'afficher « Entrée autorisée » que si la personne a au moins 18 ans ET possède un billet.
code: true
language: python
text: |-
  age = 20
  a_un_billet = True
  {{if}} age >= 18 {{and}} a_un_billet{{:}}
      print("Entrée autorisée")
```

## Quiz de fin de leçon

````quiz
title: Quiz — Conditions
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      x = 15
      if x > 10:
          print("A")
      if x > 12:
          print("B")
      else:
          print("C")
      ```
    choices:
      - text: "`A` seulement"
      - text: "`A` puis `B`"
        correct: true
      - text: "`A` puis `C`"
      - text: "`B` seulement"
    explanation: "Les deux `if` sont indépendants : `x > 10` est vrai (affiche A), puis `x > 12` est vrai aussi (affiche B). Avec un `elif` à la place du second `if`, seul `A` s'afficherait."
    difficulty: moyen
  - type: truefalse
    prompt: "`if x = 5:` est une comparaison valide pour tester si `x` vaut 5."
    answer: false
    explanation: "`=` est l'affectation et provoque ici une `SyntaxError`. La comparaison s'écrit `==`."
    difficulty: facile
  - type: short
    prompt: |-
      Que vaut l'expression `not (3 > 2 and 1 > 5)` ? Répondez par `True` ou `False`.
    answers:
      - "True"
    caseSensitive: false
    placeholder: True ou False
    explanation: "`3 > 2` est vrai, `1 > 5` est faux : `True and False` donne `False`, et `not False` donne `True`."
    difficulty: moyen
  - type: multiple
    prompt: Quelles conditions sont vraies pour `n = 12` ?
    choices:
      - text: "`n % 2 == 0`"
        correct: true
      - text: "`n > 12`"
        feedback: 12 n'est pas strictement supérieur à 12.
      - text: "`10 <= n < 20`"
        correct: true
      - text: "`n != 12 or n < 5`"
    explanation: "12 est pair, et compris entre 10 et 20. Il n'est pas `> 12`, et `n != 12 or n < 5` est faux car les deux parties sont fausses."
    difficulty: moyen
````

:::remember À retenir
- Une comparaison (`==`, `!=`, `<`, `<=`, `>`, `>=`) produit un booléen ; `and`, `or`, `not` les combinent.
- `if` / `elif` / `else` : un bloc indenté par cas, les tests étant évalués dans l'ordre jusqu'au premier vrai.
- Testez toujours le cas le plus restrictif en premier et vérifiez les valeurs frontières.
- `=` affecte, `==` compare.

Pour répéter une action sans la recopier dix fois, il vous faut maintenant les **boucles**. Mais d'abord, faisons le point sur ce premier module.
:::
