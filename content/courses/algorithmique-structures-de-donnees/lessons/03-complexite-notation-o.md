---
title: Complexité en temps et en espace, notation O
summary: Compter les opérations, comparer des croissances et classer un algorithme avec la notation O.
duration: 35
kind: lesson
---

Deux fonctions donnent le même résultat. L'une met 0,01 seconde sur 1 000 éléments ; l'autre, 0,05 seconde. Laquelle est la meilleure ? Impossible de répondre sans savoir ce qui se passe avec **un million** d'éléments : l'une peut rester raisonnable, l'autre devenir inutilisable. La **complexité** mesure cette évolution, indépendamment de la machine.

À la fin de cette leçon, vous saurez :

- compter les opérations élémentaires d'un programme en fonction de la taille `n` des données ;
- classer un algorithme avec la notation O (constante, logarithmique, linéaire, quasi-linéaire, quadratique, exponentielle) ;
- distinguer cas le pire, cas moyen et cas le meilleur, ainsi que complexité en temps et en espace.

## Compter plutôt que chronométrer

Un chronomètre dépend de la machine, du langage et de la charge du moment. On préfère **compter** les opérations élémentaires (comparaison, affectation, addition) en fonction de la **taille de l'entrée** `n`. Ici, `n` est la longueur de la liste.

```python run
def compter_recherche(valeurs, cible):
    comparaisons = 0
    for v in valeurs:
        comparaisons += 1
        if v == cible:
            break
    return comparaisons

liste = list(range(1000))
print("meilleur cas :", compter_recherche(liste, 0))
print("pire cas     :", compter_recherche(liste, 999))
print("absent       :", compter_recherche(liste, -1))
```

Le meilleur cas coûte 1 comparaison ; le pire, 1 000 (n). On retient en général le **pire cas**, car il donne une garantie : « ça ne sera jamais plus long que ça ».

:::definition Complexité temporelle
La **complexité en temps** d'un algorithme est le nombre d'opérations élémentaires qu'il effectue, exprimé comme fonction de la taille `n` de l'entrée. On étudie le **pire cas**, le **meilleur cas** et parfois le **cas moyen**.
:::

## La notation O : l'ordre de grandeur

Pour `n` éléments, une boucle simple fait environ `n` tours, une double boucle `n²`. Les constantes (3n ou 5n) et les termes mineurs (`n² + 10n + 7`) deviennent négligeables quand `n` grandit. La notation O garde le **terme dominant** et ignore les constantes.

:::definition Notation O
On écrit $f(n) = O(g(n))$ s'il existe une constante $c$ et un seuil $n_0$ tels que $f(n) \le c \cdot g(n)$ pour tout $n \ge n_0$. En pratique : on garde le **terme qui croît le plus vite** et on supprime les coefficients.
:::

Quelques exemples de simplification :

| Nombre d'opérations | Complexité |
| --- | --- |
| $5$ | $O(1)$ |
| $3n + 12$ | $O(n)$ |
| $n^2 + 10n + 7$ | $O(n^2)$ |
| $n \log_2 n + 4n$ | $O(n \log n)$ |
| $2^n + n^3$ | $O(2^n)$ |

Les classes à connaître, de la plus rapide à la plus lente :

| Classe | Nom | Exemple typique |
| --- | --- | --- |
| $O(1)$ | constante | accès `t[i]`, ajout à la fin d'une liste (amorti) |
| $O(\log n)$ | logarithmique | recherche dichotomique |
| $O(n)$ | linéaire | parcours d'une liste, recherche séquentielle |
| $O(n \log n)$ | quasi-linéaire | tri fusion, tri de Python |
| $O(n^2)$ | quadratique | tri par sélection, comparaison de toutes les paires |
| $O(2^n)$ | exponentielle | énumération de tous les sous-ensembles |

Le logarithme est lent à croître : pour $n = 10^6$, $\log_2 n \approx 20$. Observez ci-dessous le nombre d'opérations pour quelques valeurs de `n`.

```python run
import math

print(f"{'n':>8} {'log n':>8} {'n log n':>12} {'n^2':>16}")
for n in (10, 100, 1_000, 10_000, 100_000):
    print(f"{n:>8} {math.log2(n):>8.1f} {n * math.log2(n):>12.0f} {n * n:>16}")
```

:::warning O n'est pas un chronomètre
Un algorithme en $O(n)$ peut être plus lent qu'un algorithme en $O(n^2)$ **pour de petites entrées** (constantes cachées). La notation O ne prédit que le comportement quand `n` devient grand.
:::

## Analyser un programme : les règles de base

Pour trouver la complexité, appliquez quatre règles :

1. Une instruction simple coûte $O(1)$.
2. Une **séquence** d'instructions : on additionne, donc on garde le maximum.
3. Une **boucle** de `n` tours dont le corps coûte $O(f)$ : $O(n \cdot f)$.
4. Une **boucle qui divise** l'entrée par 2 à chaque tour : $O(\log n)$.

```python run
def exemple_lineaire(n):
    total = 0
    for i in range(n):          # n tours
        total += i              # O(1)
    return total                # -> O(n)

def exemple_quadratique(n):
    cpt = 0
    for i in range(n):          # n tours
        for j in range(n):      # n tours
            cpt += 1            # O(1)
    return cpt                  # -> O(n^2)

def exemple_log(n):
    tours = 0
    while n > 1:
        n //= 2                 # on divise par 2
        tours += 1
    return tours                # -> O(log n)

print(exemple_lineaire(1000), exemple_quadratique(100), exemple_log(1_000_000))
```

Attention : une boucle imbriquée n'est pas toujours quadratique. Si la boucle interne va de `i` à `n`, le nombre total de tours vaut $n + (n-1) + \dots + 1 = \frac{n(n+1)}{2}$, donc encore $O(n^2)$. En revanche, si la boucle interne ne fait que 3 tours, le total est $O(3n) = O(n)$.

:::warning Les opérations cachées
`x in liste` est un parcours : $O(n)$. `liste.insert(0, x)` décale tous les éléments : $O(n)$. Une boucle `for` qui contient un `x in liste` est donc **quadratique**, même si on ne voit qu'une seule boucle.
:::

## Espace, pire cas et cas moyen

La **complexité spatiale** compte la mémoire supplémentaire utilisée, en plus de l'entrée. `a_doublon_ensemble` (leçon 1) utilise un ensemble qui peut contenir `n` éléments : $O(n)$ en espace, contre $O(1)$ pour la comparaison des paires. C'est souvent un **compromis** : on échange de la mémoire contre du temps.

```python run
import sys

def somme_carres_liste(n):
    carres = [i * i for i in range(n)]      # O(n) en espace
    return sum(carres)

def somme_carres_generateur(n):
    return sum(i * i for i in range(n))     # O(1) en espace

print(somme_carres_liste(10**5), somme_carres_generateur(10**5))
print(sys.getsizeof([i * i for i in range(10**5)]), "octets pour la liste")
```

Les deux fonctions ont la même complexité en temps $O(n)$, mais la seconde ne stocke jamais les carrés.

:::remember Cas pire, moyen, meilleur
- **Pire cas** : garantie maximale (par défaut dans ce cours).
- **Meilleur cas** : peu informatif.
- **Cas moyen** : utile quand le pire cas est rare (tri rapide, tables de hachage).
:::

## À vous de manipuler

Associez chaque fragment à sa complexité.

```match
title: Fragment et complexité
instructions: Associez chaque description à sa classe de complexité (pire cas).
pairs:
  - ["Accéder à `t[5]`", "O(1)"]
  - ["Chercher une valeur dans une liste non triée", "O(n)"]
  - ["Deux boucles imbriquées de n tours", "O(n²)"]
  - ["Diviser n par 2 jusqu'à atteindre 1", "O(log n)"]
  - ["Trier avec un tri fusion", "O(n log n)"]
```

Instrumentez maintenant un algorithme pour **compter** ses opérations.

```exercise
title: Compter les paires comparées
language: python
instructions: |-
  Écrivez `nb_comparaisons_paires(n)` qui renvoie le nombre de comparaisons effectuées quand on compare toutes les paires `(i, j)` avec `i < j` d'une liste de `n` éléments.

  Exemples : pour `n = 4`, on compare 3 + 2 + 1 = 6 paires. Votre fonction doit **simuler** les deux boucles (pas de formule toute faite) et renvoyer le compteur.
starter: |-
  def nb_comparaisons_paires(n):
      # À compléter
      pass
solution: |-
  def nb_comparaisons_paires(n):
      compteur = 0
      for i in range(n):
          for j in range(i + 1, n):
              compteur += 1
      return compteur
tests: |-
  assert nb_comparaisons_paires(4) == 6
  assert nb_comparaisons_paires(0) == 0
  assert nb_comparaisons_paires(1) == 0
  assert nb_comparaisons_paires(10) == 45
  assert nb_comparaisons_paires(100) == 100 * 99 // 2
hints:
  - La boucle interne démarre à `i + 1`.
  - Incrémentez un compteur à chaque couple `(i, j)`.
```

```exercise
title: Estimer le nombre de tours d'une boucle logarithmique
language: python
instructions: |-
  Écrivez `nb_divisions(n)` qui renvoie combien de fois on peut diviser l'entier `n >= 1` par 2 (division entière `//`) avant d'atteindre 1.

  Exemples : `nb_divisions(1) == 0`, `nb_divisions(8) == 3`, `nb_divisions(9) == 3`.
starter: |-
  def nb_divisions(n):
      # À compléter
      pass
solution: |-
  def nb_divisions(n):
      tours = 0
      while n > 1:
          n //= 2
          tours += 1
      return tours
tests: |-
  assert nb_divisions(1) == 0
  assert nb_divisions(2) == 1
  assert nb_divisions(8) == 3
  assert nb_divisions(9) == 3
  assert nb_divisions(1_000_000) == 19
hints:
  - Tant que `n > 1`, divisez par 2 et comptez un tour.
  - "Le variant est `n` : il est entier et diminue strictement."
```

```flashcards
title: Complexité
cards:
  - front: Taille de l'entrée n
    back: Grandeur par rapport à laquelle on exprime le coût (longueur de liste, nombre de sommets…).
  - front: O(1)
    back: Coût constant, indépendant de n.
  - front: O(log n)
    back: Le coût augmente de 1 chaque fois que n double (division par 2 répétée).
  - front: O(n log n)
    back: Complexité des bons algorithmes de tri généraux.
  - front: Complexité spatiale
    back: Mémoire supplémentaire utilisée en plus de l'entrée.
  - front: Pire cas
    back: Coût maximal sur toutes les entrées de taille n ; donne une garantie.
```

```quiz
title: Quiz — Complexité
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Quelle est la complexité de `3n² + 50n + 200` en notation O ?
    choices:
      - text: O(n)
        feedback: Le terme n² domine dès que n est grand.
      - text: O(n²)
        correct: true
      - text: O(3n²)
        feedback: On supprime les constantes multiplicatives.
      - text: O(200)
    explanation: On garde le terme dominant (n²) et on retire son coefficient.
    difficulty: facile
  - type: single
    prompt: |-
      Quelle est la complexité de cette fonction ?

      ```python
      def f(t):
          compte = 0
          for x in t:
              if x in t:
                  compte += 1
          return compte
      ```
    choices:
      - text: O(n)
        feedback: Le `in` sur une liste est lui-même un parcours.
      - text: O(n²)
        correct: true
      - text: O(log n)
      - text: O(1)
    explanation: "La boucle fait n tours et chaque test `x in t` parcourt la liste, soit O(n) : au total O(n × n) = O(n²)."
    difficulty: moyen
  - type: numeric
    prompt: Environ combien de fois peut-on diviser 1 024 par 2 avant d'atteindre 1 ?
    answer: 10
    explanation: 1 024 = 2^10, donc 10 divisions. C'est le log₂ de 1 024.
    difficulty: facile
  - type: truefalse
    prompt: Un algorithme en O(n) est toujours plus rapide qu'un algorithme en O(n²), même sur de très petites entrées.
    answer: false
    explanation: La notation O décrit le comportement asymptotique. Pour de petites entrées, les constantes cachées peuvent inverser le classement.
    difficulty: moyen
  - type: ordering
    prompt: Classez ces complexités de la plus rapide à la plus lente (pour n grand).
    items:
      - O(1)
      - O(log n)
      - O(n)
      - O(n log n)
      - O(n²)
      - O(2^n)
    explanation: Constante, logarithmique, linéaire, quasi-linéaire, quadratique, exponentielle.
    difficulty: moyen
```

:::remember À retenir
- On **compte** les opérations en fonction de `n`, on ne chronomètre pas.
- La notation O garde le **terme dominant** et supprime les constantes.
- Classes à connaître : $O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$, $O(2^n)$.
- Méfiez-vous des coûts cachés (`in`, `insert(0, …)`, copies de tranche).
- Le temps et l'espace sont deux coûts distincts ; on échange souvent l'un contre l'autre.

Dans la leçon suivante, nous vérifierons ces ordres de grandeur **par la mesure** et apprendrons à tester nos algorithmes.
:::
