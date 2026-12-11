---
title: Conditions, boucles et fonctions
summary: Faire des choix, répéter des actions et regrouper du code réutilisable.
duration: 35
kind: lesson
---

Un programme qui ne fait qu'exécuter des lignes dans l'ordre reste limité. Pour devenir utile, il doit **choisir** (si la note est suffisante, alors…), **répéter** (pour chaque élève de la classe…) et **s'organiser** en morceaux réutilisables. Ces trois outils sont les conditions, les boucles et les fonctions.

Objectifs : écrire un `if / elif / else`, parcourir des valeurs avec `for` et `while`, et définir une fonction avec `def`.

## Les conditions

Une condition évalue une expression booléenne et exécute un bloc de code selon son résultat. En Python, **l'indentation** (4 espaces) délimite le bloc.

```python run
note = 13

if note >= 16:
    mention = "très bien"
elif note >= 12:
    mention = "assez bien"
elif note >= 10:
    mention = "passable"
else:
    mention = "ajourné"

print(f"Note {note} : {mention}")
```

:::danger L'indentation n'est pas décorative
En Python, une ligne mal indentée change le sens du programme ou provoque une `IndentationError`. Ne mélangez jamais tabulations et espaces dans le même fichier.
:::

## Les boucles

Quand une même action doit être répétée, copier-coller le code est la pire des solutions : une correction devrait alors être faite à chaque copie. Une boucle exprime la répétition une seule fois. On choisit `for` quand on sait sur quoi on itère (une plage de nombres, une liste de noms) et `while` quand on répète jusqu'à ce qu'un événement se produise (une réponse correcte, un fichier terminé). Pensez toujours à ce qui fera **arrêter** la boucle : une condition qui ne devient jamais fausse produit une boucle infinie.

La boucle `for` parcourt une séquence ; la boucle `while` répète tant qu'une condition est vraie.

```python run
total = 0
for n in range(1, 6):
    total += n
print("Somme de 1 à 5 :", total)

compteur = 3
while compteur > 0:
    print("Décollage dans", compteur)
    compteur -= 1
print("Partez !")
```

:::success Astuce de lecture
`range(1, 6)` produit 1, 2, 3, 4, 5 : la borne de fin est **exclue**. C'est la source d'erreur numéro un chez les débutants.
:::

Remettez ce programme dans l'ordre pour qu'il affiche les nombres pairs de 0 à 8.

```parsons
title: Afficher les nombres pairs
instructions: Glissez les lignes pour reconstituer le programme.
language: python
lines:
  - "for n in range(0, 10):"
  - "    if n % 2 == 0:"
  - "        print(n)"
distractors:
  - "    if n // 2 == 0:"
  - "while n in range(0, 10):"
```

## Les fonctions

Une fonction bien conçue fait **une seule chose** et porte un nom qui la décrit (`aire_rectangle`, pas `calcul`). Elle isole une partie du raisonnement : on peut la tester seule, la corriger à un seul endroit et la réutiliser dans d'autres programmes. Retenez la règle d'or : si vous copiez trois lignes pour la deuxième fois, c'est le signe qu'il manque une fonction.

Une fonction regroupe du code sous un nom ; elle reçoit des **paramètres** et renvoie un résultat avec `return`.

```python run
def aire_rectangle(longueur, largeur):
    return longueur * largeur

print(aire_rectangle(4, 3))
print(aire_rectangle(2.5, 2))
```

```exercise
title: Écrire la fonction carre
language: python
instructions: |-
  Écrivez une fonction `carre(x)` qui **renvoie** le carré de `x` (et non qui l'affiche).

  Par exemple, `carre(4)` doit renvoyer `16`.
starter: |-
  def carre(x):
      # votre code ici
      pass
solution: |-
  def carre(x):
      return x * x
tests: |-
  assert carre(4) == 16
  assert carre(0) == 0
  assert carre(-3) == 9
  assert carre(1.5) == 2.25
hints:
  - Utilisez le mot-clé `return` suivi d'une expression.
  - Le carré de x s'écrit `x * x` ou `x ** 2`.
```

```accordion
items:
  - title: Pourquoi renvoyer plutôt qu'afficher ?
    md: |-
      Une fonction qui **renvoie** sa valeur peut être réutilisée dans un calcul, testée automatiquement ou stockée.
      Une fonction qui se contente d'afficher ne sert qu'à l'écran.
  - title: Que se passe-t-il sans return ?
    md: La fonction renvoie `None`, une valeur spéciale qui signifie « rien ».
```

Pour se faire une idée du sujet en vidéo :

```video
url: https://www.youtube.com/watch?v=rfscVS0vtbw
title: Python pour les débutants (cours complet, en anglais)
```

Et la même idée en JavaScript, exécutable aussi :

```javascript run
function carre(x) {
  return x * x;
}
console.log(carre(4));
```

```embed
url: https://www.youtube.com/embed/rfscVS0vtbw
height: 360
title: Lecteur intégré (exemple de bloc embed)
```

:::remember
`if` choisit, `for` et `while` répètent, `def` nomme un morceau de code réutilisable. L'indentation délimite les blocs.
:::

````quiz
title: Quiz — Conditions, boucles et fonctions
kind: graded
settings:
  passingScore: 60
  shuffleQuestions: true
  maxAttempts: 3
questions:
  - type: short
    prompt: Quel mot-clé permet à une fonction de renvoyer une valeur ?
    answers:
      - return
    placeholder: Un mot-clé en minuscules
    explanation: Sans `return`, une fonction renvoie `None`.
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de l'exécution d'un appel de fonction.
    items:
      - On appelle la fonction avec des arguments
      - Les paramètres reçoivent les valeurs des arguments
      - Le corps de la fonction s'exécute
      - La valeur de return revient à l'appelant
    explanation: L'appel précède toujours l'exécution du corps, et le retour de la valeur clôt l'appel.
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      for i in range(3):
          print(i)
      ```
    choices:
      - text: "`1 2 3`"
      - text: "`0 1 2`"
        correct: true
      - text: "`0 1 2 3`"
    explanation: "`range(3)` produit 0, 1, 2 : la borne de fin est exclue."
````
