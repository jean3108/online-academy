---
title: "La bibliothèque standard : ne réinventez pas la roue"
summary: Importer des modules et utiliser math, random, datetime, collections, statistics et json.
duration: 30
kind: lesson
---

Calculer une racine carrée, tirer un nombre au hasard, connaître le nombre de jours entre deux dates, enregistrer des données au format JSON : personne n'écrit ces outils soi-même. Python est livré avec une immense **bibliothèque standard**, disponible sans rien installer. Savoir la parcourir et lire sa documentation est une compétence qui vous fera gagner un temps considérable.

À la fin de cette leçon, vous saurez :

- importer un module ou une fonction avec `import` et `from ... import` ;
- utiliser `math`, `random`, `datetime`, `statistics`, `collections` et `json` ;
- structurer un script avec `if __name__ == "__main__"` ;
- chercher une fonction dans la documentation officielle.

## Importer un module

Un **module** est un fichier de code Python réutilisable. On le rend disponible avec `import`, puis on accède à son contenu avec la notation pointée `module.nom`.

```python run
import math

print(math.sqrt(16))
print(math.pi)
print(math.floor(3.7), math.ceil(3.2))
print(math.gcd(12, 18))
```

Pour ne pas répéter le nom du module, on peut importer directement certains éléments, ou donner un alias.

```python run
from math import sqrt, pi
import statistics as st

print(sqrt(2))
print(round(pi, 4))
print(st.mean([10, 12, 14]), st.median([1, 9, 3]))
```

:::tip Préférez les imports explicites
`import math` ou `from math import sqrt` rendent clair d'où vient chaque nom. Évitez `from math import *` : il déverse des dizaines de noms dans votre programme et peut en écraser d'autres.
:::

## Hasard et dates

Le module `random` génère des valeurs pseudo-aléatoires. Fixer une **graine** (`seed`) rend le résultat reproductible, ce qui est précieux pour tester.

```python run
import random

random.seed(7)                          # graine fixée : résultats reproductibles
print(random.randint(1, 6))             # entier entre 1 et 6 inclus
print(random.choice(["pierre", "feuille", "ciseaux"]))
cartes = [1, 2, 3, 4, 5]
random.shuffle(cartes)                  # mélange en place
print(cartes)
print(random.sample(range(1, 50), 3))   # 3 valeurs distinctes
```

Le module `datetime` manipule dates et heures. La différence de deux dates donne une durée dont on lit `.days`.

```python run
from datetime import date, timedelta

noel = date(2025, 12, 25)
rentree = date(2025, 9, 1)
print((noel - rentree).days, "jours entre la rentrée et Noël")
print(rentree + timedelta(days=30))
print(noel.strftime("%d/%m/%Y"), noel.weekday())   # lundi = 0
print(date.fromisoformat("2026-01-15").year)
```

## Compter et sérialiser

`collections.Counter` est un dictionnaire spécialisé dans le comptage : il remplace la boucle `compte.get(x, 0) + 1` de la leçon sur les dictionnaires.

```python run
from collections import Counter

texte = "le chat et le chien et le chat"
compte = Counter(texte.split())
print(compte)
print(compte.most_common(2))
print(compte["chat"], compte["poisson"])   # 0 pour une clé absente
```

Le module `json` convertit des dictionnaires et des listes en texte JSON, format d'échange universel, et inversement.

```python run
import json

etudiant = {"nom": "Ada", "notes": [17, 15], "inscrit": True}
texte = json.dumps(etudiant, ensure_ascii=False)
print(texte)

relu = json.loads(texte)
print(relu["notes"][0], type(relu))
```

:::definition JSON
**JSON** (*JavaScript Object Notation*) est un format texte qui représente des dictionnaires, listes, chaînes, nombres et booléens. Il est lisible par les humains et compris par presque tous les langages : c'est le format le plus courant des échanges de données entre applications.
:::

Pour lire un CSV plus sérieusement que par un simple `split`, le module `csv` gère les guillemets et les virgules contenues dans les valeurs. `DictReader` renvoie chaque ligne sous forme de dictionnaire, en utilisant l'en-tête comme clés.

```python run
import csv

with open("catalogue.csv", "w", encoding="utf-8", newline="") as f:
    f.write('produit,prix\n"stylo, bleu",1.5\nrègle,2.0\n')

with open("catalogue.csv", encoding="utf-8", newline="") as f:
    for ligne in csv.DictReader(f):
        print(ligne["produit"], float(ligne["prix"]))
```

Notez que `"stylo, bleu"` contient une virgule sans être coupé en deux : c'est précisément ce que `split(",")` ne saurait pas faire.

## Un script réutilisable

Quand un fichier Python est **exécuté directement**, la variable spéciale `__name__` vaut `"__main__"` ; quand il est **importé** par un autre fichier, elle vaut le nom du module. On en profite pour séparer les fonctions réutilisables du code qui ne doit s'exécuter qu'en lançant le script.

```python
# fichier geometrie.py
import math

def aire_disque(rayon):
    """Renvoie l'aire d'un disque."""
    return math.pi * rayon ** 2

if __name__ == "__main__":
    # Ce bloc ne s'exécute que si on lance « python geometrie.py »
    print(aire_disque(2))
```

Un autre fichier peut alors faire `from geometrie import aire_disque` sans que le `print` ne se déclenche. Enfin, pour trouver une fonction, la **documentation officielle** (docs.python.org) et la commande `help(math.sqrt)` sont vos meilleurs alliés.

:::warning Ne nommez pas votre fichier comme un module
Si vous créez `random.py` ou `math.py`, Python importera **votre** fichier à la place du module standard, et vos programmes se mettront à échouer de façon mystérieuse. Choisissez des noms qui ne collisionnent pas avec la bibliothèque.
:::

## Explorer et installer d'autres modules

La bibliothèque standard contient bien plus que ce que nous avons vu : `os` et `pathlib` pour les fichiers et dossiers, `csv` pour les tableaux, `re` pour les expressions régulières, `argparse` pour les arguments de ligne de commande, `sqlite3` pour une base de données légère, `logging` pour les journaux. Dans un terminal, `dir(math)` liste le contenu d'un module et `help(math.sqrt)` affiche la documentation d'une fonction.

Pour aller au-delà, la communauté propose des centaines de milliers de paquets via `pip`, l'outil d'installation de Python (`pip install requests`, par exemple). Il est recommandé de les installer dans un **environnement virtuel** propre à chaque projet. Cela dépasse le cadre de ce cours, mais retenez la règle : avant de réécrire un outil, vérifiez qu'il n'existe pas déjà, bien testé, dans la bibliothèque standard.

## Pratiquons

```exercise
title: Résumé statistique
language: python
instructions: |-
  Écrivez `resume(notes)` qui renvoie un tuple `(moyenne, mediane, maximum)` d'une liste de nombres non vide. Utilisez le module `statistics` pour la moyenne et la médiane.
starter: |-
  import statistics

  def resume(notes):
      # À compléter
      pass
solution: |-
  import statistics

  def resume(notes):
      return statistics.mean(notes), statistics.median(notes), max(notes)
tests: |-
  assert resume([10, 12, 14]) == (12, 12, 14)
  assert resume([1, 9, 3, 5]) == (4.5, 4.0, 9)
  assert resume([7]) == (7, 7, 7)
hints:
  - "`statistics.mean` et `statistics.median` attendent une liste."
  - "Pour renvoyer plusieurs valeurs, séparez-les par des virgules : `return a, b, c`."
```

```exercise
title: Mot le plus fréquent
language: python
instructions: |-
  Écrivez `mot_frequent(texte)` qui renvoie le mot qui apparaît le plus souvent dans un texte (déjà en minuscules, mots séparés par des espaces). En cas d'égalité, renvoyez celui qui apparaît **en premier** dans le texte. Utilisez `collections.Counter`.
starter: |-
  from collections import Counter

  def mot_frequent(texte):
      # À compléter
      pass
solution: |-
  from collections import Counter

  def mot_frequent(texte):
      return Counter(texte.split()).most_common(1)[0][0]
tests: |-
  assert mot_frequent("le chat et le chien") == "le"
  assert mot_frequent("a b b a c") == "a"
  assert mot_frequent("seul") == "seul"
hints:
  - "`Counter(texte.split())` compte les mots."
  - "`most_common(1)` renvoie une liste d'un couple `(mot, effectif)`."
  - Les éléments à égalité sont renvoyés dans leur ordre d'apparition.
```

```exercise
title: Jours entre deux dates
language: python
instructions: |-
  Écrivez `jours_entre(debut, fin)` qui reçoit deux dates au format ISO (`"2025-09-01"`) et renvoie le nombre de jours qui les séparent.
starter: |-
  from datetime import date

  def jours_entre(debut, fin):
      # À compléter
      pass
solution: |-
  from datetime import date

  def jours_entre(debut, fin):
      return (date.fromisoformat(fin) - date.fromisoformat(debut)).days
tests: |-
  assert jours_entre("2025-09-01", "2025-09-02") == 1
  assert jours_entre("2025-12-25", "2025-12-25") == 0
  assert jours_entre("2024-02-28", "2024-03-01") == 2
  assert jours_entre("2025-12-25", "2025-09-01") == -115
hints:
  - "`date.fromisoformat(\"2025-09-01\")` convertit le texte en date."
  - Soustraire deux dates donne une durée (`timedelta`).
  - L'attribut `.days` de la durée donne le nombre de jours.
```

```match
title: Module et usage
instructions: Associez chaque module à son rôle.
pairs:
  - [math, "Fonctions mathématiques (racine, arrondis, pi)"]
  - [random, Nombres et choix pseudo-aléatoires]
  - [datetime, "Dates, heures et durées"]
  - [collections, Structures spécialisées comme Counter]
  - [json, Lecture et écriture de données au format JSON]
```

## Quiz de fin de leçon

````quiz
title: Quiz — Bibliothèque standard
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Après `import math`, comment appeler la racine carrée ?
    choices:
      - text: "`sqrt(9)`"
        feedback: Sans le préfixe `math.`, le nom `sqrt` n'est pas défini avec cette forme d'import.
      - text: "`math.sqrt(9)`"
        correct: true
      - text: "`math(sqrt, 9)`"
    explanation: Avec `import math`, on accède aux éléments du module par la notation pointée. `from math import sqrt` aurait permis d'écrire `sqrt(9)`.
    difficulty: facile
  - type: numeric
    prompt: |-
      Avec `from datetime import date`, que vaut `(date(2025, 3, 10) - date(2025, 3, 1)).days` ?
    answer: 9
    tolerance: 0
    explanation: Du 1er au 10 mars il y a 9 jours d'écart (le 10 moins le 1er).
    difficulty: facile
  - type: short
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      from collections import Counter
      c = Counter("abracadabra")
      print(c["a"], c["z"])
      ```
    answers:
      - "5 0"
    placeholder: Deux nombres séparés par un espace
    explanation: Le mot « abracadabra » contient cinq « a ». Un `Counter` renvoie 0 pour un élément absent, sans lever de `KeyError`.
    difficulty: moyen
  - type: truefalse
    prompt: Le bloc `if __name__ == "__main__":` s'exécute aussi quand un autre fichier importe ce module.
    answer: false
    explanation: Lors d'un import, `__name__` vaut le nom du module et non `"__main__"` ; le bloc est donc ignoré.
    difficulty: moyen
  - type: single
    prompt: Pourquoi appeler `random.seed(42)` avant des tirages ?
    choices:
      - text: Pour obtenir des tirages vraiment imprévisibles.
        feedback: C'est l'inverse, une graine fixe rend la suite de tirages reproductible.
      - text: Pour rendre la suite de valeurs reproductible, par exemple dans un test.
        correct: true
      - text: Pour accélérer le programme.
    explanation: Une graine identique produit la même suite pseudo-aléatoire, ce qui permet de rejouer ou de tester un programme.
    difficulty: moyen
````

:::remember À retenir
- `import module` puis `module.nom`, ou `from module import nom` ; évitez `import *`.
- `math`, `random`, `datetime`, `statistics`, `collections.Counter` et `json` couvrent une grande partie des besoins courants.
- `if __name__ == "__main__":` sépare le code réutilisable du code lancé en direct.
- Ne donnez jamais à vos fichiers le nom d'un module standard ; consultez la documentation officielle.

Dernier ingrédient : écrire un code que les autres (et vous-même dans six mois) peuvent lire et corriger.
:::
