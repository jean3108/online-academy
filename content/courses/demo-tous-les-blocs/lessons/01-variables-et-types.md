---
title: Variables et types de données
summary: Stocker des valeurs, comprendre les types et manipuler du texte et des nombres.
duration: 25
kind: lesson
preview: true
---

Imaginez une boîte étiquetée « âge » dans laquelle vous rangez le nombre 17. Plus tard, vous la rouvrez, vous y mettez 18, et le reste du programme s'en sert sans rien savoir de son contenu précédent. C'est exactement ce qu'est une **variable** : un nom qui désigne une valeur gardée en mémoire.

À la fin de cette leçon, vous saurez :

- créer une variable et lui donner un nom lisible ;
- reconnaître les types `int`, `float`, `str` et `bool` ;
- afficher et formater un résultat avec `print` et les f-strings.

## Créer une variable

En Python, on crée une variable en lui affectant une valeur avec le signe `=`. Il n'y a rien à déclarer avant : le type est déduit de la valeur.

:::definition Variable
Une **variable** est un nom associé à une valeur en mémoire. L'affectation `age = 17` se lit « `age` reçoit la valeur 17 », et non « `age` est égal à 17 » : le signe `=` n'est pas une égalité mathématique.
:::

Essayez par vous-même : modifiez les valeurs ci-dessous, puis relancez le code.

```python run
prenom = "Camille"
age = 17
taille = 1.68
est_etudiant = True

print(prenom, "a", age, "ans et mesure", taille, "m")
print(type(age), type(taille), type(prenom), type(est_etudiant))
```

Python distingue quatre types de base, que vous rencontrerez dans presque tous les programmes.

| Type | Exemple | Usage |
| --- | --- | --- |
| `int` | `42` | nombres entiers |
| `float` | `3.14` | nombres à virgule (notés avec un point) |
| `str` | `"bonjour"` | texte |
| `bool` | `True` | vrai ou faux |

:::tip Choisir de bons noms
Utilisez des noms en minuscules séparés par des tirets bas (`prix_ttc`, `nombre_eleves`). Un nom qui dit ce que contient la variable vaut mieux que n'importe quel commentaire.
:::

## Calculer et formater

Les opérateurs arithmétiques fonctionnent comme sur une calculatrice, avec quelques particularités : `/` donne toujours un `float`, `//` une division entière et `%` le reste de la division.

```python run
prix_ht = 49.90
tva = 0.20
prix_ttc = prix_ht * (1 + tva)

print(f"Prix TTC : {prix_ttc:.2f} €")
print(17 / 5, 17 // 5, 17 % 5)
```

Les **f-strings** (chaînes préfixées par `f`) insèrent des valeurs dans du texte entre accolades ; le suffixe `:.2f` arrondit à deux décimales.

:::warning Les erreurs de virgule flottante
`0.1 + 0.2` ne vaut pas exactement `0.3` en Python, comme dans la plupart des langages : les décimaux sont stockés en binaire. Pour de la monnaie, comptez en centimes (des entiers) ou utilisez le module `decimal`.
:::

```python
# Ce bloc n'est pas exécutable : c'est un simple exemple de code coloré.
nom = input("Votre nom ? ")
print("Bonjour", nom)
```

Voici le cheminement d'une valeur, de la saisie à l'affichage.

```mermaid
%% caption: Le trajet d'une valeur dans un programme Python
flowchart LR
  A[Saisie ou calcul] --> B[Affectation à une variable]
  B --> C[Utilisation dans une expression]
  C --> D[Affichage avec print]
```

```image
src: /globe.svg
alt: Un globe terrestre schématique, symbole d'un programme qui dialogue avec le monde
caption: Une variable est le lien entre votre programme et les données du monde.
```

:::example Dans la vraie vie
Un site de réservation stocke dans des variables le nom du client, le nombre de nuits et le prix par nuit. Le total à payer est simplement `nuits * prix_par_nuit`.
:::

---

## Pour s'entraîner

```flashcards
title: Vocabulaire de la leçon
cards:
  - front: Variable
    back: Un nom associé à une valeur en mémoire.
  - front: Affectation
    back: L'opération `nom = valeur` qui range une valeur dans une variable.
  - front: Type
    back: La nature d'une valeur (entier, décimal, texte, booléen) qui détermine ce qu'on peut en faire.
  - front: f-string
    back: Une chaîne préfixée par `f` qui insère des valeurs avec `{...}`.
```

```fill
title: Compléter le code
instructions: Complétez les trous pour afficher le double d'un nombre.
language: python
code: true
text: |-
  nombre = 21
  double = nombre {{*}} 2
  {{print}}(f"Le double de {nombre} est {double}")
```

:::remember
Une variable est un **nom** qui désigne une **valeur** ; le **type** de la valeur détermine les opérations possibles. Une f-string permet d'afficher proprement le résultat.
:::

```quiz
title: Quiz — Variables et types
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quel est le type de la valeur `3.0` en Python ?
    choices:
      - text: "`int`"
      - text: "`float`"
        correct: true
        feedback: Dès qu'il y a un point décimal, la valeur est un `float`, même si la partie décimale est nulle.
      - text: "`str`"
      - text: "`bool`"
    explanation: Le type dépend de l'écriture du littéral, pas de sa valeur mathématique.
    difficulty: facile
  - type: multiple
    prompt: Lesquels de ces noms de variables sont valides en Python ?
    choices:
      - text: "`prix_ttc`"
        correct: true
      - text: "`2eme_essai`"
        feedback: Un nom ne peut pas commencer par un chiffre.
      - text: "`_total`"
        correct: true
      - text: "`mon-age`"
        feedback: Le tiret est interprété comme une soustraction.
    explanation: Un nom commence par une lettre ou un tiret bas, puis contient lettres, chiffres et tirets bas.
  - type: truefalse
    prompt: L'instruction `x = 5` affirme que `x` est mathématiquement égal à 5 pour toujours.
    answer: false
    explanation: C'est une affectation, pas une égalité. On peut réaffecter `x` à tout moment.
  - type: numeric
    prompt: Que vaut `17 // 5` en Python ?
    answer: 3
    tolerance: 0
    explanation: "`//` est la division entière : 17 = 3 × 5 + 2."
```
