---
title: Manipuler les chaînes de caractères
summary: Indexer, découper, transformer et formater du texte avec les outils de str.
duration: 30
kind: lesson
---

Nom d'utilisateur, adresse e-mail, message, ligne d'un fichier CSV : l'essentiel des données qu'un programme reçoit est du **texte**. Savoir le découper, le nettoyer et le reconstruire est donc une compétence de tous les jours. Bonne nouvelle : Python offre pour cela une boîte à outils particulièrement confortable.

À la fin de cette leçon, vous saurez :

- accéder à un caractère ou à un morceau d'une chaîne (indices et tranches) ;
- utiliser les méthodes courantes : `strip`, `lower`, `split`, `join`, `replace`, `find`… ;
- comprendre qu'une chaîne est **immuable** ;
- formater proprement un affichage avec les f-strings.

## Une chaîne est une suite de caractères

Une chaîne se note entre guillemets simples ou doubles. La fonction `len` donne sa longueur. Chaque caractère a une position, l'**indice**, qui **commence à 0**. Les indices négatifs comptent depuis la fin.

```python run
mot = "Python"
print(len(mot))
print(mot[0], mot[1], mot[-1], mot[-2])
print("th" in mot, "z" in mot)
```

```mermaid
%% caption: Indices positifs et négatifs du mot « Python »
flowchart LR
  P["P<br/>0 / -6"] --- y["y<br/>1 / -5"] --- t["t<br/>2 / -4"] --- h["h<br/>3 / -3"] --- o["o<br/>4 / -2"] --- n["n<br/>5 / -1"]
```

Les **tranches** (*slices*) extraient un morceau : `texte[début:fin]` prend de `début` jusqu'à `fin` **exclu**. On peut omettre une borne, et ajouter un pas.

```python run
mot = "Python"
print(mot[1:4])      # yth
print(mot[:2])       # Py
print(mot[2:])       # thon
print(mot[::2])      # Pto
print(mot[::-1])     # nohtyP : le mot à l'envers
```

:::warning Les chaînes sont immuables
On ne peut pas modifier un caractère en place : `mot[0] = "J"` provoque une `TypeError`. Pour « modifier » une chaîne, on en **construit une nouvelle** : `nouveau = "J" + mot[1:]`. Toutes les méthodes de chaîne renvoient une nouvelle chaîne et laissent l'originale intacte.
:::

## Les méthodes de str

Une **méthode** est une fonction attachée à une valeur, appelée avec un point : `texte.upper()`.

| Méthode | Rôle | Exemple | Résultat |
| --- | --- | --- | --- |
| `lower()` / `upper()` | passer en minuscules / majuscules | `"Léa".upper()` | `'LÉA'` |
| `strip()` | retirer espaces et retours à la ligne aux extrémités | `"  ok ".strip()` | `'ok'` |
| `replace(a, b)` | remplacer toutes les occurrences | `"a-b".replace("-", "+")` | `'a+b'` |
| `startswith(x)` / `endswith(x)` | tester le début / la fin | `"photo.png".endswith(".png")` | `True` |
| `find(x)` | position de la première occurrence, `-1` sinon | `"banane".find("na")` | `2` |
| `count(x)` | nombre d'occurrences | `"banane".count("a")` | `2` |

```python run
saisie = "   Alice@Exemple.FR \n"
propre = saisie.strip().lower()
print(propre)
print(propre.endswith(".fr"))
print(propre.replace("@", " [at] "))
print("banane".find("na"), "banane".find("z"), "banane".count("a"))
print(saisie)   # inchangée : les chaînes sont immuables
```

Deux méthodes sont indispensables pour passer du texte aux listes et inversement : `split` coupe une chaîne en liste de morceaux, `join` recolle une liste de chaînes avec un séparateur.

```python run
ligne = "Alice,17,Lyon"
champs = ligne.split(",")
print(champs)
print("-".join(champs))
phrase = "le  chat dort"
print(phrase.split())          # sans argument : coupe sur les espaces
print(len(phrase.split()))     # nombre de mots
```

## Parcourir et construire du texte

Comme on l'a vu avec `for`, on peut parcourir une chaîne caractère par caractère. Pour construire un résultat, on part d'une chaîne vide et on y ajoute des morceaux.

```python run
mot = "Python"
inverse = ""
for lettre in mot:
    inverse = lettre + inverse
print(inverse)

nb_voyelles = 0
for lettre in "Programmation":
    if lettre.lower() in "aeiouy":
        nb_voyelles += 1
print(nb_voyelles)
```

Les caractères spéciaux s'écrivent avec une barre oblique inverse : `\n` (retour à la ligne), `\t` (tabulation). Pour du texte sur plusieurs lignes, utilisez les triples guillemets.

```python run
print("Ligne 1\nLigne 2\tavec tabulation")
poeme = """Premier vers
Second vers"""
print(poeme)
print(len(poeme.splitlines()))
```

## Formater avec les f-strings

Vous connaissez déjà `f"{variable}"`. Après le deux-points, on précise le format : nombre de décimales, largeur, alignement, séparateur de milliers.

```python run
prix = 1234.5
nom = "Stylo"
print(f"{nom:<10}|{prix:>10.2f}|")      # aligné à gauche / à droite
print(f"{prix:,.2f}")                    # séparateur de milliers (virgule anglo-saxonne)
print(f"{0.256:.1%}")                    # pourcentage
print(f"{42:05d}")                       # complété par des zéros
print(f"{nom!r}")                        # représentation « technique »
```

:::tip Une f-string plutôt que des +
`"Bonjour " + nom + ", vous avez " + str(age) + " ans"` est pénible à écrire et à relire. `f"Bonjour {nom}, vous avez {age} ans"` fait la conversion toute seule et se lit comme la phrase finale.
:::

## Quelques cas concrets

Les chaînes servent à valider et nettoyer des données. Pour vérifier qu'un identifiant est correct, on combine souvent `strip()`, `lower()` et un test de contenu : `identifiant.strip().lower()` donne une forme normalisée, comparable quelle que soit la façon dont l'utilisateur a tapé. Pour extraire l'extension d'un nom de fichier, `nom.split(".")[-1]` suffit (l'élément d'indice `-1` est le dernier). Pour mettre en forme un titre, `"le chat noir".title()` renvoie `'Le Chat Noir'`.

Gardez en tête que comparer deux textes avec `==` distingue majuscules et minuscules et espaces : `"Oui" == "oui"` est faux. Normalisez toujours avant de comparer, c'est la source numéro un de bugs dans les programmes qui interrogent l'utilisateur.

## Autres méthodes pratiques

D'autres méthodes valent la peine d'être connues : `title()` met une majuscule à chaque mot, `isdigit()` teste si la chaîne ne contient que des chiffres (utile avant un `int()`), `zfill(n)` complète à gauche avec des zéros, et `partition(sep)` coupe en trois morceaux autour de la première occurrence du séparateur.

```python run
print("python est super".title())
print("123".isdigit(), "12a".isdigit())
print("7".zfill(3))
print("cle=valeur".partition("="))
print("ab" * 3, "  x ".lstrip())
```

La liste complète figure dans la documentation officielle (`help(str)` dans un terminal) : inutile de tout mémoriser, il suffit de savoir qu'un outil existe pour le retrouver.

## Pratiquons

```exercise
title: Palindrome
language: python
instructions: |-
  Écrivez `est_palindrome(texte)` qui renvoie `True` si le texte se lit de la même façon dans les deux sens, **sans tenir compte de la casse ni des espaces**, sinon `False`.

  Exemples : `est_palindrome("Radar")` → `True` ; `est_palindrome("Esope reste ici et se repose")` → `True` ; `est_palindrome("Python")` → `False`.
starter: |-
  def est_palindrome(texte):
      # À compléter
      pass
solution: |-
  def est_palindrome(texte):
      propre = texte.lower().replace(" ", "")
      return propre == propre[::-1]
tests: |-
  assert est_palindrome("Radar") is True
  assert est_palindrome("Esope reste ici et se repose") is True
  assert est_palindrome("Python") is False
  assert est_palindrome("") is True
hints:
  - Commencez par normaliser le texte avec `lower()` et `replace(" ", "")`.
  - "Une chaîne peut être inversée avec la tranche `[::-1]`."
  - "Comparez le texte nettoyé à son inverse."
```

```exercise
title: Initiales
language: python
instructions: |-
  Écrivez `initiales(nom_complet)` qui renvoie les initiales en majuscules d'un nom complet, séparées par des points, sans espaces.

  Exemple : `initiales("jean dupont martin")` renvoie `"J.D.M."`.
starter: |-
  def initiales(nom_complet):
      # À compléter
      pass
solution: |-
  def initiales(nom_complet):
      resultat = ""
      for mot in nom_complet.split():
          resultat += mot[0].upper() + "."
      return resultat
tests: |-
  assert initiales("jean dupont martin") == "J.D.M."
  assert initiales("Ada Lovelace") == "A.L."
  assert initiales("  marie   curie ") == "M.C."
  assert initiales("") == ""
hints:
  - "`split()` sans argument découpe aussi sur les espaces multiples et ignore ceux des bords."
  - Pour chaque mot, la première lettre est `mot[0]`.
  - Construisez le résultat dans une chaîne initialement vide.
```

```match
title: Méthode et effet
instructions: Associez chaque appel à son résultat pour `s = "  Chat  "`.
pairs:
  - ["s.strip()", "'Chat'"]
  - ["s.strip().upper()", "'CHAT'"]
  - ["s.strip().lower()", "'chat'"]
  - ["len(s)", "8"]
  - ["s.strip()[::-1]", "'tahC'"]
```

## Quiz de fin de leçon

````quiz
title: Quiz — Chaînes de caractères
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: short
    prompt: |-
      Qu'affiche `print("informatique"[2:6])` ?
    answers:
      - "form"
    placeholder: Quatre lettres
    explanation: "Les indices 2, 3, 4 et 5 donnent « f », « o », « r », « m » (« informatique » : i-n-f-o-r-m...). L'indice 6 est exclu."
    difficulty: moyen
  - type: single
    prompt: |-
      Que se passe-t-il avec ce code ?

      ```python
      mot = "chat"
      mot[0] = "r"
      ```
    choices:
      - text: "`mot` devient `\"rhat\"`"
      - text: Une `TypeError` est levée.
        correct: true
        feedback: Les chaînes sont immuables, on ne modifie pas un caractère en place.
      - text: "`mot` devient `\"rchat\"`"
    explanation: "Une chaîne est immuable. Pour obtenir « rhat », il faut en créer une nouvelle : `\"r\" + mot[1:]`."
    difficulty: moyen
  - type: numeric
    prompt: |-
      Que vaut `len("a b c".split())` ?
    answer: 3
    tolerance: 0
    explanation: "`split()` renvoie `['a', 'b', 'c']`, une liste de 3 éléments."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```python
      s = "bonjour"
      s.upper()
      print(s)
      ```
    choices:
      - text: "Le texte en majuscules, `BONJOUR`"
        feedback: "`upper()` renvoie une nouvelle chaîne qu'ici personne ne récupère."
      - text: "Le texte d'origine, inchangé"
        correct: true
    explanation: "Les méthodes de chaîne ne modifient jamais la chaîne d'origine. Il fallait écrire `s = s.upper()`."
    difficulty: moyen
  - type: truefalse
    prompt: "`\"banane\".find(\"z\")` renvoie `-1` quand le texte cherché est absent."
    answer: true
    explanation: "`find` renvoie -1 en l'absence d'occurrence (contrairement à `index`, qui lève une erreur)."
    difficulty: facile
````

:::remember À retenir
- Les indices commencent à 0 ; les indices négatifs comptent depuis la fin ; `s[a:b]` exclut `b`.
- Une chaîne est **immuable** : les méthodes renvoient une nouvelle chaîne, il faut la récupérer.
- `strip`, `lower`, `upper`, `replace`, `split`, `join`, `find`, `count` couvrent la plupart des besoins.
- Les f-strings acceptent des formats (`:.2f`, `:>10`, `:,`, `:.1%`).

Une chaîne est en réalité une **séquence** de caractères. La leçon suivante généralise l'idée avec les listes et les tuples.
:::
