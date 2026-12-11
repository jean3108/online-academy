---
title: Types de données, expressions et saisie
summary: Distinguer entiers, décimaux, texte et booléens, calculer, convertir et dialoguer avec l'utilisateur.
duration: 30
kind: lesson
---

« 3 + 4 » donne 7, mais « "3" + "4" » donne... « 34 ». Surprenant ? Pour un ordinateur, le nombre 3 et le texte « 3 » sont deux choses très différentes. Savoir de quelle sorte de donnée on parle est la clé pour comprendre la moitié des erreurs que vous croiserez.

À la fin de cette leçon, vous saurez :

- reconnaître les types `int`, `float`, `str` et `bool` ;
- écrire des expressions arithmétiques en respectant les priorités ;
- convertir une valeur d'un type à l'autre ;
- lire une saisie de l'utilisateur et afficher un résultat bien formaté.

## Chaque valeur a un type

:::definition Type
Le **type** d'une valeur détermine ce qu'on peut en faire. On peut additionner deux nombres, mettre un texte en majuscules, mais pas l'inverse. La fonction `type(...)` indique le type d'une valeur.
:::

| Type | Signification | Exemples |
| --- | --- | --- |
| `int` | nombre entier | `42`, `-7`, `0` |
| `float` | nombre décimal (avec un point) | `3.14`, `-0.5`, `2.0` |
| `str` | chaîne de caractères | `"bonjour"`, `'Léa'`, `"42"` |
| `bool` | booléen : vrai ou faux | `True`, `False` |

```python run
print(type(42))
print(type(3.14))
print(type("42"))
print(type(True))
print(type(2.0))
```

Notez que `2.0` est un `float` (à cause du point) et que `"42"` est un `str` (à cause des guillemets), même si cela ressemble à un nombre.

## Calculer avec des expressions

Une **expression** est un morceau de code qui produit une valeur : `6 * 7`, `prix + 2`, `age >= 18`. Python respecte les priorités usuelles : puissances, puis multiplications et divisions, puis additions et soustractions. Les parenthèses permettent de forcer l'ordre.

| Opérateur | Rôle | Exemple | Résultat |
| --- | --- | --- | --- |
| `+` `-` `*` | addition, soustraction, multiplication | `7 * 3` | `21` |
| `/` | division (toujours un `float`) | `7 / 2` | `3.5` |
| `//` | division entière | `7 // 2` | `3` |
| `%` | reste de la division (modulo) | `7 % 2` | `1` |
| `**` | puissance | `2 ** 10` | `1024` |

```python run
print(7 / 2, 7 // 2, 7 % 2)
print(2 + 3 * 4)
print((2 + 3) * 4)
print(2 ** 10)
print(10 / 2)
```

L'opérateur `%` est étonnamment utile : `n % 2 == 0` teste si `n` est pair, et `minutes % 60` donne les minutes restantes après avoir retiré les heures pleines.

:::warning Les décimaux ne sont pas exacts
Les nombres à virgule sont stockés en binaire : `0.1 + 0.2` donne `0.30000000000000004`. Ne comparez donc jamais deux `float` avec `==`, et pour la monnaie comptez en centimes avec des entiers.
:::

```python run
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
print(0.1 + 0.2 == 0.3)                  # False !
print(abs((0.1 + 0.2) - 0.3) < 1e-9)     # True : on compare avec une tolérance
```

Pour tester l'égalité de deux décimaux, on vérifie donc que leur écart est minuscule. Les fonctions natives `abs` (valeur absolue), `round`, `min` et `max` sont de précieuses alliées pour ces calculs.

## Convertir d'un type à l'autre

Que se passe-t-il si l'on mélange texte et nombre ? Python refuse de deviner.

```python run
print("3" + "4")        # concaténation de deux textes
print(3 + 4)            # addition de deux nombres
print("Age : " + 17)    # TypeError : on ne peut pas coller un texte et un entier
```

Les fonctions `int()`, `float()` et `str()` convertissent explicitement une valeur.

```python run
age = int("17")          # "17" -> 17
prix = float("4.50")     # "4.50" -> 4.5
texte = str(2024)        # 2024 -> "2024"
print(age + 1, prix * 2, "Année " + texte)
print(int(3.99))         # int() tronque : 3, il n'arrondit pas
```

:::tip Quand convertir ?
Convertissez dès l'arrivée d'une donnée venant de l'extérieur (saisie, fichier). Ensuite, travaillez avec les bons types dans tout le programme.
:::

## Dialoguer avec l'utilisateur

La fonction `input()` affiche une question, attend que l'utilisateur tape une réponse et la renvoie. **Cette réponse est toujours un `str`**, même si l'utilisateur tape un nombre.

```python
# À exécuter dans un terminal ou un éditeur Python sur votre machine
nom = input("Votre prénom ? ")
annee_naissance = int(input("Votre année de naissance ? "))
age = 2025 - annee_naissance
print(f"Bonjour {nom}, vous avez environ {age} ans.")
```

Dans la page, nous remplaçons `input` par des valeurs écrites en dur pour que vous puissiez exécuter l'exemple. Les **f-strings** (chaînes préfixées par `f`) insèrent le contenu de variables et d'expressions entre accolades ; le suffixe `:.2f` fixe deux décimales.

```python run
nom = "Inès"
annee_naissance = int("2006")   # input() renverrait le texte "2006"
age = 2025 - annee_naissance
prix = 12.5
print(f"Bonjour {nom}, vous avez environ {age} ans.")
print(f"Un billet coûte {prix:.2f} €, soit {prix * 3:.2f} € pour 3.")
```

:::example Un reste utile
Convertir 135 minutes en heures et minutes : `135 // 60` donne 2 heures, `135 % 60` donne 15 minutes. Le programme affiche « 2 h 15 ».
:::

## Mettre à jour une variable

Modifier une variable à partir de sa valeur actuelle est si fréquent que Python propose des raccourcis : `x += 2` équivaut à `x = x + 2`, et de même pour `-=`, `*=`, `/=`, `//=`, `%=` et `**=`.

```python run
x = 5
x += 2        # 7
x *= 3        # 21
print(x)
print(abs(-7), round(2.567, 1), min(3, 1, 2), max(3, 1, 2))
```

## Trois erreurs qui reviennent tout le temps

Premier piège : oublier de convertir une saisie. `age = input("Âge ? ")` donne un texte, et `age + 1` provoque une `TypeError`. Deuxième piège : croire que `int()` arrondit. Il se contente de supprimer la partie décimale, donc `int(-2.7)` vaut `-2` et non `-3`. Troisième piège : mélanger `/` et `//` sans y penser. Quand vous voulez un nombre de paquets entiers, de pages ou de minutes, pensez à la division entière ; quand vous voulez une moyenne, à la division décimale.

Une bonne habitude consiste à **afficher le type** d'une valeur dont vous doutez : `print(type(valeur))` coûte une seconde et évite dix minutes de recherche. Retenez aussi qu'on peut écrire de grands nombres lisiblement avec des tirets bas : `1_000_000` vaut un million.

## Pratiquons

```exercise
title: Âge de l'année suivante
language: python
instructions: |-
  La variable `age_texte` contient l'âge saisi par un utilisateur, sous forme de **texte**.

  Créez la variable `age_suivant` : un **entier** égal à l'âge de l'utilisateur augmenté de 1.
starter: |-
  age_texte = "17"

  # À compléter
  age_suivant = None
solution: |-
  age_texte = "17"

  age_suivant = int(age_texte) + 1
tests: |-
  assert age_suivant == 18
  assert type(age_suivant) is int
  assert age_texte == "17"
hints:
  - Le texte doit d'abord être converti en nombre.
  - "`int(age_texte)` donne un entier sur lequel on peut calculer."
  - "`age_suivant = int(age_texte) + 1`"
```

```exercise
title: Moyenne de trois notes
language: python
instructions: |-
  Trois notes sont déjà définies. Calculez leur moyenne dans une variable `moyenne`, puis créez `message`, un texte de la forme `"Moyenne : 12.00"` (deux décimales).
starter: |-
  note1 = 12
  note2 = 15
  note3 = 9

  # À compléter
  moyenne = 0
  message = ""
solution: |-
  note1 = 12
  note2 = 15
  note3 = 9

  moyenne = (note1 + note2 + note3) / 3
  message = f"Moyenne : {moyenne:.2f}"
tests: |-
  assert moyenne == 12
  assert message == "Moyenne : 12.00"
hints:
  - "Attention aux priorités : il faut additionner avant de diviser."
  - Utilisez des parenthèses autour de la somme.
  - "Pour le message, une f-string avec `{moyenne:.2f}`."
```

```match
title: Valeur et type
instructions: Associez chaque expression à son type.
pairs:
  - ["3.0", "float"]
  - ['"3"', "str"]
  - ["3 > 2", "bool"]
  - ["7 // 2", "int"]
  - ["7 / 7", "float"]
```

## Quiz de fin de leçon

````quiz
title: Quiz — Types et expressions
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: short
    prompt: |-
      Qu'affiche `print(17 % 5)` ?
    answers:
      - "2"
    placeholder: Un nombre
    explanation: "`17 = 3 × 5 + 2` : le reste de la division de 17 par 5 vaut 2. L'opérateur `//` aurait donné le quotient (3)."
    difficulty: facile
  - type: single
    prompt: |-
      Quel est le type de `10 / 2` ?
    choices:
      - text: "`int`, car 10 et 2 sont des entiers"
        feedback: C'est l'erreur classique. L'opérateur `/` produit toujours un float.
      - text: "`float`"
        correct: true
      - text: "`str`"
    explanation: "L'opérateur `/` renvoie toujours un `float` : `10 / 2` vaut `5.0`. Pour un résultat entier, utilisez `//`."
    difficulty: moyen
  - type: single
    prompt: |-
      Que produit ce code ?

      ```python
      a = input("Un nombre ? ")   # l'utilisateur tape 4
      print(a + a)
      ```
    choices:
      - text: "`8`"
      - text: "`44`"
        correct: true
      - text: Une erreur
    explanation: "`input()` renvoie toujours un texte : `\"4\" + \"4\"` est une concaténation qui donne `\"44\"`. Il fallait écrire `int(input(...))`."
    difficulty: moyen
  - type: truefalse
    prompt: "`int(3.99)` renvoie 4, car 3.99 est plus proche de 4."
    answer: false
    explanation: "`int()` **tronque** la partie décimale : le résultat est 3. Pour arrondir, on utilise `round()`."
    difficulty: moyen
  - type: numeric
    prompt: Que vaut `2 + 3 * 4 ** 2` ?
    answer: 50
    tolerance: 0
    explanation: "Priorités : puissance (`4 ** 2 = 16`), puis multiplication (`3 * 16 = 48`), puis addition (`2 + 48 = 50`)."
    difficulty: difficile
````

:::remember À retenir
- Les types de base sont `int`, `float`, `str` et `bool` ; `type(x)` donne le type de `x`.
- `/` donne toujours un `float`, `//` le quotient entier, `%` le reste ; les parenthèses forcent les priorités.
- `int()`, `float()` et `str()` convertissent explicitement ; Python ne mélange pas texte et nombres.
- `input()` renvoie **toujours** du texte : convertissez-le.
- Une f-string (`f"... {valeur} ..."`) est la façon la plus lisible de formater un affichage.

Votre programme sait maintenant calculer ; dans la leçon suivante, il apprendra à **décider**.
:::
