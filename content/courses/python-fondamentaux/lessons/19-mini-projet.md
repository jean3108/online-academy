---
title: Mini-projet — un gestionnaire de notes
summary: Assembler variables, fonctions, collections, fichiers, exceptions et tests dans un petit programme complet.
duration: 60
kind: project
---

Vous allez construire un **gestionnaire de notes** : à partir d'un fichier où chaque ligne contient un nom et des notes, le programme calcule les moyennes, attribue une mention, classe les étudiants et sauvegarde un rapport. Chaque étape est une fonction que vous écrivez et testez séparément : c'est la façon de procéder des développeurs, et c'est la meilleure manière d'éviter de se noyer dans un programme de cent lignes.

Ce que vous mobilisez : variables et types, conditions, boucles, fonctions, chaînes, listes, dictionnaires, fichiers, exceptions, modules standard et tests avec `assert`.

## Le cahier des charges

Le fichier d'entrée `notes.txt` ressemble à ceci : le nom, puis les notes sur 20, séparés par des points-virgules.

```text
Ada;15;17;12
Alan;9;11;10
Grace;18;19;17
Linus;8;7;12
```

Le programme doit :

1. **lire** les lignes et construire un dictionnaire `{nom: [notes]}`, en refusant les notes hors de l'intervalle 0 à 20 ;
2. **calculer** la moyenne de chaque étudiant et lui attribuer une **mention** ;
3. **classer** les étudiants par moyenne décroissante et produire un rapport texte ;
4. **sauvegarder** le rapport dans un fichier, en gérant proprement les erreurs de lecture ;
5. **être testé** avec des `assert`.

```mermaid
%% caption: Architecture du programme
flowchart LR
  F[notes.txt] --> L[lire_notes]
  L --> M[moyenne et mention]
  M --> R[rapport trié]
  R --> S[rapport.txt]
```

Grille des mentions : moins de 10 → `insuffisant` ; de 10 à moins de 12 → `passable` ; de 12 à moins de 14 → `assez bien` ; de 14 à moins de 16 → `bien` ; 16 et plus → `très bien`.

## Étape 1 — lire les notes

Commencez par transformer une liste de lignes de texte en dictionnaire. Les lignes vides sont ignorées. Une note invalide (pas un nombre, ou hors de 0 à 20) doit lever une `ValueError`.

```exercise
title: Étape 1 — lire_notes
language: python
instructions: |-
  Écrivez `lire_notes(lignes)` qui reçoit une liste de lignes (par exemple `["Ada;15;17;12", "Alan;9;11;10"]`) et renvoie un dictionnaire `{nom: [notes]}` où les notes sont des **nombres** (`float`).

  - Ignorez les lignes vides ou ne contenant que des espaces.
  - Retirez les espaces autour des noms et des notes.
  - Levez une `ValueError` si une note n'est pas un nombre ou n'est pas comprise entre 0 et 20.
starter: |-
  def lire_notes(lignes):
      # À compléter
      pass
solution: |-
  def lire_notes(lignes):
      donnees = {}
      for ligne in lignes:
          ligne = ligne.strip()
          if not ligne:
              continue
          morceaux = [m.strip() for m in ligne.split(";")]
          nom = morceaux[0]
          notes = []
          for texte in morceaux[1:]:
              note = float(texte)
              if not 0 <= note <= 20:
                  raise ValueError(f"note hors limites : {note}")
              notes.append(note)
          donnees[nom] = notes
      return donnees
tests: |-
  assert lire_notes(["Ada;15;17;12", "Alan;9;11;10"]) == {"Ada": [15.0, 17.0, 12.0], "Alan": [9.0, 11.0, 10.0]}
  assert lire_notes(["", "  ", "Ada ; 10 ; 12\n"]) == {"Ada": [10.0, 12.0]}
  assert lire_notes([]) == {}
  for mauvaise in ["Ada;25", "Ada;abc", "Ada;-1"]:
      try:
          lire_notes([mauvaise])
          assert False, "ValueError attendue pour " + mauvaise
      except ValueError:
          pass
hints:
  - "Découpez chaque ligne avec `split(\";\")` ; le premier morceau est le nom, les autres sont des notes."
  - "`float(\"abc\")` lève déjà une `ValueError` : il suffit de ne pas l'attraper."
  - "Pour l'intervalle, `0 <= note <= 20` est valide en Python."
```

## Étape 2 — moyenne et mention

```exercise
title: Étape 2 — moyenne et mention
language: python
instructions: |-
  Écrivez deux fonctions :

  - `moyenne(notes)` renvoie la moyenne d'une liste de nombres, ou `0` si la liste est vide ;
  - `mention(valeur)` renvoie `"insuffisant"`, `"passable"`, `"assez bien"`, `"bien"` ou `"très bien"` selon la grille du cahier des charges.
starter: |-
  def moyenne(notes):
      # À compléter
      pass

  def mention(valeur):
      # À compléter
      pass
solution: |-
  def moyenne(notes):
      if not notes:
          return 0
      return sum(notes) / len(notes)

  def mention(valeur):
      if valeur >= 16:
          return "très bien"
      if valeur >= 14:
          return "bien"
      if valeur >= 12:
          return "assez bien"
      if valeur >= 10:
          return "passable"
      return "insuffisant"
tests: |-
  assert moyenne([10, 20]) == 15
  assert moyenne([]) == 0
  assert mention(9.99) == "insuffisant"
  assert mention(10) == "passable"
  assert mention(11.9) == "passable"
  assert mention(12) == "assez bien"
  assert mention(14) == "bien"
  assert mention(16) == "très bien"
  assert mention(20) == "très bien"
hints:
  - Testez les seuils du plus élevé au plus bas pour éviter d'enchaîner des conditions composées.
  - Chaque `return` termine la fonction, inutile d'écrire des `elif`.
```

## Étape 3 — le classement

Il reste à assembler : calculer la moyenne de chacun, trier par moyenne décroissante (à égalité, par ordre alphabétique) et fabriquer des lignes de rapport.

```exercise
title: Étape 3 — rapport
language: python
instructions: |-
  Les fonctions `moyenne` et `mention` de l'étape précédente sont fournies. Écrivez `rapport(donnees)` qui renvoie la **liste de lignes** du classement, triées par moyenne décroissante puis par nom, au format :

  `"1. Grace — 18.00 (très bien)"`

  (rang, nom, moyenne à 2 décimales, mention entre parenthèses ; le séparateur est un tiret long « — » entouré d'espaces).
starter: |-
  def moyenne(notes):
      return sum(notes) / len(notes) if notes else 0

  def mention(valeur):
      if valeur >= 16:
          return "très bien"
      if valeur >= 14:
          return "bien"
      if valeur >= 12:
          return "assez bien"
      if valeur >= 10:
          return "passable"
      return "insuffisant"

  def rapport(donnees):
      # À compléter
      pass
solution: |-
  def moyenne(notes):
      return sum(notes) / len(notes) if notes else 0

  def mention(valeur):
      if valeur >= 16:
          return "très bien"
      if valeur >= 14:
          return "bien"
      if valeur >= 12:
          return "assez bien"
      if valeur >= 10:
          return "passable"
      return "insuffisant"

  def rapport(donnees):
      moyennes = {nom: moyenne(notes) for nom, notes in donnees.items()}
      classement = sorted(moyennes, key=lambda nom: (-moyennes[nom], nom))
      lignes = []
      for rang, nom in enumerate(classement, start=1):
          m = moyennes[nom]
          lignes.append(f"{rang}. {nom} — {m:.2f} ({mention(m)})")
      return lignes
tests: |-
  donnees = {
      "Ada": [15.0, 17.0, 12.0],
      "Alan": [9.0, 11.0, 10.0],
      "Grace": [18.0, 19.0, 17.0],
      "Linus": [8.0, 7.0, 12.0],
  }
  assert rapport(donnees) == [
      "1. Grace — 18.00 (très bien)",
      "2. Ada — 14.67 (bien)",
      "3. Alan — 10.00 (passable)",
      "4. Linus — 9.00 (insuffisant)",
  ]
  assert rapport({}) == []
  assert rapport({"Zoé": [10.0], "Abel": [10.0]}) == ["1. Abel — 10.00 (passable)", "2. Zoé — 10.00 (passable)"]
hints:
  - "Calculez d'abord un dictionnaire `{nom: moyenne}`."
  - "Pour trier par moyenne décroissante puis par nom : `sorted(moyennes, key=lambda nom: (-moyennes[nom], nom))`."
  - "Utilisez `enumerate(..., start=1)` pour numéroter les rangs."
```

:::info Le mot-clé lambda
`lambda nom: (-moyennes[nom], nom)` est une mini-fonction anonyme, écrite sur place. Ici, elle renvoie la clé de tri : la moyenne **négative** (pour trier du plus grand au plus petit) puis le nom (pour départager les égalités). Vous pourriez aussi écrire une vraie fonction `def cle(nom): ...`, avec le même effet.
:::

## Étape 4 — fichiers et erreurs

Voici le programme complet, assemblé à partir de vos fonctions. Il lit un fichier, gère l'absence de fichier ou une ligne invalide sans planter, puis écrit le rapport. Exécutez-le : il crée lui-même `notes.txt` pour que l'exemple fonctionne dans la page.

```python run file=gestionnaire.py
def lire_notes(lignes):
    donnees = {}
    for ligne in lignes:
        ligne = ligne.strip()
        if not ligne:
            continue
        morceaux = [m.strip() for m in ligne.split(";")]
        notes = []
        for texte in morceaux[1:]:
            note = float(texte)
            if not 0 <= note <= 20:
                raise ValueError(f"note hors limites : {note}")
            notes.append(note)
        donnees[morceaux[0]] = notes
    return donnees


def moyenne(notes):
    return sum(notes) / len(notes) if notes else 0


def mention(valeur):
    if valeur >= 16:
        return "très bien"
    if valeur >= 14:
        return "bien"
    if valeur >= 12:
        return "assez bien"
    if valeur >= 10:
        return "passable"
    return "insuffisant"


def rapport(donnees):
    moyennes = {nom: moyenne(notes) for nom, notes in donnees.items()}
    classement = sorted(moyennes, key=lambda nom: (-moyennes[nom], nom))
    return [
        f"{rang}. {nom} — {moyennes[nom]:.2f} ({mention(moyennes[nom])})"
        for rang, nom in enumerate(classement, start=1)
    ]


def traiter(chemin_entree, chemin_sortie):
    """Lit les notes, écrit le rapport et renvoie True en cas de succès."""
    try:
        with open(chemin_entree, encoding="utf-8") as f:
            donnees = lire_notes(f)
    except FileNotFoundError:
        print(f"Fichier introuvable : {chemin_entree}")
        return False
    except ValueError as erreur:
        print(f"Données invalides : {erreur}")
        return False

    lignes = rapport(donnees)
    with open(chemin_sortie, "w", encoding="utf-8") as f:
        f.write("\n".join(lignes) + "\n")
    return True


if __name__ == "__main__":
    # Création d'un fichier d'exemple pour la démonstration
    with open("notes.txt", "w", encoding="utf-8") as f:
        f.write("Ada;15;17;12\nAlan;9;11;10\nGrace;18;19;17\nLinus;8;7;12\n")

    if traiter("notes.txt", "rapport.txt"):
        with open("rapport.txt", encoding="utf-8") as f:
            print(f.read())

    traiter("absent.txt", "rapport.txt")
```

Notez que `lire_notes(f)` reçoit directement le fichier : un fichier se parcourt ligne par ligne, exactement comme une liste de lignes. C'est l'intérêt d'avoir écrit la fonction sur des *lignes* plutôt que sur un chemin : elle se teste sans fichier.

## Étape 5 — vos tests

Un projet sérieux se termine par ses tests. Lancez ce bloc, puis ajoutez **vos propres** `assert` : une note de 20 pile, un étudiant sans note, un nom en double...

```python run
def moyenne(notes):
    return sum(notes) / len(notes) if notes else 0

def mention(valeur):
    if valeur >= 16:
        return "très bien"
    if valeur >= 14:
        return "bien"
    if valeur >= 12:
        return "assez bien"
    if valeur >= 10:
        return "passable"
    return "insuffisant"

# Cas nominaux
assert mention(moyenne([15, 17, 12])) == "bien"
# Valeurs frontières
assert mention(10) == "passable"
assert mention(9.999) == "insuffisant"
assert mention(16) == "très bien"
# Cas limite
assert moyenne([]) == 0
# À vous : ajoutez trois assert supplémentaires
print("Tous les tests passent")
```

## Pour aller plus loin

Quelques extensions, à votre rythme, pour aller au-delà de ce qui est demandé.

```accordion
items:
  - title: Extension 1 — statistiques de classe
    md: |-
      Ajoutez une fonction `statistiques(donnees)` qui renvoie un dictionnaire avec la moyenne de la classe, la meilleure et la moins bonne moyenne, et le nombre d'étudiants « insuffisant ». Utilisez le module `statistics` et une compréhension.
  - title: Extension 2 — sauvegarde en JSON
    md: |-
      Avec le module `json`, enregistrez le dictionnaire `{nom: moyenne}` dans `rapport.json` avec `json.dump(..., ensure_ascii=False, indent=2)`, puis relisez-le avec `json.load`.
  - title: Extension 3 — saisie interactive
    md: |-
      Écrivez une fonction `ajouter_etudiant()` qui demande un nom puis des notes avec `input()`, redemande en cas de saisie invalide (boucle `while` + `try/except`), et ajoute l'enregistrement au fichier avec le mode `"a"`.
  - title: Extension 4 — pondération
    md: |-
      Permettez des coefficients : chaque note devient un couple `(note, coefficient)` et la moyenne est pondérée. Pensez à adapter `lire_notes`, `moyenne` et vos tests.
```

:::remember Ce que vous venez de réaliser
Vous avez conçu, découpé, codé, testé et assemblé un programme complet qui lit et écrit des fichiers, valide ses données et gère ses erreurs. Ces gestes (découper en fonctions, tester chaque morceau, traiter les cas limites) sont exactement ceux des projets professionnels. Il ne vous reste qu'à valider l'ensemble avec le quiz final.
:::
