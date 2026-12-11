---
title: Bonnes pratiques (PEP 8) et débogage méthodique
summary: Écrire du code lisible selon les conventions de Python et traquer les bugs avec une méthode plutôt qu'au hasard.
duration: 30
kind: lesson
---

Un programme est lu bien plus souvent qu'il n'est écrit : par vos collègues, par votre correcteur, par vous-même dans six mois. Un code qui marche mais qu'on ne comprend pas est une dette. Et quand il ne marche pas, la différence entre un débutant frustré et un développeur efficace tient à une chose : une **méthode** pour trouver le bug.

À la fin de cette leçon, vous saurez :

- appliquer les conventions de nommage et de style de PEP 8 ;
- écrire un code lisible (noms parlants, constantes, fonctions courtes) ;
- distinguer erreur de syntaxe, erreur d'exécution et erreur de logique ;
- déboguer avec une méthode en quatre étapes.

## Écrire un code lisible : PEP 8

**PEP 8** est le guide de style officiel de Python. Il ne s'agit pas de goûts personnels : tous les projets Python suivent ces conventions, ce qui permet à chacun de lire le code des autres sans effort.

| Élément | Convention | Exemple |
| --- | --- | --- |
| Variables et fonctions | `minuscules_avec_tirets_bas` | `prix_ttc`, `calculer_moyenne` |
| Constantes | `MAJUSCULES_AVEC_TIRETS_BAS` | `TAUX_TVA = 0.20` |
| Classes (plus tard) | `CamelCase` | `CompteBancaire` |
| Indentation | 4 espaces (jamais de tabulation mélangée) | |
| Opérateurs | une espace de chaque côté | `a = b + 1` |
| Virgules | espace après, pas avant | `f(a, b)` |
| Longueur de ligne | 79 caractères environ | |
| Imports | en haut du fichier, un par ligne | `import math` |

Comparez ces deux versions du même programme.

```python run
# Version illisible
def f(a,b):
    x=a*b*0.2
    return x
print(f(100,3))

# Version lisible
TAUX_TVA = 0.20

def montant_tva(prix_unitaire, quantite):
    """Renvoie la TVA sur un achat."""
    return prix_unitaire * quantite * TAUX_TVA

print(montant_tva(100, 3))
```

Trois changements rendent la seconde version bien supérieure : des **noms qui disent ce qu'ils contiennent**, une **constante nommée** à la place du « nombre magique » `0.2`, et une **docstring**.

:::tip Les noms sont la meilleure documentation
Un nom doit répondre à « qu'est-ce que c'est ? » (`liste_notes`, `age_max`) ou « que fait-elle ? » (`calculer_moyenne`, `est_majeur`). Évitez les noms d'une lettre (sauf `i`, `n`, `x` dans de très courtes boucles ou formules), les abréviations obscures (`tmp2`, `dat`) et les noms qui masquent des fonctions de Python (`list`, `sum`, `str`, `max`).
:::

:::warning Masquer une fonction native
Si vous écrivez `sum = 0` puis, plus loin, `sum([1, 2, 3])`, vous obtenez une `TypeError` : votre variable a remplacé la fonction `sum`. Choisissez `somme` ou `total` à la place.
:::

D'autres réflexes rendent le code durable : une fonction fait **une seule chose** et tient à l'écran ; on ne **duplique** pas du code (si vous copiez-collez, créez une fonction) ; les commentaires expliquent le **pourquoi**, pas le **quoi**. Des outils comme `ruff` ou `flake8` vérifient automatiquement le style.

## Les trois familles d'erreurs

| Famille | Quand ? | Exemple | Difficulté |
| --- | --- | --- | --- |
| Erreur de **syntaxe** | avant l'exécution | parenthèse oubliée, `:` manquant | facile : Python indique la ligne |
| Erreur d'**exécution** | pendant l'exécution | `ZeroDivisionError`, `KeyError` | moyenne : la *traceback* indique où |
| Erreur de **logique** | jamais signalée ! | résultat faux sans message | difficile : il faut la détecter |

Les erreurs de logique sont les plus sournoises, car le programme « fonctionne ». Seuls des **tests** ou une relecture attentive les révèlent, ce qui justifie les `assert` vus plus tôt.

## Une méthode de débogage en quatre étapes

Face à un bug, ne modifiez pas le code au hasard. Procédez ainsi.

```mermaid
%% caption: Méthode de débogage en quatre étapes
flowchart LR
  A[1. Reproduire<br/>le bug] --> B[2. Localiser<br/>où ça dévie]
  B --> C[3. Comprendre<br/>pourquoi]
  C --> D[4. Corriger<br/>et re-tester]
  D -.->|autre cas ?| A
```

1. **Reproduire** : trouvez une entrée minimale qui provoque le problème, de façon fiable.
2. **Localiser** : lisez la traceback de bas en haut (la dernière ligne donne l'erreur, celles du dessus la chaîne d'appels). Sans exception, affichez les valeurs intermédiaires avec `print` pour repérer l'endroit où la réalité s'écarte de ce que vous attendiez.
3. **Comprendre** : formulez une hypothèse précise (« la boucle s'arrête un tour trop tôt »), vérifiez-la, plutôt que de tout réécrire.
4. **Corriger** puis **re-tester** : ajoutez un `assert` qui aurait détecté le bug pour qu'il ne revienne pas.

```python run
def somme_jusqua(n):
    """Renvoie 1 + 2 + ... + n (version buguée)."""
    total = 0
    for k in range(1, n):
        total += k
        print(f"  k={k} total={total}")      # trace de débogage
    return total

print(somme_jusqua(4))   # attendu : 10
```

La trace montre que `k` s'arrête à 3 : `range(1, n)` exclut `n`. L'hypothèse est confirmée ; la correction est `range(1, n + 1)`. Pour inspecter le code pas à pas, Python propose aussi la fonction `breakpoint()`, qui ouvre un débogueur interactif dans un terminal.

:::example Le canard en plastique
Les développeurs expliquent parfois leur code, ligne à ligne, à un canard en plastique posé sur le bureau. Formuler à voix haute ce que chaque ligne fait *vraiment* révèle souvent l'écart avec ce qu'on croyait écrire.
:::

## Pratiquons

```exercise
title: Corriger l'erreur d'une unité
language: python
instructions: |-
  La fonction `somme_jusqua(n)` doit renvoyer `1 + 2 + ... + n`, mais elle contient un bug. Trouvez-le et corrigez-le.
starter: |-
  def somme_jusqua(n):
      total = 0
      for k in range(1, n):
          total += k
      return total
solution: |-
  def somme_jusqua(n):
      total = 0
      for k in range(1, n + 1):
          total += k
      return total
tests: |-
  assert somme_jusqua(4) == 10
  assert somme_jusqua(1) == 1
  assert somme_jusqua(0) == 0
  assert somme_jusqua(100) == 5050
hints:
  - Testez `somme_jusqua(4)` et comparez avec le résultat attendu, 10.
  - Quelles valeurs prend `k` pour `range(1, 4)` ?
  - La borne de fin de `range` est exclue.
```

```exercise
title: Corriger une erreur de logique
language: python
instructions: |-
  Une année est bissextile si elle est divisible par 4, **sauf** les années divisibles par 100, qui ne le sont que si elles sont aussi divisibles par 400. La fonction ci-dessous oublie les exceptions. Corrigez-la.
starter: |-
  def est_bissextile(annee):
      return annee % 4 == 0
solution: |-
  def est_bissextile(annee):
      return annee % 4 == 0 and (annee % 100 != 0 or annee % 400 == 0)
tests: |-
  assert est_bissextile(2024) is True
  assert est_bissextile(2023) is False
  assert est_bissextile(1900) is False
  assert est_bissextile(2000) is True
  assert est_bissextile(2100) is False
hints:
  - Dressez la liste des quatre cas, du plus précis au plus général (400, 100, 4, autres).
  - Les années séculaires (1900, 2100) ne sont pas bissextiles, mais 2000 l'est.
  - "Une expression possible : `annee % 4 == 0 and (annee % 100 != 0 or annee % 400 == 0)`."
```

```exercise
title: Du code lisible
language: python
instructions: |-
  Réécrivez cette fonction cryptique selon PEP 8 : créez une constante `TAUX_TVA` égale à `0.20` et une fonction `prix_ttc(prix_ht)` qui renvoie le prix toutes taxes comprises. Le comportement doit rester identique : `prix_ttc(100)` vaut 120.
starter: |-
  def f(a):
      return a*1.2
solution: |-
  TAUX_TVA = 0.20

  def prix_ttc(prix_ht):
      """Renvoie le prix toutes taxes comprises."""
      return prix_ht * (1 + TAUX_TVA)
tests: |-
  assert TAUX_TVA == 0.20
  assert round(prix_ttc(100), 2) == 120
  assert round(prix_ttc(0), 2) == 0
  assert round(prix_ttc(19.99), 2) == 23.99
hints:
  - Une constante se note en majuscules, au niveau du fichier.
  - Le prix TTC est `prix_ht * (1 + TAUX_TVA)`.
```

```match
title: Famille d'erreur
instructions: Associez chaque situation à la famille d'erreur correspondante.
pairs:
  - ["Il manque deux-points après un if", "Erreur de syntaxe"]
  - ["Le programme plante avec KeyError", "Erreur d'exécution"]
  - ["Le programme termine mais affiche un total faux", "Erreur de logique"]
  - ["Une division par une saisie égale à zéro", "Erreur d'exécution"]
```

## Quiz de fin de leçon

````quiz
title: Quiz — Bonnes pratiques et débogage
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Selon PEP 8, quel nom convient pour une fonction qui calcule la moyenne ?
    choices:
      - text: "`CalculerMoyenne`"
        feedback: Le CamelCase est réservé aux classes.
      - text: "`calculer_moyenne`"
        correct: true
      - text: "`MOYENNE`"
    explanation: Fonctions et variables s'écrivent en minuscules séparées par des tirets bas. Les majuscules sont réservées aux constantes.
    difficulty: facile
  - type: truefalse
    prompt: Un programme qui s'exécute sans afficher d'erreur est forcément correct.
    answer: false
    explanation: "Une erreur de logique ne déclenche aucun message : le programme tourne mais produit un mauvais résultat. D'où l'intérêt des tests."
    difficulty: facile
  - type: single
    prompt: |-
      Quel est le problème de ce code ?

      ```python
      max = 10
      print(max([3, 8, 1]))
      ```
    choices:
      - text: Il n'y a aucun problème.
      - text: "La variable `max` a remplacé la fonction native `max`, d'où une `TypeError`."
        correct: true
      - text: "`max` doit s'écrire en majuscules."
    explanation: "Après `max = 10`, le nom `max` désigne l'entier 10, qu'on ne peut pas appeler. Choisissez un autre nom (`maximum`, `valeur_max`)."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de la méthode de débogage.
    items:
      - Reproduire le bug avec un cas minimal
      - Localiser l'endroit où le programme dévie
      - Formuler et vérifier une hypothèse sur la cause
      - Corriger puis ajouter un test
    explanation: On ne corrige qu'après avoir compris. Le test final évite la réapparition du bug.
    difficulty: moyen
  - type: multiple
    prompt: Quelles pratiques améliorent la lisibilité d'un programme ?
    choices:
      - text: Remplacer un nombre magique par une constante nommée
        correct: true
      - text: Donner des noms parlants aux variables
        correct: true
      - text: Copier-coller le même bloc plutôt que créer une fonction
        feedback: La duplication multiplie les endroits à corriger quand un bug apparaît.
      - text: Écrire des commentaires qui expliquent le pourquoi
        correct: true
    explanation: Noms parlants, constantes, fonctions courtes et commentaires utiles rendent le code compréhensible ; la duplication le fragilise.
    difficulty: moyen
````

:::remember À retenir
- Suivez PEP 8 : `snake_case` pour variables et fonctions, `MAJUSCULES` pour les constantes, 4 espaces d'indentation.
- Des noms parlants, des constantes nommées, des fonctions courtes et des docstrings valent mieux que des commentaires partout.
- Trois familles d'erreurs : syntaxe, exécution, logique ; la dernière ne se détecte qu'avec des tests.
- Déboguez avec méthode : reproduire, localiser (traceback, `print`), comprendre, corriger et tester.

Vous avez parcouru tout le programme du cours : faites le point avec le quiz du module, puis réalisez le mini-projet.
:::
