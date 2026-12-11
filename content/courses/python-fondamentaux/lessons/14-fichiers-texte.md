---
title: Lire et écrire des fichiers texte
summary: Sauvegarder des données dans un fichier, les relire ligne à ligne et traiter un fichier de données simple.
duration: 30
kind: lesson
---

Jusqu'ici, tout ce que votre programme calculait disparaissait dès qu'il s'arrêtait : les variables vivent en mémoire vive. Pour conserver des résultats (une liste de scores, un carnet d'adresses) ou pour traiter des données qui existent déjà (un export de ventes), il faut passer par des **fichiers**. Bonne nouvelle : en Python, c'est étonnamment simple.

À la fin de cette leçon, vous saurez :

- ouvrir un fichier en lecture, écriture ou ajout avec `with open(...)` ;
- lire un fichier en entier ou ligne par ligne ;
- écrire des lignes dans un fichier ;
- traiter un fichier de données au format CSV simple.

## Écrire dans un fichier

La fonction `open(chemin, mode, encoding="utf-8")` ouvre un fichier. Le **mode** précise l'usage : `"w"` (*write*) écrit en **écrasant** l'ancien contenu, `"a"` (*append*) ajoute à la fin, `"r"` (*read*, par défaut) lit. On l'utilise presque toujours avec `with`, qui **ferme automatiquement** le fichier à la fin du bloc, même en cas d'erreur.

```python run
with open("courses.txt", "w", encoding="utf-8") as fichier:
    fichier.write("pain\n")
    fichier.write("lait\n")
    fichier.write("café\n")

print("Fichier écrit")
```

:::warning write n'ajoute pas de retour à la ligne
Contrairement à `print`, `fichier.write("pain")` n'ajoute rien après le texte. Sans `\n` explicite, toutes vos données se retrouvent collées sur une seule ligne. De plus, le mode `"w"` **efface** sans prévenir un fichier existant : utilisez `"a"` pour compléter.
:::

:::tip Toujours préciser l'encodage
Écrivez `encoding="utf-8"` à chaque ouverture : sans cela, accents et caractères spéciaux peuvent être mal lus selon le système (Windows, Linux, macOS).
:::

## Lire un fichier

Plusieurs méthodes existent. `read()` renvoie tout le contenu dans une chaîne ; `readlines()` une liste de lignes ; la plus élégante est de **parcourir le fichier avec `for`**, qui lit une ligne à la fois sans tout charger en mémoire.

```python run
# Préparation : on crée d'abord le fichier
with open("courses.txt", "w", encoding="utf-8") as f:
    f.write("pain\nlait\ncafé\n")

with open("courses.txt", "r", encoding="utf-8") as f:
    contenu = f.read()
print(repr(contenu))

with open("courses.txt", encoding="utf-8") as f:
    for ligne in f:
        print(ligne.strip())          # strip retire le \n final

with open("courses.txt", encoding="utf-8") as f:
    lignes = [ligne.strip() for ligne in f]
print(lignes)
```

Chaque ligne lue **se termine par `\n`**. C'est pourquoi on appelle presque toujours `strip()` (ou `rstrip("\n")`) avant de l'utiliser.

```python run
# Ajout en fin de fichier avec le mode "a"
with open("courses.txt", "a", encoding="utf-8") as f:
    f.write("oeufs\n")

with open("courses.txt", encoding="utf-8") as f:
    print(len(f.readlines()), "lignes")
```

```mermaid
%% caption: Cycle de vie d'un fichier avec with
flowchart LR
  A[open] --> B[bloc with : lire ou écrire] --> C[fermeture automatique]
```

## Traiter des données : le format CSV

Beaucoup de données circulent sous forme de **CSV** (*comma-separated values*) : une ligne par enregistrement, des champs séparés par un séparateur (virgule ou point-virgule). Avec `split`, on sait déjà les lire.

```python run
with open("ventes.csv", "w", encoding="utf-8") as f:
    f.write("produit,quantite,prix\n")
    f.write("stylo,10,1.5\n")
    f.write("cahier,4,3.2\n")
    f.write("règle,2,2.0\n")

total = 0.0
with open("ventes.csv", encoding="utf-8") as f:
    entete = f.readline()                 # on lit et on ignore la 1re ligne
    for ligne in f:
        produit, quantite, prix = ligne.strip().split(",")
        montant = int(quantite) * float(prix)
        print(f"{produit:<8} {montant:>6.2f}")
        total += montant
print(f"Total : {total:.2f}")
```

Tout ce qui sort d'un fichier est du **texte** : il faut convertir (`int`, `float`) les champs numériques, exactement comme pour `input()`. Pour des CSV plus complexes (champs entre guillemets, virgules dans les valeurs), la bibliothèque standard fournit le module `csv`, que vous découvrirez dans la leçon sur la bibliothèque standard.

:::definition Chemin relatif
`"courses.txt"` est un **chemin relatif** : le fichier se trouve dans le dossier courant du programme. Un chemin peut aussi inclure des dossiers (`"donnees/ventes.csv"`). Si le fichier n'existe pas en lecture, Python lève une `FileNotFoundError` : la leçon suivante vous montre comment la gérer.
:::

## Écrire avec print

Vous pouvez aussi écrire dans un fichier avec `print`, grâce à l'option `file=`. Avantage : le retour à la ligne est ajouté automatiquement, comme à l'écran.

```python run
with open("journal.txt", "w", encoding="utf-8") as f:
    print("Premier message", file=f)
    print("Second message", file=f)

with open("journal.txt", encoding="utf-8") as f:
    print(f.read(), end="")
```

## Chemins, existence et bonnes habitudes

Pour vérifier qu'un fichier existe avant de le lire, le module `pathlib` offre une écriture moderne : `from pathlib import Path` puis `Path("notes.txt").exists()`. Il permet aussi de construire des chemins sans se soucier du séparateur du système (`Path("donnees") / "ventes.csv"`), et de lire un petit fichier d'un coup avec `Path("notes.txt").read_text(encoding="utf-8")`.

Quelques habitudes à adopter : ne jamais ouvrir un fichier en écriture avec `"w"` sans avoir réfléchi à ce qu'il contient déjà ; fermer les fichiers (grâce à `with`) ; ne pas supposer que toutes les lignes sont bien formées (une ligne vide à la fin est fréquente) ; et conserver l'encodage UTF-8 de bout en bout, notamment quand vous échangez des fichiers entre plusieurs systèmes.

## Pratiquons

```exercise
title: Sauvegarder et relire une liste
language: python
instructions: |-
  Écrivez deux fonctions :

  - `sauvegarder(chemin, elements)` écrit chaque élément de la liste `elements` sur sa propre ligne dans le fichier `chemin` (en écrasant son contenu) ;
  - `charger(chemin)` renvoie la liste des lignes du fichier, **sans** les retours à la ligne.
starter: |-
  def sauvegarder(chemin, elements):
      # À compléter
      pass

  def charger(chemin):
      # À compléter
      pass
solution: |-
  def sauvegarder(chemin, elements):
      with open(chemin, "w", encoding="utf-8") as f:
          for e in elements:
              f.write(e + "\n")

  def charger(chemin):
      with open(chemin, encoding="utf-8") as f:
          return [ligne.strip() for ligne in f]
tests: |-
  import os
  sauvegarder("test_liste.txt", ["pain", "lait", "café"])
  assert charger("test_liste.txt") == ["pain", "lait", "café"]
  sauvegarder("test_liste.txt", ["a"])
  assert charger("test_liste.txt") == ["a"]
  sauvegarder("test_liste.txt", [])
  assert charger("test_liste.txt") == []
  os.remove("test_liste.txt")
hints:
  - Utilisez `with open(chemin, "w", encoding="utf-8") as f`.
  - N'oubliez pas d'ajouter `\n` après chaque élément écrit.
  - Pour relire, une compréhension `[ligne.strip() for ligne in f]` suffit.
```

```exercise
title: Total d'un fichier de ventes
language: python
instructions: |-
  Les lignes d'un fichier CSV de ventes sont données sous forme de liste de textes. La première est l'en-tête. Écrivez `total_ventes(lignes)` qui renvoie la somme de `quantite * prix` pour toutes les lignes de données.

  Exemple : `["produit,quantite,prix", "stylo,10,1.5", "cahier,4,3.2"]` donne `27.8`.
starter: |-
  def total_ventes(lignes):
      # À compléter
      pass
solution: |-
  def total_ventes(lignes):
      total = 0.0
      for ligne in lignes[1:]:
          produit, quantite, prix = ligne.strip().split(",")
          total += int(quantite) * float(prix)
      return total
tests: |-
  lignes = ["produit,quantite,prix", "stylo,10,1.5", "cahier,4,3.2"]
  assert round(total_ventes(lignes), 2) == 27.8
  assert total_ventes(["produit,quantite,prix"]) == 0
  assert round(total_ventes(["p,q,x", "a,1,2.5\n"]), 2) == 2.5
hints:
  - Ignorez la première ligne avec la tranche `lignes[1:]`.
  - "Découpez chaque ligne avec `split(\",\")`, puis convertissez les champs."
  - Accumulez `int(quantite) * float(prix)` dans un total.
```

```parsons
title: Lire un fichier ligne par ligne
instructions: Remettez les lignes dans l'ordre pour afficher chaque ligne du fichier sans son retour à la ligne.
language: python
lines:
  - "with open(\"notes.txt\", encoding=\"utf-8\") as f:"
  - "    for ligne in f:"
  - "        print(ligne.strip())"
distractors:
  - "    fichier.close()"
```

```fill
title: Les modes d'ouverture
instructions: Complétez avec le bon mode pour chaque besoin.
code: true
language: python
text: |-
  open("a.txt", "{{r}}")    # lire
  open("a.txt", "{{w}}")    # écrire en écrasant
  open("a.txt", "{{a}}")    # ajouter à la fin
```

## Quiz de fin de leçon

````quiz
title: Quiz — Fichiers texte
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Un fichier `notes.txt` contient déjà 10 lignes. Quel mode d'ouverture permet d'en ajouter une onzième sans perdre les anciennes ?
    choices:
      - text: "`\"w\"`"
        feedback: Le mode "w" efface le contenu existant.
      - text: "`\"a\"`"
        correct: true
      - text: "`\"r\"`"
    explanation: "`\"a\"` (append) écrit à la fin du fichier ; `\"w\"` repart d'un fichier vide ; `\"r\"` ne permet que de lire."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce code, pour un fichier contenant deux lignes, `a` et `b`, chacune terminée par un retour à la ligne ?

      ```python
      with open("f.txt", encoding="utf-8") as f:
          lignes = f.readlines()
      print(lignes)
      ```
    choices:
      - text: "`['a', 'b']`"
        feedback: Les retours à la ligne sont conservés par readlines.
      - text: "`['a\\n', 'b\\n']`"
        correct: true
      - text: "`a b`"
    explanation: "Chaque ligne lue conserve son `\\n` final (la dernière aussi si le fichier se termine par un retour à la ligne). D'où l'usage de `strip()`."
    difficulty: moyen
  - type: truefalse
    prompt: L'instruction `f.write("bonjour")` ajoute automatiquement un retour à la ligne après le texte.
    answer: false
    explanation: "`write` écrit exactement le texte fourni. Il faut écrire `\"bonjour\\n\"` pour passer à la ligne."
    difficulty: facile
  - type: single
    prompt: Quel est l'intérêt principal de `with open(...) as f:` ?
    choices:
      - text: Le fichier est lu plus vite.
      - text: Le fichier est fermé automatiquement à la fin du bloc, même en cas d'erreur.
        correct: true
      - text: Le fichier est créé s'il n'existe pas, quel que soit le mode.
    explanation: "`with` garantit la fermeture du fichier. La création automatique dépend du mode (`\"w\"` ou `\"a\"`), pas de `with`."
    difficulty: moyen
  - type: numeric
    prompt: |-
      Une ligne CSV vaut `"stylo,10,1.5"`. Que vaut `int(ligne.split(",")[1]) * 2` ?
    answer: 20
    tolerance: 0
    explanation: "`split(\",\")` donne `['stylo', '10', '1.5']` ; l'élément d'indice 1 est `'10'`, converti en 10, puis doublé : 20."
    difficulty: moyen
````

:::remember À retenir
- `with open(chemin, mode, encoding="utf-8") as f:` ouvre et ferme proprement un fichier.
- `"r"` lit, `"w"` écrit en **écrasant**, `"a"` ajoute à la fin.
- `write` n'ajoute pas de `\n` ; les lignes lues en contiennent un, d'où `strip()`.
- Le contenu d'un fichier est du texte : convertissez les champs numériques.

Que se passe-t-il si le fichier n'existe pas ou si une donnée est invalide ? Votre programme plante. La leçon suivante vous apprend à **anticiper et gérer** ces erreurs.
:::
