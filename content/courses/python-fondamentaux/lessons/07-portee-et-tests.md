---
title: Portée des variables et premiers tests avec assert
summary: Comprendre où vivent les variables, écrire des fonctions sans effet de bord et les vérifier avec assert.
duration: 30
kind: lesson
---

Une variable `total` créée dans une fonction, puis introuvable en dehors : bug ou comportement normal ? C'est normal, et c'est même une protection précieuse. Comprendre **où** vit chaque variable évite des heures de recherche. Dans la foulée, vous apprendrez à vérifier qu'une fonction fait bien ce qu'elle promet, grâce à un outil minuscule : `assert`.

À la fin de cette leçon, vous saurez :

- distinguer variable locale et variable globale ;
- préférer passer des paramètres et renvoyer des résultats plutôt que modifier des globales ;
- écrire des tests simples avec `assert` et choisir de bons cas de test.

## Variables locales et globales

Une variable créée **dans** une fonction est **locale** : elle n'existe que pendant l'exécution de cette fonction. Une variable créée en dehors de toute fonction est **globale** : elle est visible partout, en lecture.

:::definition Portée
La **portée** d'une variable est la zone du programme où ce nom est utilisable. Les paramètres d'une fonction sont des variables locales.
:::

```python run
taux = 0.20                      # variable globale

def ttc(prix_ht):
    montant = prix_ht * (1 + taux)   # lecture d'une globale : autorisé
    return montant

print(ttc(10))
print(montant)                   # NameError : montant est locale à ttc
```

Le dernier `print` échoue : `montant` a disparu à la fin de l'appel. Si une variable locale porte le même nom qu'une globale, elle la **masque** sans la modifier.

```python run
x = "globale"

def f():
    x = "locale"
    print("dans f :", x)

f()
print("hors f :", x)
```

## Modifier une globale : à éviter

Essayons de compter les appels d'une fonction avec une variable globale.

```python run
compteur = 0

def incrementer():
    compteur += 1                # UnboundLocalError

incrementer()
```

Python voit une affectation à `compteur` dans la fonction et en déduit qu'elle est locale ; or elle n'a pas encore de valeur. Le mot-clé `global` forcerait l'écriture sur la variable globale, mais c'est une mauvaise habitude : la fonction dépend alors d'un état caché, et devient difficile à comprendre et à tester.

:::tip Entrées par les paramètres, sortie par return
Une fonction « propre » reçoit tout ce dont elle a besoin **en paramètres** et communique son résultat **par `return`**. Elle est alors prévisible : mêmes arguments, même résultat. C'est ce que l'on appelle une fonction sans effet de bord.
:::

```python run
def incrementer(compteur):
    return compteur + 1

c = 0
c = incrementer(c)
c = incrementer(c)
print(c)
```

## Constantes globales : une exception acceptable

Toutes les variables globales ne sont pas à bannir. Une **constante**, c'est-à-dire une valeur que le programme ne modifie jamais, peut très bien vivre au niveau du fichier : un taux de TVA, un nombre maximal d'essais, un nom de fichier. Par convention, on l'écrit en majuscules (`TAUX_TVA = 0.20`) et les fonctions se contentent de la **lire**. Le danger vient des globales que les fonctions **modifient** : on ne sait plus qui a changé la valeur, ni quand.

Une façon simple de vous tester : si vous pouvez déduire le résultat d'une fonction uniquement à partir de ses arguments (et éventuellement de constantes), elle est « propre ». Si le résultat dépend d'une variable que d'autres parties du programme peuvent changer, elle est fragile et difficile à vérifier.

## Vérifier avec assert

Comment être sûr qu'une fonction est correcte ? En la testant avec des cas dont on connaît la réponse. L'instruction `assert condition` ne fait rien si la condition est vraie, et arrête le programme avec une `AssertionError` si elle est fausse.

```python run
def maximum(a, b):
    if a > b:
        return a
    return b

assert maximum(3, 8) == 8
assert maximum(8, 3) == 8
assert maximum(5, 5) == 5
assert maximum(-2, -7) == -2
print("Tous les tests passent")
```

On peut ajouter un message qui s'affiche en cas d'échec : `assert maximum(1, 2) == 2, "maximum(1, 2) devrait valoir 2"`. Voyons ce qui se passe avec une fonction erronée.

```python run
def moyenne(a, b):
    return a + b / 2          # bug : priorité des opérations

assert moyenne(10, 20) == 15, "moyenne(10, 20) devrait valoir 15"
```

Le message d'erreur vous dit quel test a échoué : vous n'avez plus à deviner. La correction est de mettre des parenthèses : `(a + b) / 2`.

:::warning Un test qui passe ne prouve pas l'absence de bug
Un test vérifie des cas précis, pas tous les cas possibles. Pour qu'une série de tests soit convaincante, couvrez trois sortes de cas : le cas **nominal** (valeur typique), les cas **limites** (0, valeurs frontières, vide) et les cas **pièges** (valeurs négatives, égalités, entrées inhabituelles).
:::

## Écrire les tests d'abord

Une méthode très efficace consiste à écrire les tests **avant** la fonction : ils servent de cahier des charges, et vous savez exactement quand vous avez fini. Voici la factorielle ($n! = 1 \times 2 \times \dots \times n$), avec ses tests.

```python run
def factorielle(n):
    """Renvoie n! pour un entier n >= 0."""
    resultat = 1
    for k in range(2, n + 1):
        resultat *= k
    return resultat

assert factorielle(0) == 1      # cas limite : 0! vaut 1 par convention
assert factorielle(1) == 1
assert factorielle(5) == 120
assert factorielle(10) == 3628800
print("OK")
```

:::example Un test révélateur
Si vous aviez écrit `range(1, n)` au lieu de `range(2, n + 1)`, le test `factorielle(5) == 120` aurait échoué (on obtiendrait 24) et vous auriez localisé l'erreur en quelques secondes.
:::

## Pratiquons

```exercise
title: Calculer une factorielle
language: python
instructions: |-
  Écrivez `factorielle(n)` qui renvoie $n!$ pour un entier `n >= 0` : le produit des entiers de 1 à `n`, avec `factorielle(0) == 1`.
starter: |-
  def factorielle(n):
      # À compléter
      pass
solution: |-
  def factorielle(n):
      resultat = 1
      for k in range(2, n + 1):
          resultat *= k
      return resultat
tests: |-
  assert factorielle(0) == 1
  assert factorielle(1) == 1
  assert factorielle(5) == 120
  assert factorielle(7) == 5040
hints:
  - "Utilisez un accumulateur initialisé à 1 (et non 0 : un produit par 0 donne toujours 0)."
  - Parcourez les entiers de 2 à n inclus.
  - "`range(2, n + 1)` couvre exactement ces valeurs."
```

```exercise
title: Corriger la portée
language: python
instructions: |-
  Cette fonction tente de modifier une variable globale et ne renvoie rien. Réécrivez `ajouter(total, montant)` pour qu'elle **renvoie** la somme `total + montant` sans utiliser de variable globale.
starter: |-
  total = 0

  def ajouter(total, montant):
      total = total + montant
solution: |-
  def ajouter(total, montant):
      return total + montant
tests: |-
  assert ajouter(10, 5) == 15
  assert ajouter(0, 0) == 0
  assert ajouter(-3, 3) == 0
hints:
  - La modification de `total` dans la fonction reste locale.
  - Utilisez `return`.
```

```fill
title: Écrire des tests
instructions: Complétez les assertions pour vérifier la fonction `double`.
code: true
language: python
text: |-
  def double(n):
      return n * 2

  {{assert}} double(4) {{==}} 8
  assert double(0) == {{0}}
  assert double(-3) == {{-6}}
```

## Quiz de fin de leçon

````quiz
title: Quiz — Portée et tests
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      n = 5

      def f():
          n = 99

      f()
      print(n)
      ```
    choices:
      - text: "`99`"
        feedback: L'affectation dans `f` crée une variable locale ; elle ne touche pas la globale.
      - text: "`5`"
        correct: true
      - text: Une erreur
    explanation: "Dans `f`, `n = 99` crée une variable **locale** qui masque la globale. Après l'appel, la globale vaut toujours 5."
    difficulty: moyen
  - type: truefalse
    prompt: Une variable créée à l'intérieur d'une fonction est utilisable après la fin de la fonction.
    answer: false
    explanation: Elle est locale et disparaît à la fin de l'appel. Pour transmettre une valeur, il faut la renvoyer avec `return`.
    difficulty: facile
  - type: single
    prompt: |-
      Que se passe-t-il quand `assert 2 + 2 == 5` est exécuté ?
    choices:
      - text: Rien, l'instruction est ignorée.
      - text: Le programme s'arrête avec une `AssertionError`.
        correct: true
      - text: Le programme affiche `False`.
    explanation: "`assert` est silencieux quand la condition est vraie et lève une `AssertionError` quand elle est fausse."
    difficulty: facile
  - type: multiple
    prompt: Quels cas de test sont pertinents pour une fonction `est_bissextile(annee)` ?
    choices:
      - text: Une année multiple de 4 ordinaire (2024)
        correct: true
      - text: Une année multiple de 100 mais pas de 400 (1900)
        correct: true
      - text: Plusieurs années ordinaires toutes semblables (2021, 2022, 2023)
        feedback: Utile une fois, redondant ensuite ; il vaut mieux varier les situations.
      - text: Une année multiple de 400 (2000)
        correct: true
    explanation: Un bon jeu de tests couvre le cas nominal et les cas limites ou pièges (les règles de 100 et 400). Répéter des cas identiques n'apporte rien.
    difficulty: difficile
````

:::remember À retenir
- Les variables créées dans une fonction (paramètres inclus) sont **locales** ; elles disparaissent à la fin de l'appel.
- Préférez passer des paramètres et renvoyer un résultat plutôt que modifier une variable globale.
- `assert condition, "message"` vérifie un comportement et signale précisément l'échec.
- Un bon jeu de tests couvre cas nominal, cas limites et cas pièges ; écrire les tests d'abord clarifie le but.

Faites maintenant le point sur ce module avec le quiz de synthèse.
:::
