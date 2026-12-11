---
title: Gérer les erreurs avec les exceptions
summary: Anticiper les erreurs prévisibles avec try/except, signaler les siennes avec raise et nettoyer avec finally.
duration: 30
kind: lesson
---

Vous demandez un nombre à l'utilisateur, il tape « douze ». Vous ouvrez un fichier, il a été déplacé. Vous divisez par une valeur saisie, c'est zéro. Dans chaque cas, le programme s'arrête brutalement avec un message rouge. Un programme professionnel, lui, **prévoit** ces situations et réagit calmement. C'est le rôle des exceptions.

À la fin de cette leçon, vous saurez :

- reconnaître les exceptions les plus courantes ;
- intercepter une erreur avec `try` / `except`, en visant un type d'exception précis ;
- utiliser `else` et `finally` ;
- signaler vous-même une erreur avec `raise`.

## Qu'est-ce qu'une exception ?

Quand Python rencontre une opération impossible, il **lève une exception** : l'exécution normale s'interrompt et le programme s'arrête, sauf si quelqu'un l'**attrape**. Chaque exception a un type qui décrit le problème.

| Exception | Cause typique |
| --- | --- |
| `ValueError` | valeur de bon type mais invalide : `int("douze")` |
| `TypeError` | opération sur un mauvais type : `"a" + 1` |
| `ZeroDivisionError` | division par zéro : `5 / 0` |
| `IndexError` | indice hors limites : `[1, 2][5]` |
| `KeyError` | clé absente d'un dictionnaire : `{}["x"]` |
| `FileNotFoundError` | fichier introuvable |

```python run
print("Début")
nombre = int("douze")      # ValueError : le programme s'arrête ici
print("Cette ligne n'est jamais exécutée")
```

## try / except : attraper une erreur

On place le code risqué dans un bloc `try`. Si une exception du type indiqué survient, l'exécution saute dans le bloc `except` correspondant, et le programme **continue** ensuite normalement.

```python run
def lire_entier(texte):
    try:
        return int(texte)
    except ValueError:
        return None

print(lire_entier("42"))
print(lire_entier("douze"))
print(lire_entier(""))
print("Le programme continue")
```

Pour un utilisateur qui peut se tromper, on associe `try/except` à une boucle `while` qui insiste jusqu'à obtenir une saisie valide.

```python
# À exécuter dans un terminal
while True:
    texte = input("Votre âge ? ")
    try:
        age = int(texte)
        break
    except ValueError:
        print("Veuillez saisir un nombre entier.")
print(f"Vous avez {age} ans.")
```

:::warning Ne jamais écrire except tout court
`except:` sans préciser le type (ou un `except Exception:` posé trop largement) avale **toutes** les erreurs, y compris vos propres fautes de frappe, et rend les bugs invisibles. Attrapez uniquement les exceptions que vous savez traiter, avec le moins de code possible dans le `try`.
:::

On peut gérer plusieurs types d'erreurs, avec un `except` par type, ou en les groupant dans un tuple : `except (ValueError, TypeError):`. Le mot-clé `as` donne accès à l'objet exception, utile pour afficher le message.

```python run
def diviser(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        print("Division par zéro impossible")
    except TypeError as erreur:
        print("Types incompatibles :", erreur)

print(diviser(10, 4))
print(diviser(10, 0))
print(diviser(10, "2"))
```

```python run
def convertir(valeur):
    try:
        return int(valeur)
    except (ValueError, TypeError):      # plusieurs types dans un tuple
        return None

print(convertir("3"), convertir("abc"), convertir(None))
```

## else et finally

Deux blocs facultatifs complètent `try/except`. `else` s'exécute **seulement si aucune exception** n'a eu lieu ; `finally` s'exécute **dans tous les cas**, ce qui en fait l'endroit idéal pour libérer une ressource.

```python run
def charger(chemin):
    try:
        with open(chemin, encoding="utf-8") as f:
            contenu = f.read()
    except FileNotFoundError:
        print(f"Fichier introuvable : {chemin}")
        return ""
    else:
        print(f"{len(contenu)} caractères lus")
        return contenu
    finally:
        print("Fin de la tentative de lecture")

charger("inexistant.txt")
```

```mermaid
%% caption: Déroulement d'un bloc try / except / else / finally
flowchart TD
  A[try : code risqué] -->|pas d'erreur| B[else]
  A -->|erreur attrapée| C[except]
  A -->|erreur non attrapée| D[finally puis arrêt]
  B --> E[finally]
  C --> E
  E --> F[suite du programme]
```

## Lever ses propres exceptions avec raise

Quand une fonction reçoit des données invalides, elle ne doit pas faire semblant de réussir : elle **signale** le problème avec `raise`, et l'appelant décide quoi faire.

```python run
def racine_carree_entiere(n):
    if n < 0:
        raise ValueError("n doit être positif ou nul")
    return int(n ** 0.5)

print(racine_carree_entiere(17))
try:
    racine_carree_entiere(-4)
except ValueError as erreur:
    print("Erreur :", erreur)
```

:::tip Prévenir ou guérir ?
Si vous pouvez facilement tester une condition (`if b != 0`), faites-le. Réservez les exceptions aux situations que vous ne contrôlez pas (saisie, fichier, réseau). Un message d'erreur clair (`raise ValueError("...")`) vaut mieux qu'un échec obscur plus loin.
:::

## Quelle stratégie face à une erreur ?

Attraper une exception ne suffit pas : encore faut-il décider **quoi faire**. Quatre stratégies courantes existent. On peut **réessayer** (redemander une saisie), **utiliser une valeur par défaut** (comme dans le premier exercice ci-dessous), **signaler** à l'utilisateur de façon claire et poursuivre, ou **laisser remonter** l'exception parce que la fonction courante ne sait pas la traiter. Cette dernière option est souvent la bonne : une fonction utilitaire n'a pas à décider d'afficher un message à l'écran ; c'est à l'appelant, qui connaît le contexte.

Une erreur ne doit jamais être silencieuse : un `except ValueError: pass` qui ne fait rien masque des problèmes réels. Au minimum, affichez un message ou renvoyez une valeur explicite. Dans les gros programmes, on enregistre aussi l'erreur dans un journal (module `logging`) pour pouvoir l'étudier plus tard.

## Pratiquons

```exercise
title: Conversion sécurisée
language: python
instructions: |-
  Écrivez `en_entier(texte, defaut=0)` qui convertit `texte` en entier et renvoie `defaut` si la conversion est impossible (texte vide, lettres, nombre décimal comme `"3.5"`...).
starter: |-
  def en_entier(texte, defaut=0):
      # À compléter
      pass
solution: |-
  def en_entier(texte, defaut=0):
      try:
          return int(texte)
      except ValueError:
          return defaut
tests: |-
  assert en_entier("42") == 42
  assert en_entier("-7") == -7
  assert en_entier("douze") == 0
  assert en_entier("", defaut=-1) == -1
  assert en_entier("3.5", 99) == 99
hints:
  - Placez `int(texte)` dans un bloc `try`.
  - L'exception levée par `int("douze")` est une `ValueError`.
  - Dans le `except`, renvoyez `defaut`.
```

```exercise
title: Division sécurisée
language: python
instructions: |-
  Écrivez `diviser(a, b)` qui renvoie `a / b`, mais qui **lève une `ValueError`** avec le message `"division par zéro"` lorsque `b` vaut 0 (au lieu de laisser Python lever une `ZeroDivisionError`).
starter: |-
  def diviser(a, b):
      # À compléter
      pass
solution: |-
  def diviser(a, b):
      if b == 0:
          raise ValueError("division par zéro")
      return a / b
tests: |-
  assert diviser(10, 4) == 2.5
  assert diviser(0, 5) == 0
  try:
      diviser(1, 0)
      assert False, "une ValueError était attendue"
  except ValueError as e:
      assert str(e) == "division par zéro"
hints:
  - Testez d'abord `b == 0`.
  - Pour lever une exception, on écrit `raise ValueError("message")`.
  - Le calcul normal vient après le test, avec `return`.
```

```parsons
title: Saisie d'un entier avec contrôle
instructions: Remettez les lignes dans l'ordre pour lire un entier et afficher un message si le texte est invalide.
language: python
lines:
  - "texte = \"abc\""
  - "try:"
  - "    nombre = int(texte)"
  - "except ValueError:"
  - "    print(\"Saisie invalide\")"
  - "else:"
  - "    print(nombre * 2)"
distractors:
  - "except:"
```

## Quiz de fin de leçon

````quiz
title: Quiz — Exceptions
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Quelle exception provoque `int("12abc")` ?
    choices:
      - text: "`TypeError`"
        feedback: "Le type (une chaîne) est valide pour `int()`, c'est sa valeur qui ne convient pas."
      - text: "`ValueError`"
        correct: true
      - text: "`KeyError`"
    explanation: "Le type fourni (une chaîne) est accepté, mais son contenu ne représente pas un entier : c'est une `ValueError`."
    difficulty: facile
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      try:
          print(10 // 0)
      except ZeroDivisionError:
          print("A")
      finally:
          print("B")
      print("C")
      ```
      Répondez en trois lettres séparées par des espaces.
    answers:
      - "A B C"
      - "ABC"
    placeholder: Les lettres affichées
    explanation: L'erreur est attrapée (A), `finally` s'exécute toujours (B), puis le programme continue normalement (C).
    difficulty: moyen
  - type: truefalse
    prompt: "Le bloc `else` d'un `try` s'exécute lorsqu'une exception a été attrapée."
    answer: false
    explanation: "`else` s'exécute seulement quand **aucune** exception n'a eu lieu dans le `try`. C'est `except` qui traite l'erreur."
    difficulty: moyen
  - type: single
    prompt: Pourquoi est-il déconseillé d'écrire `except:` sans type d'exception ?
    choices:
      - text: Parce que cela ralentit fortement le programme.
      - text: Parce que cela masque toutes les erreurs, y compris les bugs imprévus.
        correct: true
      - text: Parce que Python refuse cette syntaxe.
        feedback: "La syntaxe est valide, c'est son usage qui est mauvais."
    explanation: Un `except` trop large avale des erreurs que vous ne savez pas traiter et rend le débogage très difficile.
    difficulty: moyen
  - type: multiple
    prompt: Dans quels cas une exception est-elle levée ?
    choices:
      - text: "`[1, 2, 3][3]`"
        correct: true
      - text: "`{\"a\": 1}.get(\"b\")`"
        feedback: "`get` renvoie `None` sans lever d'exception."
      - text: "`\"5\" + 5`"
        correct: true
      - text: "`int(\"7\")`"
    explanation: "L'indice 3 est hors limites (`IndexError`), l'addition texte + entier est un `TypeError`. `get` et `int(\"7\")` réussissent."
    difficulty: moyen
````

:::remember À retenir
- Une exception interrompt le programme à moins d'être attrapée par `try` / `except`.
- Attrapez des types **précis** (`except ValueError:`) et gardez le `try` aussi court que possible.
- `else` : si tout s'est bien passé ; `finally` : dans tous les cas, pour libérer une ressource.
- `raise ValueError("message")` signale proprement une donnée invalide.

Votre programme est maintenant robuste. Découvrons les outils déjà fournis avec Python : sa bibliothèque standard.
:::
