---
title: Répéter des actions avec les boucles for et while
summary: Parcourir une suite de valeurs avec for, répéter tant qu'une condition est vraie avec while, et savoir lequel choisir.
duration: 30
kind: lesson
---

Afficher la table de multiplication par 7 demande dix lignes `print`. Pour la table jusqu'à 1 000, ce serait absurde. Les **boucles** permettent d'écrire une action une seule fois et de lui faire répéter autant de fois que nécessaire. Avec elles, un programme de dix lignes peut traiter dix millions de cas.

À la fin de cette leçon, vous saurez :

- écrire une boucle `for` avec `range` ;
- écrire une boucle `while` et éviter la boucle infinie ;
- accumuler un résultat (somme, compteur) pendant une boucle ;
- interrompre une boucle avec `break` ou sauter un tour avec `continue`.

## La boucle for : un nombre de tours connu

Quand on sait à l'avance combien de fois répéter, on utilise `for`. La fonction `range(n)` produit les entiers de `0` à `n - 1`.

```python run
for i in range(5):
    print("Tour numéro", i)
```

:::definition Itération
Chaque passage dans le corps de la boucle s'appelle une **itération**. La variable (`i` ici) prend successivement chacune des valeurs produites. Le corps de la boucle est le bloc **indenté** sous la ligne `for`.
:::

`range` accepte jusqu'à trois arguments : `range(début, fin, pas)`. La borne `fin` est **exclue**.

```python run
print(list(range(1, 6)))        # 1, 2, 3, 4, 5
print(list(range(0, 10, 2)))    # 0, 2, 4, 6, 8
print(list(range(10, 0, -3)))   # 10, 7, 4, 1

for n in range(1, 4):
    print(f"7 x {n} = {7 * n}")
```

La boucle `for` sait aussi parcourir directement les caractères d'un texte, sans passer par `range`. Ici, `end=" "` remplace le retour à la ligne de `print` par une espace, ce qui garde tous les caractères sur une même ligne ; le `print()` final termine la ligne.

```python run
for lettre in "Python":
    print(lettre, end=" ")
print()
```

:::warning L'erreur d'une unité (off-by-one)
`range(1, 10)` s'arrête à **9**. Pour aller jusqu'à 10 inclus, il faut `range(1, 11)`. Cette erreur « de un en trop ou en moins » est la plus fréquente avec les boucles ; vérifiez toujours la première et la dernière valeur produites.
:::

## Accumuler un résultat

Une boucle sert très souvent à **construire** un résultat au fil des tours : une somme, un compteur, un maximum. On crée la variable **avant** la boucle (initialisation), puis on la met à jour à chaque tour.

```python run
somme = 0
for k in range(1, 11):
    somme = somme + k       # on peut écrire somme += k
print("Somme de 1 à 10 :", somme)

nb_pairs = 0
for k in range(1, 11):
    if k % 2 == 0:
        nb_pairs += 1
print("Nombres pairs :", nb_pairs)
```

:::tip Le réflexe de l'accumulateur
Pour chaque boucle, demandez-vous : « Que dois-je garder en mémoire d'un tour à l'autre ? » Cette variable doit être initialisée **avant** la boucle (à `0` pour une somme ou un compteur) et jamais à l'intérieur, sinon elle serait remise à zéro à chaque tour.
:::

## La boucle while : répéter tant que

Quand on ne sait pas combien de tours seront nécessaires, on utilise `while` : le corps s'exécute **tant que** la condition est vraie.

```mermaid
%% caption: Fonctionnement d'une boucle while
flowchart TD
  A[Début] --> B{Condition vraie ?}
  B -- oui --> C[Exécuter le corps]
  C --> B
  B -- non --> D[Suite du programme]
```

```python run
# Combien de fois faut-il doubler 1 pour dépasser 1000 ?
valeur = 1
tours = 0
while valeur <= 1000:
    valeur = valeur * 2
    tours += 1
print(tours, "doublements ->", valeur)
```

:::warning Boucle infinie
Si rien dans le corps ne rend la condition fausse, la boucle ne s'arrête jamais et le programme se fige. Avant de lancer un `while`, vérifiez que **une variable de la condition évolue** à chaque tour dans la bonne direction. Sur votre machine, `Ctrl + C` interrompt un programme bloqué.
:::

```python
# ATTENTION : boucle infinie, ne pas exécuter
n = 10
while n > 0:
    print(n)
    # oubli de n = n - 1
```

## Interrompre ou sauter : break et continue

`break` quitte immédiatement la boucle ; `continue` abandonne le tour en cours et passe au suivant.

```python run
# Premier multiple de 7 supérieur à 50
for n in range(51, 100):
    if n % 7 == 0:
        print("Trouvé :", n)
        break

# Afficher les nombres de 1 à 10 sauf les multiples de 3
for n in range(1, 11):
    if n % 3 == 0:
        continue
    print(n, end=" ")
print()
```

Pour choisir : **`for`** quand on parcourt une suite connue ou qu'on répète un nombre fixé de fois ; **`while`** quand on répète jusqu'à ce qu'un événement survienne (une saisie valide, un seuil atteint).

## Boucles imbriquées

Le corps d'une boucle peut contenir une autre boucle. La boucle interne s'exécute **en entier** à chaque tour de la boucle externe. C'est ainsi que l'on construit une table de multiplication complète.

```python run
for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end="\t")     # \t : une tabulation
    print()                        # retour à la ligne après chaque ligne
```

Avec 3 tours externes et 3 tours internes, le corps de la boucle interne s'exécute 9 fois. Le nombre d'opérations se multiplie : méfiez-vous des boucles imbriquées sur de très grandes quantités de données.

## Choisir et vérifier sa boucle

Avant d'écrire une boucle, posez-vous trois questions. Quelle est la **première** valeur traitée ? Quelle est la **dernière** ? Qu'est-ce qui doit être gardé en mémoire d'un tour à l'autre ? Répondre par écrit à ces questions suffit à éviter la plupart des erreurs d'une unité et des accumulateurs mal initialisés.

Une astuce de vérification : exécutez mentalement la boucle sur un très petit exemple (deux ou trois tours) en notant dans un tableau la valeur de chaque variable à la fin de chaque tour. C'est exactement ce que fait l'outil de suivi pas à pas d'un débogueur, et cela vous apprend à « voir » le programme comme Python le voit. Enfin, ne modifiez jamais une liste pendant que vous la parcourez avec `for` : construisez une nouvelle liste, ce que nous détaillerons dans le module suivant.

## Pratiquons

```exercise
title: Somme des entiers de 1 à n
language: python
instructions: |-
  La variable `n` vaut 10. Avec une boucle `for`, calculez dans la variable `total` la somme des entiers de 1 à `n` **inclus** (soit `1 + 2 + ... + n`).
starter: |-
  n = 10
  total = 0

  # À compléter : une boucle for qui met à jour total
solution: |-
  n = 10
  total = 0

  for k in range(1, n + 1):
      total += k
tests: |-
  assert n == 10
  assert total == 55
hints:
  - Il faut une boucle sur les entiers de 1 à n.
  - "`range(1, n)` s'arrête à `n - 1`, pensez à l'erreur d'une unité."
  - "`for k in range(1, n + 1): total += k`"
```

```exercise
title: Doubler un capital
language: python
instructions: |-
  Un capital de `1000.0` euros est placé à 5 % par an (il est multiplié par `1.05` chaque année). Avec une boucle `while`, calculez dans `annees` le nombre d'années nécessaires pour que le capital atteigne **au moins** 2000 euros.
starter: |-
  capital = 1000.0
  annees = 0

  # À compléter : une boucle while
solution: |-
  capital = 1000.0
  annees = 0

  while capital < 2000:
      capital = capital * 1.05
      annees += 1
tests: |-
  assert annees == 15
  assert capital >= 2000
hints:
  - On ne connaît pas le nombre de tours à l'avance, donc `while`.
  - "Condition de continuation : le capital est encore inférieur à 2000."
  - À chaque tour, multipliez le capital par 1.05 et ajoutez 1 à `annees`.
```

```parsons
title: Compter les voyelles
instructions: Remettez les lignes dans l'ordre pour compter les voyelles du mot.
language: python
lines:
  - mot = "programmation"
  - compteur = 0
  - "for lettre in mot:"
  - "    if lettre in \"aeiouy\":"
  - "        compteur += 1"
  - print(compteur)
distractors:
  - "    compteur = 0"
```

## Quiz de fin de leçon

````quiz
title: Quiz — Boucles
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: short
    prompt: |-
      Combien de lignes ce programme affiche-t-il ?

      ```python
      for i in range(2, 7):
          print(i)
      ```
    answers:
      - "5"
      - "cinq"
    placeholder: Un nombre
    explanation: "`range(2, 7)` produit 2, 3, 4, 5, 6 : la borne de fin est exclue, cela fait 5 valeurs."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      total = 0
      for i in range(4):
          total = i
      print(total)
      ```
    choices:
      - text: "`6`"
        feedback: Il faudrait écrire `total += i` pour accumuler.
      - text: "`3`"
        correct: true
      - text: "`4`"
    explanation: "On écrase `total` à chaque tour au lieu de l'accumuler ; à la fin il garde la dernière valeur de `i`, soit 3."
    difficulty: moyen
  - type: truefalse
    prompt: Dans une boucle `while`, le corps peut ne s'exécuter aucune fois.
    answer: true
    explanation: La condition est testée avant chaque tour, y compris le premier. Si elle est fausse d'emblée, la boucle est sautée.
    difficulty: moyen
  - type: single
    prompt: Dans quel cas la boucle `while` ci-dessous ne se termine-t-elle jamais ?
    choices:
      - text: "`n = 5` puis `while n > 0:` avec `n -= 1` dans le corps"
      - text: "`n = 5` puis `while n > 0:` avec `print(n)` seul dans le corps"
        correct: true
      - text: "`n = 0` puis `while n > 0:` avec `n -= 1` dans le corps"
    explanation: Quand rien dans le corps ne modifie `n`, la condition reste vraie indéfiniment. Dans le dernier cas, la boucle ne démarre même pas.
    difficulty: moyen
  - type: single
    prompt: |-
      Quelle boucle est la plus adaptée pour redemander un mot de passe jusqu'à ce qu'il soit correct ?
    choices:
      - text: "`for`, avec `range(10)`"
        feedback: On ne connaît pas le nombre d'essais à l'avance.
      - text: "`while`, tant que le mot de passe est incorrect"
        correct: true
    explanation: "Le nombre de tours dépend d'un événement (la saisie correcte), pas d'un compte connu : c'est le cas typique de `while`."
    difficulty: moyen
````

:::remember À retenir
- `for` répète pour chaque valeur d'une suite ; `range(début, fin, pas)` exclut toujours `fin`.
- `while` répète tant qu'une condition est vraie : une variable de la condition doit évoluer, sinon boucle infinie.
- Un accumulateur (somme, compteur) s'initialise **avant** la boucle et se met à jour dans le corps.
- `break` quitte la boucle ; `continue` passe au tour suivant.

Vos programmes savent décider et répéter. Il est temps de les **découper** en morceaux réutilisables : les fonctions.
:::
