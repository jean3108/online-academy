---
title: Encapsulation et propriétés
summary: Protéger l'état d'un objet avec les conventions de nommage et les propriétés, et garantir qu'il reste toujours valide.
duration: 30
kind: lesson
---

Votre classe `Livre` écrit proprement la règle « pas d'emprunt sans exemplaire », mais un collègue peut toujours écrire `dune.exemplaires = -10` et contourner votre méthode. L'objet est alors dans un état impossible, et chaque méthode qui s'appuie sur lui devient suspecte. L'**encapsulation** consiste à garder la maîtrise de l'état d'un objet : seul le code de la classe le modifie, et il le fait toujours en respectant les règles.

**Objectifs** : à la fin de cette leçon, vous saurez

- distinguer l'interface publique d'une classe de son implémentation interne ;
- utiliser les conventions `_attribut` et `__attribut` à bon escient ;
- écrire une propriété en lecture seule et une propriété avec validation.

## Public, protégé, privé : des conventions

La plupart des langages objets (Java, C#) possèdent un mot-clé `private` appliqué par le compilateur. Python a choisi une autre voie : on **fait confiance** aux développeurs, et on leur signale par le nom ce qui est interne.

| Nom | Signification | Appliqué par Python ? |
| --- | --- | --- |
| `titre` | Public : fait partie de l'interface, utilisable de l'extérieur | n/a |
| `_exemplaires` | « Protégé » : usage interne à la classe et à ses classes filles | Non, simple convention |
| `__code` | « Privé » : Python renomme l'attribut pour éviter les collisions | Partiellement (voir ci-dessous) |

```python run
class Livre:
    def __init__(self, titre, exemplaires):
        self.titre = titre             # public
        self._exemplaires = exemplaires  # interne par convention
        self.__code = "L-0001"           # renommé par Python

dune = Livre("Dune", 3)
print(dune._exemplaires)     # fonctionne, mais vous enfreignez la convention
print(dune._Livre__code)     # le nom réel de __code
print(dir(dune))
```

Le préfixe `__` déclenche le **name mangling** : `__code` devient `_Livre__code`. L'objectif n'est pas la sécurité (on peut toujours écrire le nom complet) mais d'éviter qu'une classe fille écrase par accident l'attribut de sa mère. Dans la pratique, **un seul underscore suffit** presque toujours.

:::definition Encapsulation
Principe consistant à regrouper l'état d'un objet et les opérations qui le manipulent, et à **restreindre l'accès direct** à cet état. L'extérieur utilise l'**interface publique** (méthodes et propriétés) ; les détails internes peuvent changer sans casser le code appelant.
:::

## Les propriétés : un attribut qui réfléchit

Les langages classiques demandent d'écrire `getExemplaires()` et `setExemplaires(n)` pour tous les attributs. Python propose mieux : le décorateur `@property` permet d'écrire du code d'appel qui ressemble à un simple attribut (`dune.exemplaires`), tout en exécutant une méthode.

Commençons par une propriété **en lecture seule**, parfaite pour une valeur calculée.

```python run
class Livre:
    def __init__(self, titre, exemplaires):
        self.titre = titre
        self._exemplaires = exemplaires

    @property
    def exemplaires(self):
        return self._exemplaires

    @property
    def disponible(self):
        return self._exemplaires > 0

dune = Livre("Dune", 0)
print(dune.exemplaires, dune.disponible)   # 0 False

try:
    dune.disponible = True
except AttributeError as erreur:
    print("Refusé :", erreur)
```

Pour l'utilisateur de la classe, `dune.disponible` se lit comme un attribut, sans parenthèses. Mais il ne peut pas l'écrire : l'affectation lève une `AttributeError`.

## Valider avec un mutateur (setter)

Pour autoriser l'écriture **sous conditions**, on ajoute un setter avec `@nom.setter`. C'est l'endroit idéal pour vérifier qu'une valeur respecte les invariants de la classe.

```python run
class Livre:
    def __init__(self, titre, exemplaires):
        self.titre = titre
        self.exemplaires = exemplaires   # passe par le setter, donc validé dès la création

    @property
    def exemplaires(self):
        return self._exemplaires

    @exemplaires.setter
    def exemplaires(self, valeur):
        if not isinstance(valeur, int):
            raise TypeError("Le nombre d'exemplaires doit être un entier")
        if valeur < 0:
            raise ValueError("Le nombre d'exemplaires ne peut pas être négatif")
        self._exemplaires = valeur

dune = Livre("Dune", 2)
dune.exemplaires = 5
print(dune.exemplaires)

for valeur in (-3, 2.5):
    try:
        dune.exemplaires = valeur
    except (TypeError, ValueError) as erreur:
        print(type(erreur).__name__, ":", erreur)
```

Deux détails importants.

- Le constructeur écrit `self.exemplaires = exemplaires` (sans underscore) : la valeur initiale passe aussi par la validation. Un objet **ne peut donc jamais être créé** dans un état invalide.
- Les données sont réellement stockées dans `_exemplaires`. La propriété est la porte d'entrée, l'attribut `_` est la pièce de derrière.

:::warning Récursion infinie
Dans le setter, n'écrivez jamais `self.exemplaires = valeur` : cela rappelle le setter, qui se rappelle, jusqu'à une `RecursionError`. Le stockage se fait toujours dans un autre nom, `self._exemplaires`.
:::

:::tip Pourquoi commencer par un attribut public ?
En Python, vous pouvez démarrer avec un simple attribut `self.exemplaires`, puis le transformer en propriété le jour où une validation devient nécessaire, **sans changer une seule ligne du code appelant**. N'écrivez donc pas de getters et de setters « au cas où » : ajoutez-les quand une règle l'exige.
:::

## Mettre l'encapsulation au service de l'invariant

Un **invariant** est une propriété qui doit toujours être vraie pour un objet valide (ici : « le nombre d'exemplaires est un entier positif ou nul »). L'encapsulation sert à le garantir : le constructeur l'établit, chaque méthode le préserve.

```mermaid
%% caption: L'extérieur ne voit que l'interface publique
classDiagram
  class Livre {
    +str titre
    -int _exemplaires
    +exemplaires int
    +disponible bool
    +emprunter()
    +rendre()
  }
```

Reprenons `emprunter` et `rendre` : elles passent désormais par la propriété, donc par la validation.

```python run
class Livre:
    def __init__(self, titre, exemplaires):
        self.titre = titre
        self.exemplaires = exemplaires

    @property
    def exemplaires(self):
        return self._exemplaires

    @exemplaires.setter
    def exemplaires(self, valeur):
        if valeur < 0:
            raise ValueError("Stock négatif impossible")
        self._exemplaires = valeur

    def emprunter(self):
        self.exemplaires -= 1   # lève ValueError si le stock tombait sous zéro

dune = Livre("Dune", 1)
dune.emprunter()
try:
    dune.emprunter()
except ValueError as erreur:
    print("Refusé :", erreur, "| stock :", dune.exemplaires)
```

Ici, l'invariant est protégé à **un seul endroit** : le setter. `emprunter` n'a plus besoin de refaire le test.

## À vous de jouer

Écrivez une propriété avec validation.

```exercise
title: Un livre au stock toujours valide
language: python
instructions: |-
  Complétez la classe `Livre` :

  - `exemplaires` est une **propriété** ; son setter lève `TypeError` si la valeur n'est pas un entier (`int`) et `ValueError` si elle est négative ;
  - `disponible` est une propriété **en lecture seule** qui vaut `True` quand il reste au moins un exemplaire ;
  - le constructeur doit lui aussi valider le stock initial.
starter: |-
  class Livre:
      def __init__(self, titre, exemplaires):
          self.titre = titre
          self.exemplaires = exemplaires
solution: |-
  class Livre:
      def __init__(self, titre, exemplaires):
          self.titre = titre
          self.exemplaires = exemplaires

      @property
      def exemplaires(self):
          return self._exemplaires

      @exemplaires.setter
      def exemplaires(self, valeur):
          if not isinstance(valeur, int):
              raise TypeError("entier attendu")
          if valeur < 0:
              raise ValueError("stock négatif")
          self._exemplaires = valeur

      @property
      def disponible(self):
          return self._exemplaires > 0
tests: |-
  dune = Livre("Dune", 2)
  assert dune.exemplaires == 2
  assert dune.disponible is True
  dune.exemplaires = 0
  assert dune.disponible is False
  try:
      dune.exemplaires = -1
      assert False, "ValueError attendue"
  except ValueError:
      pass
  assert dune.exemplaires == 0
  try:
      dune.exemplaires = "3"
      assert False, "TypeError attendue"
  except TypeError:
      pass
  try:
      Livre("Emma", -5)
      assert False, "le constructeur doit valider"
  except ValueError:
      pass
  try:
      dune.disponible = True
      assert False, "disponible doit être en lecture seule"
  except AttributeError:
      pass
hints:
  - "Stockez la valeur dans `self._exemplaires` et exposez-la avec `@property`."
  - "Le setter se déclare avec `@exemplaires.setter`, juste après la propriété."
  - "Une propriété sans setter est en lecture seule : l'affectation lève `AttributeError`."
```

Remettez maintenant le setter dans le bon ordre.

```parsons
title: Un setter avec validation
language: python
lines:
  - "    @property"
  - "    def prix(self):"
  - "        return self._prix"
  - "    @prix.setter"
  - "    def prix(self, valeur):"
  - "        if valeur < 0:"
  - "            raise ValueError(\"prix négatif\")"
  - "        self._prix = valeur"
distractors:
  - "        self.prix = valeur"
```

```fill
title: Convention de nommage
instructions: Complétez avec le préfixe qui convient.
code: true
language: python
text: |-
  class Membre:
      def __init__(self, nom, code):
          self.nom = nom            # public
          self.{{_}}code = code     # interne par convention
          self.{{__}}secret = 1     # renommé par Python (name mangling)
```

````quiz
title: Quiz — encapsulation et propriétés
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Que se passe-t-il quand on écrit `obj._valeur` depuis l'extérieur de la classe ?
    choices:
      - text: Python lève une `AttributeError` car l'attribut est privé.
        feedback: Python n'a pas de visibilité stricte ; l'underscore est une convention.
      - text: L'accès fonctionne ; c'est une convention de ne pas le faire.
        correct: true
      - text: Python renomme automatiquement l'attribut.
        feedback: C'est le rôle du double underscore, pas du simple.
    explanation: Un underscore initial signale un usage interne, sans aucune interdiction technique.
    difficulty: facile
  - type: single
    prompt: |-
      Que provoque ce code ?

      ```python
      class A:
          @property
          def x(self):
              return 1

      a = A()
      a.x = 2
      ```
    choices:
      - text: "`a.x` vaut maintenant `2`."
      - text: Une `AttributeError`, car la propriété n'a pas de setter.
        correct: true
      - text: Une `TypeError`.
    explanation: Une propriété définie uniquement avec `@property` est en lecture seule.
    difficulty: moyen
  - type: single
    prompt: |-
      Quel est le bug de ce setter ?

      ```python
      @exemplaires.setter
      def exemplaires(self, valeur):
          if valeur < 0:
              raise ValueError("négatif")
          self.exemplaires = valeur
      ```
    choices:
      - text: Il manque un `return`.
      - text: "`self.exemplaires = valeur` rappelle le setter à l'infini ; il faut écrire dans `self._exemplaires`."
        correct: true
      - text: Un setter ne peut pas lever d'exception.
    explanation: L'affectation passe par la propriété elle-même, d'où une `RecursionError`. Le stockage réel doit utiliser un autre nom.
    difficulty: moyen
  - type: truefalse
    prompt: "Écrire `self.exemplaires = exemplaires` dans `__init__` (avec un setter défini) valide aussi la valeur initiale."
    answer: true
    explanation: L'affectation appelle le setter, donc la validation s'exécute dès la création de l'objet.
    difficulty: moyen
  - type: short
    prompt: "Quel décorateur transforme une méthode en attribut calculé accessible sans parenthèses ?"
    answers:
      - "@property"
      - property
    placeholder: Un décorateur
    explanation: "`@property` permet d'écrire `obj.nom` au lieu de `obj.nom()`."
    difficulty: facile
````

:::remember À retenir
- L'encapsulation protège l'état d'un objet ; l'extérieur passe par l'interface publique.
- En Python, `_x` est une convention d'usage interne ; `__x` déclenche le name mangling, sans sécurité réelle.
- `@property` crée un attribut calculé ; `@x.setter` ajoute une écriture contrôlée.
- Validez dans le setter et affectez dans le constructeur via la propriété : l'objet est valide dès sa naissance.
- Commencez simple (attribut public) et passez à la propriété quand une règle l'exige.

Votre `Livre` est maintenant robuste. Dans le quiz de module qui suit, vous allez vérifier l'ensemble de ces notions.
:::
