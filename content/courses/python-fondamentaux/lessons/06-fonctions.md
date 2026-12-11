---
title: Écrire ses propres fonctions
summary: Regrouper des instructions sous un nom, leur passer des paramètres et en récupérer un résultat avec return.
duration: 35
kind: lesson
---

Vous avez déjà utilisé des fonctions toutes faites : `print`, `int`, `range`, `type`. Chacune a un nom, reçoit des valeurs, fait un travail et parfois renvoie un résultat. Le vrai déclic, c'est de pouvoir écrire **les vôtres** : au lieu de copier-coller dix fois le même code, vous le rangez une fois sous un nom et vous l'appelez où vous voulez.

À la fin de cette leçon, vous saurez :

- définir une fonction avec `def`, des paramètres et `return` ;
- distinguer **afficher** (`print`) et **renvoyer** (`return`) ;
- utiliser des valeurs par défaut et des arguments nommés ;
- documenter une fonction avec une docstring.

## Définir et appeler une fonction

On définit une fonction avec le mot-clé `def`, un nom, des parenthèses contenant les **paramètres**, des deux-points, puis un bloc indenté : le **corps**.

```python run
def saluer(prenom):
    print("Bonjour", prenom, "!")

saluer("Camille")
saluer("Yanis")
```

:::definition Paramètre et argument
Un **paramètre** est le nom, dans la définition, de la valeur attendue (`prenom`). Un **argument** est la valeur réellement fournie à l'appel (`"Camille"`). Définir une fonction ne l'exécute pas : le corps ne s'exécute qu'à chaque **appel**.
:::

Une fonction peut recevoir plusieurs paramètres, séparés par des virgules. Ils sont associés aux arguments **dans l'ordre**.

```python run
def aire_rectangle(longueur, largeur):
    print("Aire :", longueur * largeur)

aire_rectangle(5, 3)
aire_rectangle(2.5, 4)
```

## Renvoyer un résultat avec return

Ici, `aire_rectangle` affiche l'aire mais ne la **donne** pas au reste du programme : on ne peut pas s'en servir pour un autre calcul. Pour cela, il faut `return`.

```python run
def aire_rectangle(longueur, largeur):
    return longueur * largeur

a = aire_rectangle(5, 3)
print("Aire :", a)
print("Aire doublée :", 2 * aire_rectangle(5, 3))
```

`return` fait deux choses : il **renvoie** la valeur à l'endroit de l'appel et il **termine** la fonction immédiatement. Les lignes situées après un `return` ne sont jamais exécutées.

:::warning print n'est pas return
`print` envoie du texte à l'écran, pour un humain. `return` transmet une valeur au programme, pour la suite du calcul. Une fonction sans `return` renvoie automatiquement `None` (« rien ») : `x = saluer("Léa")` met `None` dans `x`. C'est la confusion la plus répandue chez les débutants.
:::

```python run
def double_affiche(n):
    print(n * 2)

def double_renvoie(n):
    return n * 2

r1 = double_affiche(4)
r2 = double_renvoie(4)
print(r1, r2)
```

Une fonction peut aussi renvoyer **plusieurs valeurs** séparées par des virgules : Python les regroupe dans un tuple, que l'on peut « déballer » à l'appel.

```python run
def min_et_max(a, b):
    if a < b:
        return a, b
    return b, a

petit, grand = min_et_max(9, 4)
print(petit, grand)
```

## Valeurs par défaut et arguments nommés

Un paramètre peut recevoir une **valeur par défaut** : s'il est omis à l'appel, cette valeur est utilisée. À l'appel, on peut aussi nommer les arguments, ce qui rend le code plus lisible et indépendant de l'ordre.

```python run
def formule(nom, politesse="Bonjour", ponctuation="!"):
    return f"{politesse} {nom}{ponctuation}"

print(formule("Inès"))
print(formule("Inès", "Salut"))
print(formule("Inès", ponctuation="."))
print(formule(politesse="Bonsoir", nom="Inès"))
```

:::tip Écrivez de petites fonctions
Une bonne fonction fait **une seule chose** et porte un nom qui la décrit (`calculer_tva`, `est_majeur`). Si vous avez du mal à la nommer, c'est qu'elle en fait trop. Préférez des verbes d'action, ou des noms commençant par `est_` pour les fonctions qui renvoient un booléen.
:::

## Documenter avec une docstring

La première ligne d'un corps de fonction peut être une chaîne entre triples guillemets : la **docstring**. Elle décrit ce que fait la fonction ; la commande `help(...)` l'affiche.

```python run
def tva(prix_ht, taux=0.20):
    """Renvoie le montant de TVA pour un prix hors taxes."""
    return prix_ht * taux

print(tva(100))
print(tva(100, 0.055))
print(tva.__doc__)
```

## Faire appeler une fonction par une autre

Une fonction peut en appeler une autre : c'est ainsi que l'on construit un programme complexe à partir de briques simples. Chaque brique reste petite, nommée et testable.

```python run
def est_majeur(age):
    return age >= 18

def a_un_billet(client):
    return client["billet"]

def peut_entrer(client):
    return est_majeur(client["age"]) and a_un_billet(client)

print(peut_entrer({"age": 20, "billet": True}))
print(peut_entrer({"age": 15, "billet": True}))
```

Ici `client` est un dictionnaire, une structure que vous étudierez dans le module 3 : retenez simplement que `peut_entrer` se lit comme une phrase grâce aux fonctions qu'elle appelle.

## Pourquoi découper en fonctions ?

Une fonction apporte trois bénéfices. D'abord la **réutilisation** : un code écrit une fois s'appelle partout. Ensuite la **lisibilité** : `if est_majeur(age) and a_un_billet(client):` se lit comme une phrase, alors que dix lignes de calculs dispersées obligent à tout déchiffrer. Enfin la **testabilité** : une petite fonction se vérifie isolément avec quelques `assert`, ce qui est impossible pour un bloc de code collé au milieu d'un programme.

Un bon réflexe pour concevoir une fonction : écrivez d'abord son **nom**, ses **paramètres** et sa **docstring**, puis un exemple d'appel avec le résultat attendu, et seulement ensuite le corps. Si vous hésitez sur ce qu'elle doit renvoyer, c'est que la fonction n'est pas encore bien définie.

## Pratiquons

```exercise
title: Une fonction pour tester la parité
language: python
instructions: |-
  Écrivez une fonction `est_pair(n)` qui **renvoie** `True` si l'entier `n` est pair et `False` sinon.

  Exemple : `est_pair(10)` renvoie `True` ; `est_pair(7)` renvoie `False`.
starter: |-
  def est_pair(n):
      # À compléter
      pass
solution: |-
  def est_pair(n):
      return n % 2 == 0
tests: |-
  assert est_pair(10) is True
  assert est_pair(7) is False
  assert est_pair(0) is True
  assert est_pair(-4) is True
hints:
  - Un nombre est pair si le reste de sa division par 2 vaut 0.
  - "L'expression `n % 2 == 0` vaut déjà `True` ou `False`."
  - "`return n % 2 == 0`"
```

```exercise
title: La fonction tarif
language: python
instructions: |-
  Reprenez la grille du musée : **gratuit** pour moins de 6 ans, **reduit** de 6 à 17 ans, **normal** de 18 à 64 ans, **senior** à partir de 65 ans.

  Écrivez une fonction `tarif(age)` qui **renvoie** le bon texte (`"gratuit"`, `"reduit"`, `"normal"` ou `"senior"`).
starter: |-
  def tarif(age):
      # À compléter
      pass
solution: |-
  def tarif(age):
      if age < 6:
          return "gratuit"
      elif age < 18:
          return "reduit"
      elif age < 65:
          return "normal"
      return "senior"
tests: |-
  assert tarif(3) == "gratuit"
  assert tarif(6) == "reduit"
  assert tarif(17) == "reduit"
  assert tarif(18) == "normal"
  assert tarif(64) == "normal"
  assert tarif(65) == "senior"
hints:
  - Reprenez votre structure if / elif / else en remplaçant l'affectation par un `return`.
  - Testez les valeurs frontières 6, 18 et 65.
  - Un `return` termine la fonction, vous n'avez donc pas besoin de `else` après le dernier `elif`.
```

```exercise
title: Une valeur par défaut
language: python
instructions: |-
  Écrivez une fonction `prix_ttc(prix_ht, taux=0.20)` qui renvoie le prix toutes taxes comprises, c'est-à-dire `prix_ht * (1 + taux)`.

  Exemple : `prix_ttc(100)` renvoie `120.0` ; `prix_ttc(100, 0.10)` renvoie `110.0`.
starter: |-
  def prix_ttc(prix_ht):
      # À compléter : ajoutez le paramètre taux avec sa valeur par défaut
      pass
solution: |-
  def prix_ttc(prix_ht, taux=0.20):
      return prix_ht * (1 + taux)
tests: |-
  assert round(prix_ttc(100), 2) == 120.0
  assert round(prix_ttc(100, 0.10), 2) == 110.0
  assert round(prix_ttc(50, taux=0), 2) == 50.0
hints:
  - La valeur par défaut se note `taux=0.20` dans la liste de paramètres.
  - Le prix TTC est `prix_ht * (1 + taux)`.
  - N'affichez rien, renvoyez le résultat avec `return`.
```

```flashcards
title: Vocabulaire des fonctions
cards:
  - front: Paramètre
    back: Le nom donné, dans la définition de la fonction, à une valeur attendue.
  - front: Argument
    back: La valeur concrète fournie lors de l'appel de la fonction.
  - front: return
    back: Renvoie une valeur à l'appelant et termine immédiatement la fonction.
  - front: None
    back: La valeur « rien » renvoyée par une fonction sans return.
  - front: Valeur par défaut
    back: Valeur utilisée quand l'argument est omis à l'appel (`taux=0.20`).
  - front: Docstring
    back: Chaîne entre triples guillemets, en première ligne d'une fonction, qui la documente.
```

## Quiz de fin de leçon

````quiz
title: Quiz — Fonctions
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      def triple(x):
          x * 3

      print(triple(4))
      ```
    choices:
      - text: "`12`"
        feedback: Sans `return`, la valeur calculée est perdue.
      - text: "`None`"
        correct: true
      - text: "`x * 3`"
      - text: Une erreur
    explanation: La fonction calcule `x * 3` mais ne le renvoie pas ; elle renvoie donc `None`, que `print` affiche.
    difficulty: moyen
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      def f(a, b=10):
          return a + b

      print(f(1), f(1, 2))
      ```
    choices:
      - text: "`11 3`"
        correct: true
      - text: "`1 2`"
      - text: "`11 11`"
        feedback: La valeur par défaut n'est utilisée que si l'argument est omis.
    explanation: "Au premier appel, `b` vaut 10 (défaut) ; au second, l'argument 2 remplace le défaut."
    difficulty: moyen
  - type: truefalse
    prompt: Les instructions écrites après un `return` dans une fonction sont tout de même exécutées.
    answer: false
    explanation: "`return` termine immédiatement la fonction : les lignes qui le suivent dans le même bloc ne sont jamais atteintes."
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre ce qui se passe lors de `r = carre(3)`.
    items:
      - L'argument 3 est associé au paramètre
      - Le corps de la fonction s'exécute
      - "`return` renvoie la valeur"
      - La valeur renvoyée est rangée dans `r`
    explanation: L'appel associe d'abord arguments et paramètres, exécute le corps, puis renvoie la valeur à l'endroit de l'appel où elle est affectée.
    difficulty: moyen
  - type: short
    prompt: |-
      Quel mot-clé permet de définir une fonction en Python ?
    answers:
      - def
    placeholder: Un mot-clé
    explanation: "`def` introduit la définition d'une fonction ; `return` sert à renvoyer une valeur."
    difficulty: facile
````

:::remember À retenir
- `def nom(parametres):` définit une fonction ; le corps s'exécute à chaque appel.
- `return` renvoie une valeur **et** termine la fonction ; sans `return`, la fonction renvoie `None`.
- `print` est destiné à l'humain, `return` au programme.
- Valeurs par défaut et arguments nommés rendent les appels plus lisibles ; une docstring documente la fonction.

Reste une question : que se passe-t-il pour les variables créées **dans** une fonction ? C'est la notion de portée, que nous voyons avec les premiers tests.
:::
