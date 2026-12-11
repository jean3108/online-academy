---
title: Votre premier programme Python
summary: Afficher du texte, mémoriser des valeurs dans des variables et lire un message d'erreur.
duration: 25
kind: lesson
preview: true
---

Un ordinateur sait exécuter des milliards d'opérations par seconde, mais il ne devine rien : il faut lui dire, très précisément et dans l'ordre, ce qu'il doit faire. Cette liste d'instructions s'appelle un **programme**. Aujourd'hui, vous écrivez le vôtre, et vous allez même provoquer volontairement des erreurs pour apprendre à ne plus en avoir peur.

À la fin de cette leçon, vous saurez :

- afficher du texte et des résultats avec `print` ;
- créer des variables et leur donner un nom lisible ;
- ajouter des commentaires et lire un message d'erreur simple.

## Dire bonjour à l'ordinateur

Un programme Python est un fichier texte contenant des **instructions**. L'interpréteur Python les lit de haut en bas et exécute chacune à son tour. L'instruction la plus utile pour débuter est `print`, qui affiche quelque chose à l'écran.

:::definition Instruction et fonction
Une **instruction** est un ordre donné à l'ordinateur (une ligne de code). `print(...)` est un **appel de fonction** : on écrit le nom de la fonction, puis, entre parenthèses, ce qu'on lui donne (ses **arguments**).
:::

Lancez ce premier programme, puis modifiez le texte et relancez-le.

```python run
print("Bonjour, monde !")
print("Je programme en Python.")
print(2024)
print(6 * 7)
```

Observez trois choses. Le texte est entouré de guillemets : on parle de **chaîne de caractères**. Les nombres, eux, s'écrivent sans guillemets. Enfin, `print(6 * 7)` affiche `42` : Python **calcule** l'expression avant de l'afficher.

:::tip Les commentaires
Tout ce qui suit un `#` sur une ligne est ignoré par Python. Servez-vous-en pour expliquer le *pourquoi* de votre code, pas pour répéter ce que la ligne fait déjà.
:::

```python run
# Ceci est un commentaire : Python l'ignore
print("Ligne 1")  # un commentaire peut aussi suivre une instruction
print("Ligne 2")
```

Par défaut, `print` sépare ses arguments par une espace et termine par un retour à la ligne. Deux options nommées changent ce comportement : `sep` (le séparateur) et `end` (ce qui est écrit à la fin).

```python run
print("a", "b", "c", sep="-")        # a-b-c
print("Chargement", end="...")       # pas de retour à la ligne
print(" terminé")
```

## Mémoriser avec des variables

Afficher une valeur, c'est bien. La garder pour s'en resservir, c'est mieux. Une **variable** est un nom associé à une valeur en mémoire. On la crée avec le signe `=`, qu'on appelle l'**affectation**.

```python run
prenom = "Camille"
age = 17
print(prenom)
print(age)

age = 18          # on peut changer la valeur d'une variable
print(prenom, "a maintenant", age, "ans")
```

Le signe `=` ne signifie pas « égal » comme en mathématiques. L'instruction `age = 18` se lit : « `age` reçoit la valeur 18 ». L'ancienne valeur est simplement remplacée.

Une variable peut aussi servir à son propre calcul. Que fait ce programme ?

```python run
points = 10
points = points + 5
print(points)
```

Python évalue d'abord le côté droit (`points + 5`, soit `15`), puis range le résultat dans `points`. Cette écriture est si courante qu'il existe un raccourci : `points += 5`.

:::warning Les noms de variables
Un nom contient des lettres, des chiffres et des tirets bas, mais **ne commence jamais par un chiffre** et ne contient ni espace ni tiret. Python distingue majuscules et minuscules : `Age` et `age` sont deux variables différentes. Préférez des noms en minuscules séparés par des tirets bas : `nombre_eleves`, `prix_ttc`.
:::

```fill
title: Compléter l'affectation
instructions: Complétez le programme pour qu'il affiche « Bienvenue Léa ».
code: true
language: python
text: |-
  nom = {{"Léa"|'Léa'}}
  {{print}}("Bienvenue", nom)
```

## Lire un message d'erreur

Tout le monde fait des erreurs, les développeurs expérimentés comme les autres. Ce qui change, c'est la façon de les lire. Python vous dit **ce qui s'est passé** et **où**. Provoquons-en deux, volontairement. Exécutez ce code.

```python run
print("Début du programme")
print(message)
print("Cette ligne ne sera jamais atteinte")
```

La première ligne s'affiche, puis le programme s'arrête avec un `NameError: name 'message' is not defined`. Traduction : « je ne connais aucune variable nommée `message` ». Il manque une affectation avant l'appel. Autre erreur classique, cette fois sur la forme :

```python run
print("Il manque une parenthèse"
```

Python signale une `SyntaxError` : le code est mal écrit, il ne peut même pas démarrer.

:::remember Lire une erreur
Lisez le message **de bas en haut**. La dernière ligne donne le type d'erreur et sa cause (`NameError`, `SyntaxError`, `TypeError`…). Les lignes au-dessus indiquent le fichier et le numéro de ligne concernés.
:::

Les deux erreurs les plus fréquentes chez les débutants sont une faute de frappe dans un nom de variable et un guillemet ou une parenthèse oubliés.

Gardez aussi en tête une règle de fonctionnement : Python exécute le code **de haut en bas**. Une variable doit donc être créée *avant* la ligne qui s'en sert. Quand un programme plante, ne cherchez pas la faute dans tout le fichier : la dernière ligne du message désigne le type d'erreur, et la ligne juste au-dessus indique l'instruction fautive. Prenez l'habitude de lire ce message calmement, mot à mot, avant de modifier quoi que ce soit.

## Pratiquons

```exercise
title: Calculer un total
language: python
instructions: |-
  Un client achète 3 cahiers à 4 € l'un. Les variables `prix_unitaire` et `quantite` sont déjà définies.

  Créez une variable `total` qui contient le prix total de l'achat, calculé à partir des deux autres variables (pas en écrivant `12` directement).
starter: |-
  prix_unitaire = 4
  quantite = 3

  # À compléter : calculez le total
  total = 0
solution: |-
  prix_unitaire = 4
  quantite = 3

  total = prix_unitaire * quantite
tests: |-
  assert total == 12
  assert prix_unitaire == 4 and quantite == 3
hints:
  - La multiplication s'écrit avec le signe `*`.
  - Le total est le prix d'un cahier multiplié par le nombre de cahiers.
  - "`total = prix_unitaire * quantite`"
```

```parsons
title: Un programme dans le bon ordre
instructions: Remettez ces lignes dans l'ordre pour afficher « Léa a 20 ans ».
language: python
lines:
  - nom = "Léa"
  - age = 20
  - print(nom, "a", age, "ans")
distractors:
  - print(nom, "a", age, "ans"
```

```flashcards
title: Vocabulaire de la leçon
cards:
  - front: Instruction
    back: Un ordre donné à l'ordinateur, généralement une ligne de code.
  - front: Variable
    back: Un nom associé à une valeur en mémoire.
  - front: Affectation
    back: L'opération `nom = valeur` qui range une valeur dans une variable.
  - front: Chaîne de caractères
    back: Du texte, écrit entre guillemets (`"bonjour"`).
  - front: Commentaire
    back: Un texte précédé de `#`, ignoré par Python et destiné aux lecteurs du code.
  - front: SyntaxError
    back: Erreur levée quand le code est mal écrit (parenthèse ou guillemet oublié, par exemple).
```

## Quiz de fin de leçon

````quiz
title: Quiz — Premier programme
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      x = 4
      x = x + 3
      print(x)
      ```
    choices:
      - text: "`4`"
      - text: "`7`"
        correct: true
      - text: "`x + 3`"
      - text: Une erreur, car `x = x + 3` est impossible en mathématiques.
        feedback: En programmation, `=` n'est pas une égalité mais une affectation.
    explanation: Python calcule d'abord `x + 3` (soit 7) puis range le résultat dans `x`. Ce n'est pas une équation, c'est une affectation.
    difficulty: facile
  - type: truefalse
    prompt: Les lignes de code d'un programme Python sont exécutées de haut en bas, dans l'ordre où elles sont écrites.
    answer: true
    explanation: L'interpréteur lit les instructions séquentiellement. Nous verrons plus tard comment modifier cet ordre avec les conditions, boucles et fonctions.
    difficulty: facile
  - type: single
    prompt: |-
      Quel message d'erreur obtient-on avec ce code ?

      ```python
      print(resultat)
      ```
    choices:
      - text: "`SyntaxError`"
        feedback: La syntaxe est correcte, c'est le nom qui est inconnu.
      - text: "`NameError`"
        correct: true
      - text: "`ZeroDivisionError`"
    explanation: La variable `resultat` n'a jamais été créée, Python lève donc une `NameError`. Une `SyntaxError` concernerait une phrase mal écrite.
    difficulty: moyen
  - type: multiple
    prompt: Parmi ces noms, lesquels sont des noms de variables valides ?
    choices:
      - text: "`nombre_eleves`"
        correct: true
      - text: "`1er_prix`"
        feedback: Un nom ne peut pas commencer par un chiffre.
      - text: "`prix_ttc`"
        correct: true
      - text: "`prix ttc`"
        feedback: Les espaces sont interdits dans un nom.
    explanation: Seuls les lettres, chiffres et tirets bas sont autorisés, et le premier caractère ne peut pas être un chiffre.
    difficulty: moyen
````

:::remember À retenir
- Un programme est une suite d'instructions exécutées de haut en bas.
- `print(...)` affiche une valeur ; le texte s'écrit entre guillemets.
- Une variable est un nom associé à une valeur ; `=` est une **affectation**, pas une égalité.
- Un message d'erreur se lit de bas en haut : type d'erreur, puis ligne concernée.
- Les commentaires (`#`) expliquent le pourquoi du code.

Dans la leçon suivante, vous découvrirez les types de données (nombres, texte, booléens) et vous ferez dialoguer votre programme avec l'utilisateur.
:::
