---
title: Quiz du module 1
summary: Vérifier vos acquis sur les classes, les objets, self, l'encapsulation et les propriétés.
duration: 15
kind: quiz
---

Ce quiz clôt le premier module. Il porte sur la différence entre procédural et objet, la création de classes, `self`, le constructeur, l'encapsulation et les propriétés. Vous pouvez le refaire autant de fois que nécessaire : relisez l'explication de chaque question pour comprendre vos erreurs.

````quiz
id: quiz-module-1
title: Quiz du module 1 — Des fonctions aux objets
kind: graded
description: Dix questions pour valider les bases de la POO en Python.
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Pourquoi une règle métier (« pas d'emprunt sans exemplaire ») vaut-elle mieux dans une méthode que dans chaque fonction appelante ?
    choices:
      - text: Parce que les méthodes s'exécutent plus vite.
      - text: Parce qu'elle n'est écrite qu'une fois, et que tous les appelants en bénéficient.
        correct: true
      - text: Parce que Python interdit les fonctions qui modifient un dictionnaire.
      - text: Parce que les fonctions ne peuvent pas lever d'exception.
    explanation: Centraliser la règle évite les oublis et les divergences. La rapidité n'a aucun rapport, et rien n'interdit à une fonction de lever une exception ou de modifier un dictionnaire.
    difficulty: facile
  - type: truefalse
    prompt: "`self` est un mot réservé de Python : le remplacer par un autre nom provoque une erreur de syntaxe."
    answer: false
    explanation: "`self` est une simple convention, mais universelle. Techniquement, le premier paramètre peut porter n'importe quel nom ; ne le faites jamais."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      class Livre:
          def __init__(self, titre):
              self.titre = titre

      a = Livre("Dune")
      b = Livre("Dune")
      print(a == b, a is b)
      ```
    choices:
      - text: "`True True`"
      - text: "`True False`"
        feedback: Sans méthode `__eq__`, l'égalité retombe sur l'identité.
      - text: "`False False`"
        correct: true
      - text: "`False True`"
    explanation: Par défaut, `==` compare les identités ; deux instances distinctes ne sont donc ni égales ni identiques. Vous apprendrez à définir `__eq__` dans le module suivant.
    difficulty: moyen
  - type: numeric
    prompt: |-
      Quelle valeur affiche ce programme ?

      ```python
      class Stock:
          def __init__(self, n):
              self.n = n
          def retirer(self):
              self.n -= 1

      a = Stock(5)
      b = a
      b.retirer()
      a.retirer()
      print(a.n)
      ```
    answer: 3
    tolerance: 0
    explanation: "`a` et `b` désignent le même objet : les deux retraits s'appliquent au même `n`, qui passe de 5 à 3."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre ce qui se passe à l'exécution de `dune = Livre("Dune", 2)`.
    items:
      - Python crée un objet vide de type Livre
      - Python appelle `__init__` en passant l'objet comme `self`
      - "`__init__` crée les attributs de l'objet"
      - L'objet est affecté au nom `dune`
    explanation: L'objet existe avant l'appel du constructeur ; c'est lui qui devient `self`. Le nom n'est lié qu'à la fin.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque notation à sa signification.
    pairs:
      - left: "`_x`"
        right: Usage interne, par convention
      - left: "`__x`"
        right: Renommé par Python (name mangling)
      - left: "`@property`"
        right: Attribut calculé en lecture
      - left: "`@x.setter`"
        right: Écriture contrôlée d'une propriété
    explanation: Les underscores sont des signaux de lisibilité, tandis que les décorateurs changent réellement le comportement d'accès.
    difficulty: facile
  - type: multiple
    prompt: Quelles pratiques aident à garantir qu'un objet ne soit jamais dans un état invalide ?
    choices:
      - text: Valider les valeurs dans le setter d'une propriété
        correct: true
      - text: Affecter les attributs dans `__init__` via la propriété, pour valider dès la création
        correct: true
      - text: Écrire un commentaire « ne pas modifier » au-dessus de l'attribut
        feedback: Un commentaire n'empêche rien.
      - text: Utiliser `__x` partout, car c'est une protection absolue
        feedback: Le name mangling se contourne en écrivant `_Classe__x`.
    explanation: Seule la validation dans le code protège réellement les invariants. Les commentaires et le name mangling sont de simples signaux.
    difficulty: moyen
  - type: short
    prompt: |-
      Quel nom de classe affiche ce code ?

      ```python
      class Livre:
          pass

      print(type(Livre()).__name__)
      ```
    answers:
      - Livre
    placeholder: Un nom de classe
    explanation: "`type(objet)` renvoie la classe de l'objet, et `__name__` donne son nom."
    difficulty: facile
  - type: single
    prompt: Dans quel cas est-il pertinent de transformer un attribut public en propriété ?
    choices:
      - text: Systématiquement dès la création de la classe, par principe.
        feedback: C'est la pratique des langages sans propriétés ; Python permet de le faire plus tard sans casser le code appelant.
      - text: Quand une règle de validité ou un calcul devient nécessaire à la lecture ou à l'écriture.
        correct: true
      - text: Jamais, une propriété est plus lente et donc déconseillée.
    explanation: Python permet de passer d'un attribut à une propriété sans changer le code appelant ; on le fait donc au moment où le besoin apparaît.
    difficulty: difficile
  - type: single
    prompt: |-
      Quelle est l'erreur de cette classe ?

      ```python
      class Membre:
          def __init__(nom):
              self.nom = nom
      ```
    choices:
      - text: Il manque un `return` dans le constructeur.
      - text: Le constructeur doit recevoir `self` en premier paramètre.
        correct: true
      - text: Un constructeur ne peut pas affecter d'attribut.
    explanation: Python passe l'objet comme premier argument. Sans paramètre `self`, `nom` reçoit l'objet et `self` n'existe pas dans le corps.
    difficulty: moyen
````
