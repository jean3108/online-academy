---
title: Classes, objets, constructeur et self
summary: Écrire une classe Python avec son constructeur, ses attributs et ses méthodes, et comprendre ce que désigne self.
duration: 30
kind: lesson
---

Votre bibliothèque contient des milliers de livres. Chacun a un titre, un auteur et un nombre d'exemplaires, et chacun doit pouvoir être emprunté ou rendu indépendamment des autres. Écrire mille dictionnaires à la main serait absurde : il vous faut un **plan de construction** unique, utilisable autant de fois que nécessaire. C'est exactement le rôle d'une classe.

**Objectifs** : à la fin de cette leçon, vous saurez

- écrire une classe avec un constructeur `__init__`, des attributs et des méthodes ;
- expliquer ce que représente `self` et comment Python le transmet ;
- distinguer deux objets indépendants de deux noms qui désignent le même objet.

## Une classe : le plan, l'objet : la réalisation

Une **classe** décrit ce que savent faire et ce que contiennent tous les objets d'un même genre. Un **objet** (on dit aussi **instance**) est une réalisation concrète de ce plan, avec ses propres valeurs.

```python run
class Livre:
    """Un livre du catalogue."""

    def __init__(self, titre, auteur, exemplaires):
        self.titre = titre
        self.auteur = auteur
        self.exemplaires = exemplaires

    def emprunter(self):
        if self.exemplaires == 0:
            raise ValueError(f"Plus d'exemplaire de « {self.titre} »")
        self.exemplaires -= 1

    def rendre(self):
        self.exemplaires += 1

    def est_disponible(self):
        return self.exemplaires > 0

dune = Livre("Dune", "Frank Herbert", 2)
emma = Livre("Emma", "Jane Austen", 1)

dune.emprunter()
print(dune.titre, dune.exemplaires)
print(emma.titre, emma.exemplaires)
print(type(dune))
```

Ce programme affiche `Dune 1`, `Emma 1` puis `<class '__main__.Livre'>`. Emprunter Dune n'a pas touché à Emma : **chaque objet possède son propre état**.

:::definition Vocabulaire
- **Classe** : modèle qui décrit les attributs et les méthodes d'un genre d'objets.
- **Instance** ou **objet** : élément créé à partir d'une classe.
- **Attribut** : variable attachée à un objet (`dune.titre`).
- **Méthode** : fonction définie dans une classe, appelée sur un objet (`dune.emprunter()`).
- **Instanciation** : l'action de créer un objet, ici `Livre(...)`.
:::

## Le constructeur `__init__`

Lorsque vous écrivez `Livre("Dune", "Frank Herbert", 2)`, Python crée un objet vide puis appelle automatiquement `__init__` sur cet objet, en lui passant vos arguments. Le rôle du constructeur est de **donner un état initial valide** à l'objet : tout ce qui est créé dans `__init__` avec `self.xxx = ...` devient un attribut d'instance.

Une bonne habitude : déclarer **tous** les attributs dans `__init__`, même ceux qui démarrent vides. Un lecteur sait alors d'un coup d'œil de quoi est fait un objet.

```python run
class Membre:
    def __init__(self, nom):
        self.nom = nom
        self.emprunts = []     # un attribut qui démarre vide

    def emprunter(self, titre):
        self.emprunts.append(titre)

alice = Membre("Alice")
alice.emprunter("Dune")
alice.emprunter("Emma")
print(alice.nom, "a emprunté", alice.emprunts)
```

:::warning Le constructeur ne renvoie rien
`__init__` initialise l'objet, elle ne le « renvoie » pas : n'écrivez jamais `return` dans un constructeur (hors `return` vide). L'objet est renvoyé par l'appel `Livre(...)` lui-même.
:::

## Que désigne `self` ?

`self` est le premier paramètre de chaque méthode d'instance. Il désigne **l'objet sur lequel la méthode est appelée**. Quand vous écrivez `dune.emprunter()`, Python traduit l'appel en `Livre.emprunter(dune)` : l'objet à gauche du point devient `self`.

```python run
class Livre:
    def __init__(self, titre, exemplaires):
        self.titre = titre
        self.exemplaires = exemplaires

    def emprunter(self):
        self.exemplaires -= 1

dune = Livre("Dune", 3)

dune.emprunter()          # forme habituelle
Livre.emprunter(dune)     # forme explicite : strictement équivalente
print(dune.exemplaires)   # 1
```

`self` n'est pas un mot réservé, seulement une **convention** universelle : n'utilisez jamais un autre nom. En revanche, l'oublier dans la définition est une erreur classique, qui produit un message déroutant : `TypeError: emprunter() takes 0 positional arguments but 1 was given`. Python a bien passé l'objet, mais la méthode n'a pas de paramètre pour le recevoir.

```mermaid
%% caption: Une classe, deux objets indépendants
flowchart LR
  C["Classe Livre<br/>attributs : titre, auteur, exemplaires<br/>méthodes : emprunter, rendre, est_disponible"]
  C -->|instancie| D["dune<br/>titre = Dune<br/>exemplaires = 1"]
  C -->|instancie| E["emma<br/>titre = Emma<br/>exemplaires = 1"]
```

## Deux objets, ou deux noms pour le même objet ?

L'affectation ne **copie pas** un objet : elle crée un nouveau nom qui pointe vers le même objet. C'est une source de bugs fréquente.

```python run
class Livre:
    def __init__(self, titre, exemplaires):
        self.titre = titre
        self.exemplaires = exemplaires

a = Livre("Dune", 2)
b = a                      # même objet, deux noms
c = Livre("Dune", 2)       # un autre objet, mêmes valeurs

b.exemplaires = 0
print(a.exemplaires)       # 0 : a et b désignent le même objet
print(c.exemplaires)       # 2 : c est indépendant
print(a is b, a is c)      # True False
```

L'opérateur `is` teste l'**identité** (est-ce le même objet ?), alors que `==` testera plus tard l'**égalité** de contenu, que vous définirez vous-même. Par défaut, `a == c` vaut `False` pour deux instances distinctes de votre classe.

:::tip Ne partagez pas une liste par accident
N'écrivez jamais `def __init__(self, nom, emprunts=[])`. La valeur par défaut est créée **une seule fois** et partagée par tous les objets. Utilisez `emprunts=None` et créez la liste dans le corps : `self.emprunts = [] if emprunts is None else list(emprunts)`.
:::

## À vous de jouer

Remettez dans l'ordre le code d'une classe `Compteur`, qui compte les passages à l'accueil.

```parsons
title: Une classe Compteur
instructions: Remettez les lignes dans l'ordre pour obtenir une classe valide. Un intrus s'est glissé parmi les lignes.
language: python
lines:
  - "class Compteur:"
  - "    def __init__(self):"
  - "        self.valeur = 0"
  - "    def incrementer(self):"
  - "        self.valeur += 1"
distractors:
  - "    def __init__():"
```

Complétez ensuite le texte à trous.

```fill
title: Compléter la classe
instructions: Complétez les trous avec les bons mots.
code: true
language: python
text: |-
  {{class}} Membre:
      def {{__init__}}(self, nom):
          {{self}}.nom = nom
          self.emprunts = []

  alice = Membre("Alice")
  print(alice.{{nom}})
```

Enfin, écrivez votre première classe complète.

```exercise
title: La classe Membre
language: python
instructions: |-
  Écrivez une classe `Membre` :

  - le constructeur reçoit `nom` et crée deux attributs : `nom` et `emprunts` (liste vide) ;
  - `emprunter(titre)` ajoute le titre à `emprunts` ;
  - `rendre(titre)` retire le titre de `emprunts` ;
  - `nombre_emprunts()` renvoie le nombre de livres actuellement empruntés.

  Deux membres ne doivent **jamais** partager la même liste.
starter: |-
  class Membre:
      def __init__(self, nom):
          pass  # À compléter

      # À compléter : emprunter, rendre, nombre_emprunts
solution: |-
  class Membre:
      def __init__(self, nom):
          self.nom = nom
          self.emprunts = []

      def emprunter(self, titre):
          self.emprunts.append(titre)

      def rendre(self, titre):
          self.emprunts.remove(titre)

      def nombre_emprunts(self):
          return len(self.emprunts)
tests: |-
  alice = Membre("Alice")
  bob = Membre("Bob")
  assert alice.nom == "Alice"
  assert alice.emprunts == []
  alice.emprunter("Dune")
  alice.emprunter("Emma")
  assert alice.nombre_emprunts() == 2
  assert bob.nombre_emprunts() == 0, "Bob ne doit pas partager la liste d'Alice"
  alice.rendre("Dune")
  assert alice.emprunts == ["Emma"]
  assert alice.nombre_emprunts() == 1
hints:
  - Chaque attribut se crée avec `self.nom_attribut = ...` dans `__init__`.
  - Créez la liste vide dans `__init__`, pas au niveau de la classe.
  - "`list.remove(x)` retire la première occurrence de `x`."
```

```flashcards
title: Vocabulaire de la leçon
cards:
  - front: Classe
    back: Le plan de construction d'un genre d'objets (attributs et méthodes).
  - front: Instance
    back: Un objet concret créé à partir d'une classe, avec son propre état.
  - front: __init__
    back: Le constructeur, appelé automatiquement à la création d'un objet pour initialiser ses attributs.
  - front: self
    back: Le premier paramètre d'une méthode ; il désigne l'objet sur lequel elle est appelée.
  - front: Attribut d'instance
    back: Une variable rattachée à un objet, créée avec `self.nom = ...`.
  - front: "`is` contre `==`"
    back: "`is` teste l'identité (même objet) ; `==` teste l'égalité de contenu, à définir par la classe."
```

````quiz
title: Quiz — classes et objets
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      class Livre:
          def __init__(self, exemplaires):
              self.exemplaires = exemplaires

      a = Livre(2)
      b = a
      b.exemplaires = 5
      print(a.exemplaires)
      ```
    choices:
      - text: "`2`"
        feedback: Ce serait vrai si `b = a` copiait l'objet, ce qui n'est pas le cas.
      - text: "`5`"
        correct: true
      - text: Une erreur
    explanation: "`b = a` ne copie pas l'objet, elle crée un deuxième nom pour le même objet. Modifier `b.exemplaires` modifie donc aussi `a`."
    difficulty: moyen
  - type: single
    prompt: |-
      Pourquoi ce code échoue-t-il ?

      ```python
      class Livre:
          def emprunter():
              print("Emprunté")

      Livre().emprunter()
      ```
    choices:
      - text: Parce qu'il manque un constructeur.
        feedback: Sans `__init__`, Python utilise un constructeur par défaut qui fonctionne très bien.
      - text: Parce que `emprunter` ne déclare pas de paramètre `self` pour recevoir l'objet.
        correct: true
      - text: Parce qu'une méthode ne peut pas afficher du texte.
    explanation: "Python passe automatiquement l'objet comme premier argument. Sans paramètre pour le recevoir, on obtient un `TypeError`."
    difficulty: moyen
  - type: truefalse
    prompt: "Dans `Livre(\"Dune\", 2)`, c'est le programmeur qui doit appeler explicitement `__init__`."
    answer: false
    explanation: Python crée l'objet puis appelle lui-même `__init__` avec les arguments fournis.
    difficulty: facile
  - type: short
    prompt: Quel opérateur teste si deux noms désignent exactement le même objet ?
    answers:
      - is
    placeholder: Un mot-clé
    explanation: "`is` compare l'identité. `==` compare les valeurs selon la définition de l'égalité de la classe."
    difficulty: facile
  - type: single
    prompt: Quel est le problème de `def __init__(self, nom, emprunts=[])` ?
    choices:
      - text: Une liste ne peut pas être un paramètre.
      - text: La liste par défaut est créée une seule fois et partagée entre tous les objets créés sans cet argument.
        correct: true
      - text: Python refuse les valeurs par défaut dans un constructeur.
    explanation: Les valeurs par défaut sont évaluées à la définition de la fonction, pas à chaque appel. La liste mutable est donc partagée.
    difficulty: difficile
````

:::remember À retenir
- Une **classe** est un plan ; un **objet** (instance) en est une réalisation avec son propre état.
- `__init__` est appelé automatiquement à la création et initialise **tous** les attributs.
- `self` désigne l'objet courant : `objet.methode()` équivaut à `Classe.methode(objet)`.
- `b = a` ne copie pas : deux noms, un seul objet. Testez l'identité avec `is`.
- Évitez les valeurs par défaut mutables dans les paramètres.

Tel quel, n'importe qui peut encore écrire `dune.exemplaires = -10`. La leçon suivante vous apprend à protéger vos attributs.
:::
