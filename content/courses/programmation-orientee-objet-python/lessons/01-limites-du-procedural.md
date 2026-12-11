---
title: Les limites du procédural
summary: Voir sur un exemple concret pourquoi des fonctions et des dictionnaires ne suffisent plus, et ce que la programmation orientée objet apporte.
duration: 25
kind: lesson
preview: true
---

Vous gérez le catalogue d'une petite bibliothèque avec des dictionnaires et des fonctions. Tout marche, jusqu'au jour où un collègue écrit `livre["exemplaires"] = -3` et que le programme continue comme si de rien n'était. Personne n'a rien vérifié, et le bug n'apparaîtra que trois écrans plus loin. Cette leçon explique pourquoi ce genre de problème est structurel, et comment les objets le résolvent.

**Objectifs** : à la fin de cette leçon, vous saurez

- repérer les faiblesses d'un code qui sépare les données des fonctions qui les manipulent ;
- expliquer l'idée centrale de la programmation orientée objet (POO) ;
- décider si un morceau de code mérite de devenir une classe.

## Le point de départ : des dictionnaires et des fonctions

Commençons par la façon la plus naturelle d'écrire ce programme quand on connaît les fondamentaux de Python. Un livre est un dictionnaire ; les opérations sont des fonctions qui reçoivent ce dictionnaire.

```python run
def creer_livre(titre, auteur, exemplaires):
    return {"titre": titre, "auteur": auteur, "exemplaires": exemplaires}

def emprunter(livre):
    livre["exemplaires"] -= 1

def rendre(livre):
    livre["exemplaires"] += 1

def afficher(livre):
    print(f'{livre["titre"]} ({livre["auteur"]}) : {livre["exemplaires"]} exemplaire(s)')

dune = creer_livre("Dune", "Frank Herbert", 2)
emprunter(dune)
afficher(dune)
rendre(dune)
afficher(dune)
```

C'est lisible et court. Pour un script de dix lignes, c'est même le bon choix. Le problème n'est pas ici : il apparaît quand le programme grandit et que d'autres personnes (ou vous, dans six mois) le modifient.

## Où le procédural casse

Reprenez le code précédent et ajoutez-y trois situations qui arrivent dans tous les projets réels.

```python run
def creer_livre(titre, auteur, exemplaires):
    return {"titre": titre, "auteur": auteur, "exemplaires": exemplaires}

def emprunter(livre):
    livre["exemplaires"] -= 1

dune = creer_livre("Dune", "Frank Herbert", 1)

# 1. Rien n'empêche d'emprunter un livre qui n'est plus disponible
emprunter(dune)
emprunter(dune)
print("Stock :", dune["exemplaires"])

# 2. Rien n'empêche de saisir une donnée absurde
dune["exemplaires"] = -3
print("Stock :", dune["exemplaires"])

# 3. Une faute de frappe crée une clé de plus, sans erreur
dune["exemplaire"] = 5
print("Stock réel :", dune["exemplaires"], "| clé fantôme :", dune["exemplaire"])
```

Chaque situation illustre un défaut différent.

1. **Les règles métier sont dispersées.** « On ne peut pas emprunter un livre sans exemplaire » devrait être vérifié à *un seul* endroit. Ici, chaque appelant doit y penser, et un seul oubli suffit.
2. **Les données ne sont pas protégées.** Un dictionnaire accepte n'importe quelle valeur pour n'importe quelle clé. Aucune garantie que `exemplaires` soit toujours un entier positif.
3. **La structure n'est pas imposée.** Une faute de frappe crée silencieusement une nouvelle clé au lieu de lever une erreur. Et si l'on décide de renommer `exemplaires` en `stock`, il faut retrouver tous les endroits du code qui utilisent l'ancienne clé.

À ces trois défauts s'ajoute un quatrième, plus subtil : rien ne dit **quelles fonctions** vont avec **quelles données**. Rien n'empêche d'appeler `emprunter` avec un dictionnaire qui représente autre chose qu'un livre.

:::warning Ce n'est pas un problème de discipline
« Il suffit d'être rigoureux » ne passe pas à l'échelle. Dans une équipe, ou simplement avec le temps, quelqu'un oubliera la vérification. Un bon design rend la **bonne** utilisation facile et la **mauvaise** impossible, ou au moins bruyante.
:::

## L'idée de la POO : regrouper données et comportement

La programmation orientée objet répond à ces défauts par une idée simple : **regrouper dans une même entité les données et les fonctions qui les manipulent**, et faire en sorte que les données ne soient modifiables que par ces fonctions.

Voici la même fonctionnalité écrite avec une classe. Ne cherchez pas à tout comprendre : la syntaxe est détaillée dans la leçon suivante. Observez surtout *où* se trouve la règle métier.

```python run
class Livre:
    def __init__(self, titre, auteur, exemplaires):
        self.titre = titre
        self.auteur = auteur
        self.exemplaires = exemplaires

    def emprunter(self):
        if self.exemplaires == 0:
            raise ValueError(f"Plus d'exemplaire disponible pour « {self.titre} »")
        self.exemplaires -= 1

    def rendre(self):
        self.exemplaires += 1

dune = Livre("Dune", "Frank Herbert", 1)
dune.emprunter()
try:
    dune.emprunter()
except ValueError as erreur:
    print("Refusé :", erreur)
```

La règle « pas d'emprunt sans exemplaire » est écrite **une seule fois**, dans la méthode `emprunter`. Tous les appelants en bénéficient. Les leçons suivantes ajouteront la protection des attributs (encapsulation) pour fermer complètement la porte aux valeurs absurdes.

```mermaid
%% caption: Deux façons d'organiser le même programme
flowchart LR
  subgraph Procedural[Procédural]
    D1[(dictionnaire livre)]
    F1[emprunter]
    F2[rendre]
    F3[afficher]
    F1 --> D1
    F2 --> D1
    F3 --> D1
  end
  subgraph Objet[Orienté objet]
    L[Livre]
    L --- A[titre, auteur, exemplaires]
    L --- M[emprunter, rendre, afficher]
  end
```

:::definition Programmation orientée objet
Un style de programmation où le code est organisé en **objets** : chacun regroupe des **données** (ses attributs) et les **opérations** qui s'appliquent à ces données (ses méthodes). Un programme devient un ensemble d'objets qui collaborent en s'envoyant des messages, c'est-à-dire en appelant des méthodes.
:::

## Quand passer à l'objet ?

Ce n'est pas une religion : beaucoup de bons programmes Python mélangent fonctions et classes. Voici des signaux qui indiquent qu'une classe va aider.

| Signal | Exemple dans la bibliothèque |
| --- | --- |
| Plusieurs fonctions reçoivent les **mêmes** données en premier paramètre | `emprunter(livre)`, `rendre(livre)`, `afficher(livre)` |
| Les données ont des **règles de validité** (invariants) | Un stock ne peut pas être négatif |
| Plusieurs entités du même type coexistent avec chacune son état | Mille livres, chacun avec son stock |
| Le même concept apparaît à plusieurs endroits du code | Le « livre » sert au catalogue, aux emprunts, aux statistiques |

:::tip Question à se poser
« Si je change la représentation interne de cette donnée, combien d'endroits du code dois-je modifier ? » Si la réponse est « beaucoup », il manque une frontière, donc probablement une classe.
:::

À l'inverse, une fonction pure qui transforme une valeur en une autre (par exemple convertir des euros en centimes) n'a aucune raison de devenir une classe. Ne créez pas une classe `Calculateur` avec une seule méthode : une fonction suffit.

Mettez ces notions en pratique avec l'exercice suivant : vous allez corriger l'une des fonctions du code procédural pour qu'elle protège le stock.

```exercise
title: Protéger le stock dans une fonction
language: python
instructions: |-
  Dans le code procédural, `emprunter(livre)` laisse le stock devenir négatif.

  Modifiez-la pour que :

  - si `livre["exemplaires"]` vaut `0`, elle lève une `ValueError` **sans** modifier le livre ;
  - sinon, elle retire un exemplaire.

  Exemple : avec `{"titre": "Dune", "exemplaires": 1}`, un premier appel ramène le stock à `0`, un second appel lève `ValueError`.
starter: |-
  def emprunter(livre):
      livre["exemplaires"] -= 1
solution: |-
  def emprunter(livre):
      if livre["exemplaires"] == 0:
          raise ValueError("Plus d'exemplaire disponible")
      livre["exemplaires"] -= 1
tests: |-
  livre = {"titre": "Dune", "exemplaires": 1}
  emprunter(livre)
  assert livre["exemplaires"] == 0
  try:
      emprunter(livre)
      assert False, "ValueError attendue"
  except ValueError:
      pass
  assert livre["exemplaires"] == 0, "le stock ne doit pas changer en cas de refus"
  autre = {"titre": "Emma", "exemplaires": 3}
  emprunter(autre)
  assert autre["exemplaires"] == 2
hints:
  - Testez la valeur avant de la modifier.
  - "`raise ValueError(\"message\")` interrompt la fonction."
  - Le `raise` doit se trouver avant la ligne qui décrémente.
```

Cette correction fonctionne, mais elle ne règle qu'une partie du problème : la règle est dans une fonction que n'importe quel code peut contourner en modifiant le dictionnaire directement. Seule une classe qui contrôle l'accès à ses données peut offrir une vraie garantie.

Associez maintenant chaque défaut du procédural à la notion de POO qui y répond.

```match
title: Problème et réponse de la POO
instructions: Reliez chaque difficulté à la notion qui la résout.
pairs:
  - [Les règles métier sont dispersées, Les méthodes regroupent le comportement dans la classe]
  - [Des valeurs absurdes entrent dans les données, "L'encapsulation contrôle l'accès aux attributs"]
  - [Une faute de frappe crée une clé fantôme, Le constructeur déclare la structure à un seul endroit]
  - [Rien ne lie les fonctions aux données, Les méthodes appartiennent à la classe]
```

```quiz
title: Quiz — limites du procédural
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Dans le code procédural de la leçon, quel est le principal risque lié à la règle « on ne peut pas emprunter sans exemplaire » ?
    choices:
      - text: Elle ne peut pas être écrite en Python.
      - text: Elle doit être vérifiée par chaque appelant, donc un seul oubli suffit à corrompre les données.
        correct: true
      - text: Elle ralentit fortement le programme.
      - text: Les dictionnaires interdisent les valeurs négatives.
        feedback: Au contraire, un dictionnaire accepte n'importe quelle valeur.
    explanation: Quand la règle n'est pas centralisée, chaque appelant doit la réimplémenter ; l'oubli n'est pas détecté. La performance n'est pas en cause.
    difficulty: facile
  - type: truefalse
    prompt: Une faute de frappe sur une clé de dictionnaire (`livre["exemplaire"] = 5`) provoque toujours une erreur immédiate.
    answer: false
    explanation: Affecter une clé inexistante crée simplement une nouvelle clé. L'erreur n'apparaît que plus tard, à la lecture de l'ancienne clé, ou jamais.
    difficulty: facile
  - type: single
    prompt: Laquelle de ces situations justifie le plus de créer une classe ?
    choices:
      - text: Une fonction qui convertit des degrés Celsius en Fahrenheit.
      - text: Cinq fonctions qui prennent toutes le même dictionnaire « compte » et doivent maintenir son solde cohérent.
        correct: true
      - text: Un script qui affiche une seule fois « Bonjour ».
      - text: Une fonction qui additionne deux nombres.
    explanation: Plusieurs fonctions partageant la même donnée avec des règles de validité forment un objet. Les autres cas sont des transformations simples, pour lesquelles une fonction suffit.
    difficulty: moyen
  - type: multiple
    prompt: Que regroupe un objet, selon la définition de la POO ?
    choices:
      - text: Des données (attributs)
        correct: true
      - text: Des opérations sur ces données (méthodes)
        correct: true
      - text: Uniquement des fonctions sans état
      - text: Les fichiers du projet
    explanation: Un objet associe un état (attributs) et un comportement (méthodes). Une collection de fonctions sans état n'est pas un objet, et l'organisation des fichiers est une autre question.
    difficulty: moyen
```

:::remember À retenir
- Les dictionnaires et fonctions suffisent pour de petits scripts, mais dispersent les règles métier et ne protègent pas les données.
- La POO regroupe **données** (attributs) et **comportement** (méthodes) dans une même entité, un **objet**.
- Une règle écrite dans une méthode est écrite une seule fois pour tous les appelants.
- Une classe se justifie quand plusieurs fonctions partagent les mêmes données ou quand ces données ont des règles de validité.
- Il ne faut pas créer une classe pour une simple transformation : une fonction suffit.

Dans la leçon suivante, vous allez écrire vos premières classes, avec leur constructeur et leurs méthodes.
:::
