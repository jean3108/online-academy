---
title: Qu'est-ce qu'un algorithme ? Le spécifier avant de l'écrire
summary: Définir un algorithme, écrire sa spécification (entrées, sorties, préconditions) et distinguer problème et solution.
duration: 30
kind: lesson
preview: true
---

Vous cherchez le plus petit élément d'une liste de 10 nombres : un coup d'œil suffit. Pour une liste d'un million de nombres, votre œil ne sert plus à rien, mais une méthode précise, elle, fonctionne toujours. Cette méthode, écrite sans ambiguïté, c'est un **algorithme**. Et avant de l'écrire, il faut savoir exactement **quel problème** il résout.

À la fin de cette leçon, vous saurez :

- définir un algorithme et le distinguer d'un programme ;
- écrire la spécification d'une fonction : entrée, sortie, précondition, postcondition ;
- traduire un algorithme décrit en français en code Python correct.

## Un algorithme, c'est une recette précise

Une recette de cuisine dit « ajoutez un peu de sel » : c'est flou, mais un humain se débrouille. Un ordinateur, lui, exige des instructions sans ambiguïté.

:::definition Algorithme
Un **algorithme** est une suite **finie** d'instructions **non ambiguës** qui transforme des **données en entrée** en un **résultat en sortie**. Il doit se terminer pour toute entrée valide.
:::

Un algorithme est une idée ; un **programme** en est une écriture dans un langage donné. Le même algorithme peut s'écrire en Python, en JavaScript ou en pseudo-code. Voici l'algorithme du maximum, d'abord en français :

1. Retenir le premier élément comme « meilleur candidat ».
2. Pour chaque autre élément, s'il est strictement plus grand que le candidat, il devient le candidat.
3. À la fin, le candidat est le maximum.

Et sa traduction Python. Lancez-le, puis changez la liste.

```python run
def maximum(valeurs):
    meilleur = valeurs[0]
    for v in valeurs[1:]:
        if v > meilleur:
            meilleur = v
    return meilleur

print(maximum([7, 3, 12, 5]))
print(maximum([-4, -9, -1]))
```

Remarquez la propriété qui fait d'une suite d'instructions un algorithme : **elle se termine** (la boucle parcourt un nombre fini d'éléments) et **elle donne le bon résultat**. Ces deux garanties sont le fil rouge de tout le cours.

## Spécifier : dire quoi, avant de dire comment

Que se passe-t-il si on appelle `maximum([])` ? La fonction plante avec une `IndexError`. Est-ce un bug ? Cela dépend de ce qu'on avait **promis**. C'est le rôle de la **spécification**.

:::definition Spécification
Une **spécification** décrit le *quoi* sans le *comment* : les **entrées** (types), la **précondition** (ce que l'appelant doit garantir), la **sortie** et la **postcondition** (ce que la fonction garantit en retour, si la précondition est respectée).
:::

Pour `maximum`, la spécification raisonnable est :

| Élément | Contenu |
| --- | --- |
| Entrée | `valeurs`, une liste de nombres |
| Précondition | `valeurs` n'est **pas vide** |
| Sortie | un nombre `m` |
| Postcondition | `m` appartient à `valeurs` et `m >= x` pour tout `x` de `valeurs` |

Si l'appelant viole la précondition, la fonction a le droit de faire n'importe quoi : c'est **sa** faute. En Python, on écrit la spécification dans la **docstring** et on peut protéger la précondition avec une assertion.

```python run
def maximum(valeurs):
    """Renvoie le plus grand élément.

    Précondition : valeurs est une liste non vide de nombres.
    Postcondition : le résultat appartient à valeurs et est >= à chaque élément.
    """
    assert len(valeurs) > 0, "la liste ne doit pas être vide"
    meilleur = valeurs[0]
    for v in valeurs[1:]:
        if v > meilleur:
            meilleur = v
    return meilleur

print(maximum([2, 9, 4]))
try:
    maximum([])
except AssertionError as erreur:
    print("Précondition violée :", erreur)
```

:::tip Précondition ou cas particulier ?
Deux choix sont légitimes : **exiger** une précondition (la liste n'est pas vide) ou **étendre** la spécification (renvoyer `None` pour une liste vide). L'essentiel est de **choisir et d'écrire** ce choix. Un comportement non documenté est un bug en attente.
:::

## Un problème, plusieurs algorithmes

La spécification décrit un **problème** ; il existe souvent plusieurs algorithmes pour le résoudre. Prenons « la liste contient-elle un doublon ? ». Deux approches :

- **comparer toutes les paires** d'éléments : simple, mais lent sur de grandes listes ;
- **mémoriser les éléments déjà vus** dans un ensemble : plus rapide, au prix d'un peu de mémoire.

```python run
def a_doublon_paires(valeurs):
    n = len(valeurs)
    for i in range(n):
        for j in range(i + 1, n):
            if valeurs[i] == valeurs[j]:
                return True
    return False

def a_doublon_ensemble(valeurs):
    vus = set()
    for v in valeurs:
        if v in vus:
            return True
        vus.add(v)
    return False

for f in (a_doublon_paires, a_doublon_ensemble):
    print(f.__name__, f([3, 8, 1, 8]), f([3, 8, 1, 9]))
```

Les deux respectent **la même spécification** : même entrée, même sortie. Ils diffèrent par leur **coût**, sujet de la leçon 3. Retenez donc la séparation : la spécification est le contrat, l'algorithme est une façon de le remplir.

:::warning Spécification floue = tests inutiles
« Trier une liste » est incomplet. Trie-t-on en place ou renvoie-t-on une nouvelle liste ? Ordre croissant ou décroissant ? Les éléments égaux gardent-ils leur ordre relatif (tri **stable**) ? Une bonne spécification répond à ces questions avant la première ligne de code.
:::

## Pseudo-code et traduction en Python

Les manuels décrivent souvent les algorithmes en **pseudo-code** : une notation proche du français, indépendante du langage. Apprenez à le traduire : c'est le passage de l'idée au code.

```text
fonction minimum(T)           # T non vide
    m ← T[0]
    pour i de 1 à longueur(T) - 1
        si T[i] < m alors m ← T[i]
    renvoyer m
```

Attention aux décalages classiques : les indices Python commencent à 0 et `range(1, n)` s'arrête à `n - 1`. Remettez dans l'ordre l'algorithme de la somme d'une liste.

```parsons
title: Somme d'une liste
instructions: Remettez les lignes dans l'ordre pour obtenir une fonction qui renvoie la somme de `valeurs`.
language: python
lines:
  - "def somme(valeurs):"
  - "    total = 0"
  - "    for v in valeurs:"
  - "        total += v"
  - "    return total"
distractors:
  - "    return v"
```

À vous d'écrire un algorithme complet à partir d'une spécification.

```exercise
title: Plus petit écart
language: python
instructions: |-
  Spécification : `ecart_min(valeurs)` reçoit une liste de **au moins deux** nombres entiers et renvoie la plus petite différence **absolue** entre deux éléments situés à des positions différentes.

  Exemple : `ecart_min([8, 1, 5, 3])` renvoie `2` (entre 3 et 5 ou entre 1 et 3).
starter: |-
  def ecart_min(valeurs):
      # À compléter
      pass
solution: |-
  def ecart_min(valeurs):
      meilleur = abs(valeurs[0] - valeurs[1])
      for i in range(len(valeurs)):
          for j in range(i + 1, len(valeurs)):
              ecart = abs(valeurs[i] - valeurs[j])
              if ecart < meilleur:
                  meilleur = ecart
      return meilleur
tests: |-
  assert ecart_min([8, 1, 5, 3]) == 2
  assert ecart_min([4, 4]) == 0
  assert ecart_min([-5, 10]) == 15
  assert ecart_min([10, 20, 31, 45, 30]) == 1
hints:
  - Comparez toutes les paires `(i, j)` avec `i < j`.
  - Initialisez le meilleur écart avec celui des deux premiers éléments, pas avec 0.
  - Utilisez `abs(a - b)` pour la différence absolue.
```

```fill
title: Vocabulaire de la spécification
instructions: Complétez avec les termes de la leçon.
text: |-
  Ce que l'appelant doit garantir avant l'appel s'appelle la {{précondition|precondition}}. Ce que la fonction garantit après l'appel
  s'appelle la {{postcondition}}. Un algorithme doit toujours se {{terminer}}.
```

## À vous de jouer : repérer ce qui manque

Une spécification complète évite les malentendus entre celui qui écrit la fonction et celui qui l'utilise. Entraînez-vous à relire vos propres fonctions avec trois questions : *que reçoit-elle (types, domaine) ? que promet-elle ? que se passe-t-il hors du domaine ?* C'est la même discipline que celle des **tests** que vous écrirez à la leçon 4.

```flashcards
title: Vocabulaire de la leçon
cards:
  - front: Algorithme
    back: Suite finie d'instructions non ambiguës qui transforme des entrées en une sortie et se termine.
  - front: Spécification
    back: Description du problème (entrées, sorties, précondition, postcondition), indépendante de la méthode.
  - front: Précondition
    back: Condition que l'appelant doit garantir pour que la fonction ait un comportement défini.
  - front: Postcondition
    back: Propriété du résultat que la fonction garantit si la précondition est respectée.
  - front: Pseudo-code
    back: Notation proche du langage naturel pour décrire un algorithme sans dépendre d'un langage.
  - front: Tri stable
    back: Tri qui conserve l'ordre relatif des éléments égaux.
```

```quiz
title: Quiz — Algorithme et spécification
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Laquelle de ces propriétés n'est PAS indispensable pour qu'une suite d'instructions soit un algorithme ?
    choices:
      - text: Elle se termine pour toute entrée valide.
      - text: Chaque instruction est non ambiguë.
      - text: Elle est écrite en Python.
        correct: true
        feedback: Un algorithme est indépendant du langage.
      - text: Elle produit un résultat à partir d'entrées.
    explanation: Python est une écriture possible d'un algorithme, pas une condition. Les trois autres propriétés définissent un algorithme.
    difficulty: facile
  - type: truefalse
    prompt: Si l'appelant ne respecte pas la précondition, la fonction doit tout de même renvoyer un résultat correct.
    answer: false
    explanation: La précondition est une obligation de l'appelant. Hors de son domaine, le comportement de la fonction n'est pas garanti par la spécification.
    difficulty: facile
  - type: multiple
    prompt: Quels éléments appartiennent à la spécification de `maximum(valeurs)` ?
    choices:
      - text: Le résultat appartient à la liste.
        correct: true
      - text: Le résultat est supérieur ou égal à chaque élément.
        correct: true
      - text: La fonction utilise une boucle `for`.
        feedback: C'est un choix d'implémentation, pas une promesse sur le résultat.
      - text: La liste n'est pas vide.
        correct: true
    explanation: La précondition (liste non vide) et la postcondition (appartenance et majoration) décrivent le contrat. La boucle `for` est un détail d'implémentation.
    difficulty: moyen
  - type: short
    prompt: Comment appelle-t-on la condition que l'appelant doit garantir avant d'utiliser une fonction ?
    answers:
      - précondition
      - precondition
    placeholder: Un mot
    explanation: La précondition est la condition d'entrée ; la postcondition décrit ce qui est garanti en sortie.
    difficulty: facile
```

:::remember À retenir
- Un algorithme est une suite **finie** d'instructions **non ambiguës** qui se **termine** et donne le bon résultat.
- La **spécification** (entrées, précondition, sortie, postcondition) décrit le *quoi* ; l'algorithme décrit le *comment*.
- Un même problème admet plusieurs algorithmes de **coûts** différents.
- Écrivez la spécification dans la docstring et protégez la précondition avec `assert` quand c'est utile.

Prochaine étape : comment **prouver** qu'une boucle fait bien ce qu'on attend, et qu'elle s'arrête ? C'est le sujet des invariants et de la terminaison.
:::
