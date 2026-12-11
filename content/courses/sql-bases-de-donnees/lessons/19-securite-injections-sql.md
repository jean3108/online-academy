---
title: "Sécurité : injections SQL et requêtes paramétrées"
summary: Comprendre l'injection SQL, et s'en protéger avec des requêtes paramétrées, des listes blanches et des droits limités.
duration: 35
kind: lesson
---

Le formulaire de recherche de la librairie demande un e-mail. Un visiteur y saisit `' OR '1'='1` et le site lui affiche la liste complète des clients. Aucun mot de passe n'a été volé, aucun serveur piraté : le programme a simplement **recopié la saisie dans une requête SQL**, et la saisie s'est mise à parler SQL. C'est l'une des failles les plus répandues et les plus graves du web : l'injection SQL.

Dans cette leçon, vous saurez :

- expliquer comment une injection SQL fonctionne ;
- l'empêcher avec des **requêtes paramétrées** ;
- traiter le cas des noms de colonnes et de tables, qu'on ne peut pas paramétrer ;
- appliquer quelques règles de défense en profondeur.

## Le mécanisme de l'injection

Voici la fonction naïve d'un programme Python qui recherche un client par e-mail en **assemblant du texte** :

```python run
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT, email TEXT);
INSERT INTO clients VALUES (1, 'Alice', 'alice@example.com'), (2, 'Bruno', 'bruno@example.com');
""")

def chercher_vulnerable(email):
    requete = "SELECT id, nom FROM clients WHERE email = '" + email + "'"
    print("Requête envoyée :", requete)
    return db.execute(requete).fetchall()

print(chercher_vulnerable("alice@example.com"))
print(chercher_vulnerable("' OR '1'='1"))
```

Avec une saisie normale, tout va bien. Avec `' OR '1'='1`, la requête devient `... WHERE email = '' OR '1'='1'` : la condition est toujours vraie, et **tous** les clients sont renvoyés. L'apostrophe saisie ferme la chaîne de texte prévue par le programmeur ; le reste de la saisie est interprété comme du SQL.

:::danger Ce qu'un attaquant peut faire
Selon la requête et les droits de la connexion : lire des tables entières (e-mails, mots de passe mal protégés), contourner un formulaire de connexion (`' OR 1=1 --`), modifier ou supprimer des données, et parfois exécuter des commandes sur le serveur. L'injection figure depuis des années parmi les vulnérabilités les plus critiques des applications web.
:::

Le même schéma se retrouve dans tous les langages (PHP, Java, JavaScript, C#) dès qu'on construit une requête en collant des morceaux de texte : `+`, f-string, `format`, interpolation, concaténation.

## La solution : les requêtes paramétrées

Au lieu d'insérer la valeur dans le texte de la requête, on écrit la requête avec des **marqueurs** (`?` ou `:nom`) et on transmet les **valeurs à part**. Le SGBD analyse d'abord la requête, **puis** reçoit les valeurs : une valeur ne peut plus jamais être interprétée comme du code.

```mermaid
%% caption: Avec une requête paramétrée, le texte de la requête et les données voyagent séparément
flowchart LR
  A["Requête : SELECT ... WHERE email = ?"] --> M[Moteur SQL]
  B["Données : ' OR '1'='1"] --> M
  M --> R["Cherche un e-mail égal à la chaîne entière, sans l'exécuter"]
```

```python run
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT, email TEXT);
INSERT INTO clients VALUES (1, 'Alice', 'alice@example.com'), (2, 'Bruno', 'bruno@example.com');
""")

def chercher(email):
    return db.execute(
        "SELECT id, nom FROM clients WHERE email = ?",
        (email,),
    ).fetchall()

print(chercher("alice@example.com"))   # [(1, 'Alice')]
print(chercher("' OR '1'='1"))         # [] : aucun client n'a cet e-mail !
```

La saisie malveillante est traitée comme un e-mail très étrange : elle ne correspond à personne. Les valeurs sont transmises sous forme de tuple `(email,)` ; dans d'autres bibliothèques on écrira `:email` avec un dictionnaire, `$1` (PostgreSQL), `@email` ou `?`. Toutes les bibliothèques sérieuses proposent ce mécanisme, y compris les ORM (qui l'utilisent pour vous, sauf si vous leur passez du SQL brut assemblé à la main).

:::tip Une règle simple
Aucune variable venant de l'extérieur (formulaire, URL, fichier, API) ne doit jamais être concaténée dans une requête. Si vous voyez `+`, `f"..."` ou `.format()` à l'intérieur d'une chaîne SQL, c'est une alerte.
:::

## Deux cas pratiques : LIKE et IN

Deux situations déroutent souvent les débutants. Pour une recherche avec `LIKE`, les jokers `%` se placent **dans la valeur transmise**, jamais dans la requête :

```python
saisie = "lic"
db.execute("SELECT id, nom FROM clients WHERE nom LIKE ?", (f"%{saisie}%",))
```

Pour une liste `IN (...)` dont la taille varie, on fabrique autant de marqueurs que de valeurs, et seulement les marqueurs (jamais les valeurs) sont assemblés dans le texte :

```python
ids = [1, 3, 8]
marqueurs = ",".join("?" * len(ids))          # "?,?,?"
db.execute(f"SELECT nom FROM clients WHERE id IN ({marqueurs})", ids)
```

Ici, la f-string ne contient que des `?` produits par votre code : aucune donnée extérieure n'entre dans le texte de la requête, et les valeurs voyagent toujours séparément.

## Ce qu'on ne peut pas paramétrer : colonnes, tables, ordre

Les paramètres remplacent des **valeurs**, pas des noms de colonnes, de tables ou des mots-clés. `ORDER BY ?` ne trierait pas sur la colonne voulue (il trierait sur la valeur littérale). Pour laisser l'utilisateur choisir le tri, on applique une **liste blanche** : on ne garde que des valeurs autorisées, écrites dans le code.

```python run
COLONNES_TRI = {"titre": "titre", "prix": "prix_cents", "annee": "annee"}

def requete_livres(tri, sens="asc"):
    if tri not in COLONNES_TRI:
        raise ValueError(f"Tri interdit : {tri!r}")
    sens_sql = "DESC" if sens == "desc" else "ASC"
    return f"SELECT titre FROM livres ORDER BY {COLONNES_TRI[tri]} {sens_sql}"

print(requete_livres("prix", "desc"))

try:
    requete_livres("prix_cents; DROP TABLE livres")
except ValueError as erreur:
    print(erreur)
```

Ici, la valeur reçue ne sert qu'à **choisir** parmi des morceaux de SQL écrits par le développeur ; elle n'est jamais insérée telle quelle.

## Défense en profondeur

Les requêtes paramétrées sont la protection principale. On les complète par d'autres couches :

- **Moindre privilège** : le compte utilisé par le site ne doit pouvoir ni `DROP` ni lire les tables qu'il n'utilise pas. Si une faille subsiste, ses dégâts sont limités.
- **Validation des entrées** : vérifiez type, longueur et format (un e-mail, un entier). Ce n'est pas un substitut aux paramètres, seulement un filet supplémentaire.
- **Messages d'erreur discrets** : n'affichez jamais le texte SQL ou l'erreur du SGBD à l'utilisateur ; journalisez-les côté serveur.
- **Mots de passe** : ne les stockez jamais en clair ni avec un hachage rapide (MD5, SHA-1). Utilisez un algorithme conçu pour cela (`scrypt`, `bcrypt`, `argon2`) avec un sel unique par utilisateur.

```python
import hashlib, os

mot_de_passe = "correct horse battery staple"
sel = os.urandom(16)
empreinte = hashlib.scrypt(mot_de_passe.encode(), salt=sel, n=2**14, r=8, p=1)
# On stocke (sel, empreinte) ; jamais le mot de passe lui-même.
```

```match
title: Faille ou protection ?
instructions: Associez chaque pratique à son effet sur la sécurité.
pairs:
  - ["Concaténer la saisie dans la requête avec +", Vulnérable à l'injection]
  - ["Utiliser des marqueurs ? avec les valeurs transmises à part", Protège de l'injection]
  - ["Choisir la colonne de tri dans une liste blanche", Protège pour les noms de colonnes]
  - ["Se connecter avec un compte administrateur du SGBD", Aggrave les conséquences d'une faille]
```

## Exercices

```exercise
title: Rechercher un client en sécurité
language: python
instructions: |-
  Écrivez la fonction `chercher_par_email(db, email)` qui renvoie la liste des tuples `(id, nom)` des clients ayant cet e-mail, en utilisant une **requête paramétrée** (marqueur `?`). Elle doit renvoyer `[]` pour la saisie `' OR '1'='1`.
starter: |-
  import sqlite3

  def chercher_par_email(db, email):
      requete = "SELECT id, nom FROM clients WHERE email = '" + email + "'"
      return db.execute(requete).fetchall()
solution: |-
  import sqlite3

  def chercher_par_email(db, email):
      return db.execute(
          "SELECT id, nom FROM clients WHERE email = ?",
          (email,),
      ).fetchall()
tests: |-
  import sqlite3
  db = sqlite3.connect(":memory:")
  db.executescript("""
  CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT, email TEXT);
  INSERT INTO clients VALUES (1, 'Alice', 'alice@example.com'), (2, 'Bruno', 'bruno@example.com');
  """)
  assert chercher_par_email(db, "alice@example.com") == [(1, "Alice")]
  assert chercher_par_email(db, "inconnu@example.com") == []
  assert chercher_par_email(db, "' OR '1'='1") == []
  assert chercher_par_email(db, "x' OR email = 'bruno@example.com") == []
hints:
  - "Remplacez la concaténation par un marqueur `?` dans la requête."
  - "Passez la valeur en second argument de `execute`, dans un tuple : `(email,)`."
```

```exercise
title: Un tri choisi par l'utilisateur, sans risque
language: python
instructions: |-
  Écrivez `requete_tri(colonne)` qui renvoie la requête `SELECT titre FROM livres ORDER BY <colonne>` uniquement si `colonne` vaut `titre`, `annee` ou `prix_cents`. Pour toute autre valeur, levez une `ValueError`.
starter: |-
  def requete_tri(colonne):
      return f"SELECT titre FROM livres ORDER BY {colonne}"
solution: |-
  AUTORISEES = {"titre", "annee", "prix_cents"}

  def requete_tri(colonne):
      if colonne not in AUTORISEES:
          raise ValueError(f"Colonne interdite : {colonne!r}")
      return f"SELECT titre FROM livres ORDER BY {colonne}"
tests: |-
  assert requete_tri("titre") == "SELECT titre FROM livres ORDER BY titre"
  assert requete_tri("prix_cents") == "SELECT titre FROM livres ORDER BY prix_cents"
  for mauvais in ["email", "titre; DROP TABLE livres", "1", ""]:
      try:
          requete_tri(mauvais)
      except ValueError:
          pass
      else:
          raise AssertionError(f"{mauvais!r} aurait dû être refusé")
hints:
  - "Définissez un ensemble de colonnes autorisées, écrit en dur dans le code."
  - "Testez `colonne not in AUTORISEES` avant de construire la requête."
```

```quiz
title: Quiz — Injections SQL
questions:
  - type: single
    prompt: |-
      Quelle ligne est vulnérable à l'injection SQL ?
    choices:
      - text: "`db.execute(\"SELECT * FROM clients WHERE nom = ?\", (nom,))`"
      - text: "`db.execute(\"SELECT * FROM clients WHERE nom = '\" + nom + \"'\")`"
        correct: true
      - text: "`db.execute(\"SELECT * FROM clients WHERE nom = :nom\", {\"nom\": nom})`"
    explanation: "Seule la deuxième construit la requête en concaténant la saisie. Les deux autres utilisent un marqueur (`?` ou `:nom`) et transmettent la valeur à part."
    difficulty: facile
  - type: single
    prompt: "Le site construit `WHERE email = '` + saisie + `'`. Qu'obtient-on avec la saisie `' OR '1'='1` ?"
    choices:
      - text: Une erreur de syntaxe systématique
      - text: "Une condition toujours vraie : toutes les lignes sont renvoyées"
        correct: true
      - text: Aucune ligne
    explanation: "La requête devient `WHERE email = '' OR '1'='1'` : la deuxième partie est toujours vraie, donc la condition l'est aussi."
    difficulty: moyen
  - type: single
    prompt: "Pourquoi une requête paramétrée protège-t-elle de l'injection ?"
    choices:
      - text: Parce que le moteur supprime automatiquement les apostrophes
      - text: "Parce que la requête est analysée avant que les valeurs n'arrivent : une valeur ne peut pas devenir du code"
        correct: true
      - text: Parce qu'elle chiffre les données
    explanation: "Le texte de la requête et les données sont transmis séparément. Il ne s'agit pas d'un filtrage de caractères, qui serait toujours contournable."
    difficulty: moyen
  - type: truefalse
    prompt: "On peut utiliser un paramètre `?` pour choisir dynamiquement le nom de la colonne de tri : `ORDER BY ?`."
    answer: false
    explanation: "Un paramètre remplace une valeur, pas un identifiant. Pour choisir une colonne, on s'appuie sur une liste blanche de noms écrits dans le code."
    difficulty: difficile
  - type: multiple
    prompt: Quelles mesures renforcent la sécurité en complément des requêtes paramétrées ?
    choices:
      - text: Connecter le site avec un compte aux droits minimaux
        correct: true
      - text: Ne jamais afficher les erreurs SQL à l'utilisateur
        correct: true
      - text: Hacher les mots de passe avec un algorithme dédié et un sel
        correct: true
      - text: Utiliser MD5 pour stocker les mots de passe, car il est rapide
    explanation: "La vitesse de MD5 est justement un défaut pour un hachage de mot de passe : elle facilite les attaques par force brute. Les trois autres mesures sont de bonnes pratiques."
    difficulty: moyen
```

:::remember À retenir
- L'injection SQL naît quand une saisie est **concaténée** dans une requête.
- Remède principal : les **requêtes paramétrées** (`?`, `:nom`) ; valeurs et requête voyagent séparément.
- Les noms de colonnes ou de tables ne se paramètrent pas : utilisez une **liste blanche**.
- En complément : moindre privilège, validation des entrées, erreurs discrètes, mots de passe hachés avec `scrypt`, `bcrypt` ou `argon2`.

Vous avez parcouru tout le module : le quiz de module va faire le point avant le mini-projet.
:::
