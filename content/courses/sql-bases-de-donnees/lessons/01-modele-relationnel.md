---
title: Le modèle relationnel
summary: Comprendre ce qu'est une table, une clé primaire, une clé étrangère, et pourquoi on découpe les données.
duration: 30
kind: lesson
preview: true
---

Vous gérez une petite librairie en ligne. Vous commencez avec un tableur : une ligne par vente, avec le titre du livre, le nom et le pays de l'auteur, le nom et l'adresse du client. Trois mois plus tard, « Victor Hugo » est écrit de quatre façons différentes et vous ne retrouvez plus combien de livres il a vendus. Les bases de données relationnelles existent pour résoudre exactement ce problème.

Dans cette leçon, vous allez :

- décrire une base de données avec ses **tables**, **lignes** et **colonnes** ;
- identifier une **clé primaire** et une **clé étrangère** ;
- expliquer ce que garantit l'**intégrité référentielle** ;
- lire vos premières données avec `SELECT`.

## Pourquoi pas un seul grand tableau ?

Imaginez la table unique des ventes de la librairie :

| client | email | livre | auteur | pays_auteur |
| --- | --- | --- | --- | --- |
| Alice Martin | alice@example.com | Les Misérables | Victor Hugo | France |
| Alice Martin | alice@example.com | Notre-Dame de Paris | Victor Hugo | France |
| Bruno Petit | bruno@example.com | Les Misérables | Victor Hugo | France |

Chaque information est répétée. Si Alice change d'adresse e-mail, il faut modifier toutes ses lignes ; si on en oublie une, la base se **contredit**. Et un client qui n'a encore rien acheté n'a nulle part où exister.

La solution du modèle relationnel : **une table par « chose » du monde réel** (les livres, les auteurs, les clients, les commandes), et des **liens** entre ces tables. Chaque fait n'est écrit qu'une seule fois.

:::definition Base de données relationnelle
Une collection de **tables** liées entre elles par des valeurs communes (les clés). Elle est pilotée par un **SGBD** (système de gestion de bases de données : SQLite, PostgreSQL, MySQL…) et interrogée avec le langage **SQL**.
:::

## Tables, lignes, colonnes, types

Une **table** ressemble à une feuille de tableur, mais avec des règles strictes :

- chaque **colonne** (ou *attribut*) a un nom et un **type** (`INTEGER`, `TEXT`, `REAL`…) ;
- chaque **ligne** (ou *enregistrement*, *n-uplet*) décrit un individu : un livre, un client ;
- toutes les lignes ont les mêmes colonnes ; l'ordre des lignes n'a pas de signification.

Explorez la base de la librairie. Elle contient 6 tables ; modifiez la requête pour lire chacune d'elles (`auteurs`, `clients`, `commandes`…).

```playground
language: sql
setup: |-
  CREATE TABLE genres (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL);
  CREATE TABLE auteurs (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, pays TEXT, annee_naissance INTEGER);
  CREATE TABLE livres (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    annee INTEGER,
    prix_cents INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    auteur_id INTEGER REFERENCES auteurs(id),
    genre_id INTEGER REFERENCES genres(id)
  );
  CREATE TABLE clients (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    ville TEXT,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE commandes (
    id INTEGER PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id),
    date_commande TEXT NOT NULL,
    statut TEXT NOT NULL
  );
  CREATE TABLE lignes_commande (
    commande_id INTEGER NOT NULL REFERENCES commandes(id),
    livre_id INTEGER NOT NULL REFERENCES livres(id),
    quantite INTEGER NOT NULL,
    PRIMARY KEY (commande_id, livre_id)
  );
  INSERT INTO genres VALUES (1, 'Roman'), (2, 'Science-fiction'), (3, 'Policier'), (4, 'Jeunesse'), (5, 'Essai');
  INSERT INTO auteurs VALUES
    (1, 'Victor Hugo', 'France', 1802),
    (2, 'Mary Shelley', 'Royaume-Uni', 1797),
    (3, 'Jules Verne', 'France', 1828),
    (4, 'Agatha Christie', 'Royaume-Uni', 1890),
    (5, 'Albert Camus', 'France', 1913),
    (6, 'Ursula K. Le Guin', 'États-Unis', 1929),
    (7, 'Marguerite Duras', 'France', 1914),
    (8, 'Isaac Asimov', 'États-Unis', 1920);
  INSERT INTO livres VALUES
    (1, 'Les Misérables', 1862, 1250, 12, 1, 1),
    (2, 'Notre-Dame de Paris', 1831, 990, 5, 1, 1),
    (3, 'Frankenstein', 1818, 750, 8, 2, 2),
    (4, 'Vingt mille lieues sous les mers', 1870, 890, 10, 3, 2),
    (5, 'Le Tour du monde en quatre-vingts jours', 1872, 690, 15, 3, 1),
    (6, 'Voyage au centre de la Terre', 1864, 790, 0, 3, 2),
    (7, 'Le Crime de l''Orient-Express', 1934, 820, 7, 4, 3),
    (8, 'Mort sur le Nil', 1937, 850, 6, 4, 3),
    (9, 'L''Étranger', 1942, 780, 20, 5, 1),
    (10, 'La Peste', 1947, 890, 9, 5, 1),
    (11, 'La Main gauche de la nuit', 1969, 940, 4, 6, 2),
    (12, 'Les Dépossédés', 1974, 1050, 3, 6, 2),
    (13, 'Fondation', 1951, 990, 11, 8, 2),
    (14, 'Le Mythe de Sisyphe', 1942, 720, 1, 5, 5),
    (15, 'Contes populaires', NULL, 600, 2, NULL, 4);
  INSERT INTO clients VALUES
    (1, 'Alice Martin', 'alice@example.com', 'Lyon', '2023-01-15'),
    (2, 'Bruno Petit', 'bruno@example.com', 'Paris', '2023-03-02'),
    (3, 'Chloé Durand', 'chloe@example.com', 'Lille', '2023-05-20'),
    (4, 'David Leroy', 'david@example.com', 'Paris', '2023-07-11'),
    (5, 'Emma Moreau', 'emma@example.com', 'Lyon', '2024-01-08'),
    (6, 'Farid Benali', 'farid@example.com', 'Marseille', '2024-02-14'),
    (7, 'Gaëlle Roux', 'gaelle@example.com', 'Paris', '2024-04-30'),
    (8, 'Hugo Faure', 'hugo@example.com', NULL, '2024-06-01');
  INSERT INTO commandes VALUES
    (1, 1, '2024-01-10', 'expediee'),
    (2, 1, '2024-03-05', 'expediee'),
    (3, 2, '2024-02-18', 'expediee'),
    (4, 3, '2024-03-22', 'annulee'),
    (5, 4, '2024-04-02', 'payee'),
    (6, 4, '2024-04-20', 'expediee'),
    (7, 5, '2024-05-15', 'payee'),
    (8, 2, '2024-06-03', 'en_attente'),
    (9, 6, '2024-06-10', 'expediee'),
    (10, 1, '2024-06-25', 'payee');
  INSERT INTO lignes_commande VALUES
    (1, 1, 1), (1, 9, 2),
    (2, 3, 1),
    (3, 13, 1), (3, 11, 1), (3, 12, 1),
    (4, 5, 1),
    (5, 7, 2), (5, 8, 1),
    (6, 10, 1),
    (7, 1, 1), (7, 4, 1),
    (8, 9, 1),
    (9, 13, 2),
    (10, 11, 1), (10, 2, 1), (10, 9, 1);
code: |-
  SELECT *
  FROM livres;
```

`SELECT *` signifie « toutes les colonnes » et `FROM livres` désigne la table. Remarquez la colonne `prix_cents` : les prix sont stockés **en centimes, sous forme d'entiers**. Les nombres à virgule flottante (`REAL`) font de petites erreurs d'arrondi (`0.1 + 0.2` ne vaut pas exactement `0.3`) : pour de l'argent, on stocke des centimes.

Vous pouvez aussi ne demander que certaines colonnes en les nommant, séparées par des virgules :

```playground
language: sql
setup: |-
  CREATE TABLE genres (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL);
  CREATE TABLE auteurs (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, pays TEXT, annee_naissance INTEGER);
  CREATE TABLE livres (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    annee INTEGER,
    prix_cents INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    auteur_id INTEGER REFERENCES auteurs(id),
    genre_id INTEGER REFERENCES genres(id)
  );
  CREATE TABLE clients (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    ville TEXT,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE commandes (
    id INTEGER PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id),
    date_commande TEXT NOT NULL,
    statut TEXT NOT NULL
  );
  CREATE TABLE lignes_commande (
    commande_id INTEGER NOT NULL REFERENCES commandes(id),
    livre_id INTEGER NOT NULL REFERENCES livres(id),
    quantite INTEGER NOT NULL,
    PRIMARY KEY (commande_id, livre_id)
  );
  INSERT INTO genres VALUES (1, 'Roman'), (2, 'Science-fiction'), (3, 'Policier'), (4, 'Jeunesse'), (5, 'Essai');
  INSERT INTO auteurs VALUES
    (1, 'Victor Hugo', 'France', 1802),
    (2, 'Mary Shelley', 'Royaume-Uni', 1797),
    (3, 'Jules Verne', 'France', 1828),
    (4, 'Agatha Christie', 'Royaume-Uni', 1890),
    (5, 'Albert Camus', 'France', 1913),
    (6, 'Ursula K. Le Guin', 'États-Unis', 1929),
    (7, 'Marguerite Duras', 'France', 1914),
    (8, 'Isaac Asimov', 'États-Unis', 1920);
  INSERT INTO livres VALUES
    (1, 'Les Misérables', 1862, 1250, 12, 1, 1),
    (2, 'Notre-Dame de Paris', 1831, 990, 5, 1, 1),
    (3, 'Frankenstein', 1818, 750, 8, 2, 2),
    (4, 'Vingt mille lieues sous les mers', 1870, 890, 10, 3, 2),
    (5, 'Le Tour du monde en quatre-vingts jours', 1872, 690, 15, 3, 1),
    (6, 'Voyage au centre de la Terre', 1864, 790, 0, 3, 2),
    (7, 'Le Crime de l''Orient-Express', 1934, 820, 7, 4, 3),
    (8, 'Mort sur le Nil', 1937, 850, 6, 4, 3),
    (9, 'L''Étranger', 1942, 780, 20, 5, 1),
    (10, 'La Peste', 1947, 890, 9, 5, 1),
    (11, 'La Main gauche de la nuit', 1969, 940, 4, 6, 2),
    (12, 'Les Dépossédés', 1974, 1050, 3, 6, 2),
    (13, 'Fondation', 1951, 990, 11, 8, 2),
    (14, 'Le Mythe de Sisyphe', 1942, 720, 1, 5, 5),
    (15, 'Contes populaires', NULL, 600, 2, NULL, 4);
  INSERT INTO clients VALUES
    (1, 'Alice Martin', 'alice@example.com', 'Lyon', '2023-01-15'),
    (2, 'Bruno Petit', 'bruno@example.com', 'Paris', '2023-03-02'),
    (3, 'Chloé Durand', 'chloe@example.com', 'Lille', '2023-05-20'),
    (4, 'David Leroy', 'david@example.com', 'Paris', '2023-07-11'),
    (5, 'Emma Moreau', 'emma@example.com', 'Lyon', '2024-01-08'),
    (6, 'Farid Benali', 'farid@example.com', 'Marseille', '2024-02-14'),
    (7, 'Gaëlle Roux', 'gaelle@example.com', 'Paris', '2024-04-30'),
    (8, 'Hugo Faure', 'hugo@example.com', NULL, '2024-06-01');
  INSERT INTO commandes VALUES
    (1, 1, '2024-01-10', 'expediee'),
    (2, 1, '2024-03-05', 'expediee'),
    (3, 2, '2024-02-18', 'expediee'),
    (4, 3, '2024-03-22', 'annulee'),
    (5, 4, '2024-04-02', 'payee'),
    (6, 4, '2024-04-20', 'expediee'),
    (7, 5, '2024-05-15', 'payee'),
    (8, 2, '2024-06-03', 'en_attente'),
    (9, 6, '2024-06-10', 'expediee'),
    (10, 1, '2024-06-25', 'payee');
  INSERT INTO lignes_commande VALUES
    (1, 1, 1), (1, 9, 2),
    (2, 3, 1),
    (3, 13, 1), (3, 11, 1), (3, 12, 1),
    (4, 5, 1),
    (5, 7, 2), (5, 8, 1),
    (6, 10, 1),
    (7, 1, 1), (7, 4, 1),
    (8, 9, 1),
    (9, 13, 2),
    (10, 11, 1), (10, 2, 1), (10, 9, 1);
code: |-
  SELECT titre, stock
  FROM livres;
```

## La clé primaire : une identité unique

Comment désigner sans ambiguïté un livre précis ? Pas par son titre (deux éditions peuvent porter le même), mais par un **identifiant** propre : la colonne `id`. C'est la **clé primaire**.

:::definition Clé primaire (PRIMARY KEY)
Une colonne (ou un groupe de colonnes) dont la valeur est **unique** et **jamais vide** pour chaque ligne. Elle identifie une ligne de façon certaine. Exemple : `livres.id`.
:::

Une clé primaire peut être composée de plusieurs colonnes. Dans `lignes_commande`, un même livre ne peut apparaître qu'une fois par commande : la clé est le couple `(commande_id, livre_id)`.

## La clé étrangère : le lien entre deux tables

Dans la table `livres`, la colonne `auteur_id` contient le **numéro** d'un auteur, pas son nom. C'est une **clé étrangère** : elle référence la clé primaire d'une autre table.

```mermaid
%% caption: Les tables de la librairie et leurs liens (clé étrangère côté « plusieurs »)
erDiagram
  AUTEURS |o--o{ LIVRES : "écrit"
  GENRES |o--o{ LIVRES : "classe"
  CLIENTS ||--o{ COMMANDES : "passe"
  COMMANDES ||--|{ LIGNES_COMMANDE : "contient"
  LIVRES ||--o{ LIGNES_COMMANDE : "figure dans"
```

Lecture : « un auteur écrit zéro, un ou plusieurs livres ; un livre a au plus un auteur ». La clé étrangère se trouve toujours du côté « plusieurs » : c'est `livres.auteur_id` qui pointe vers `auteurs.id`, et non l'inverse.

:::definition Intégrité référentielle
Règle garantie par le SGBD : une clé étrangère doit contenir soit `NULL` (pas de lien), soit une valeur qui **existe réellement** dans la table référencée. Impossible de créer un livre dont l'auteur n°999 n'existe pas, ni de supprimer un auteur encore référencé (sans précaution).
:::

:::warning SQLite et les clés étrangères
Par défaut, SQLite **n'applique pas** les clés étrangères : il faut activer la vérification avec `PRAGMA foreign_keys = ON;` à chaque connexion. Les autres SGBD la font toujours. Nous reviendrons sur ce point dans le module 3.
:::

## Le vocabulaire en un coup d'œil

```flashcards
title: Vocabulaire du modèle relationnel
cards:
  - front: Table (relation)
    back: Un ensemble de lignes qui ont toutes les mêmes colonnes. Elle décrit un type d'objet du monde réel.
  - front: Colonne (attribut)
    back: Une propriété nommée et typée, par exemple `titre TEXT`.
  - front: Ligne (enregistrement, n-uplet)
    back: Un individu de la table, par exemple un livre précis.
  - front: Clé primaire
    back: Colonne(s) qui identifient chaque ligne de façon unique et non vide.
  - front: Clé étrangère
    back: Colonne qui référence la clé primaire d'une autre table et crée un lien.
  - front: Intégrité référentielle
    back: Garantie qu'une clé étrangère pointe toujours vers une ligne existante (ou vaut NULL).
  - front: SGBD
    back: Le logiciel qui stocke les données et exécute les requêtes SQL (SQLite, PostgreSQL, MySQL…).
```

```match
title: Reconnaître le rôle de chaque colonne
instructions: Associez chaque colonne de la librairie à son rôle.
pairs:
  - [livres.id, Clé primaire]
  - [livres.auteur_id, Clé étrangère vers auteurs]
  - [livres.titre, Colonne ordinaire]
  - ["(commande_id, livre_id) dans lignes_commande", Clé primaire composée]
```

## À vous de lire

```exercise
title: Titres et stocks
language: sql
instructions: |-
  Écrivez une requête qui affiche le `titre` et le `stock` de **tous** les livres, dans cet ordre de colonnes.
setup: |-
  CREATE TABLE genres (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL);
  CREATE TABLE auteurs (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, pays TEXT, annee_naissance INTEGER);
  CREATE TABLE livres (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    annee INTEGER,
    prix_cents INTEGER NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    auteur_id INTEGER REFERENCES auteurs(id),
    genre_id INTEGER REFERENCES genres(id)
  );
  CREATE TABLE clients (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    ville TEXT,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE commandes (
    id INTEGER PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id),
    date_commande TEXT NOT NULL,
    statut TEXT NOT NULL
  );
  CREATE TABLE lignes_commande (
    commande_id INTEGER NOT NULL REFERENCES commandes(id),
    livre_id INTEGER NOT NULL REFERENCES livres(id),
    quantite INTEGER NOT NULL,
    PRIMARY KEY (commande_id, livre_id)
  );
  INSERT INTO genres VALUES (1, 'Roman'), (2, 'Science-fiction'), (3, 'Policier'), (4, 'Jeunesse'), (5, 'Essai');
  INSERT INTO auteurs VALUES
    (1, 'Victor Hugo', 'France', 1802),
    (2, 'Mary Shelley', 'Royaume-Uni', 1797),
    (3, 'Jules Verne', 'France', 1828),
    (4, 'Agatha Christie', 'Royaume-Uni', 1890),
    (5, 'Albert Camus', 'France', 1913),
    (6, 'Ursula K. Le Guin', 'États-Unis', 1929),
    (7, 'Marguerite Duras', 'France', 1914),
    (8, 'Isaac Asimov', 'États-Unis', 1920);
  INSERT INTO livres VALUES
    (1, 'Les Misérables', 1862, 1250, 12, 1, 1),
    (2, 'Notre-Dame de Paris', 1831, 990, 5, 1, 1),
    (3, 'Frankenstein', 1818, 750, 8, 2, 2),
    (4, 'Vingt mille lieues sous les mers', 1870, 890, 10, 3, 2),
    (5, 'Le Tour du monde en quatre-vingts jours', 1872, 690, 15, 3, 1),
    (6, 'Voyage au centre de la Terre', 1864, 790, 0, 3, 2),
    (7, 'Le Crime de l''Orient-Express', 1934, 820, 7, 4, 3),
    (8, 'Mort sur le Nil', 1937, 850, 6, 4, 3),
    (9, 'L''Étranger', 1942, 780, 20, 5, 1),
    (10, 'La Peste', 1947, 890, 9, 5, 1),
    (11, 'La Main gauche de la nuit', 1969, 940, 4, 6, 2),
    (12, 'Les Dépossédés', 1974, 1050, 3, 6, 2),
    (13, 'Fondation', 1951, 990, 11, 8, 2),
    (14, 'Le Mythe de Sisyphe', 1942, 720, 1, 5, 5),
    (15, 'Contes populaires', NULL, 600, 2, NULL, 4);
  INSERT INTO clients VALUES
    (1, 'Alice Martin', 'alice@example.com', 'Lyon', '2023-01-15'),
    (2, 'Bruno Petit', 'bruno@example.com', 'Paris', '2023-03-02'),
    (3, 'Chloé Durand', 'chloe@example.com', 'Lille', '2023-05-20'),
    (4, 'David Leroy', 'david@example.com', 'Paris', '2023-07-11'),
    (5, 'Emma Moreau', 'emma@example.com', 'Lyon', '2024-01-08'),
    (6, 'Farid Benali', 'farid@example.com', 'Marseille', '2024-02-14'),
    (7, 'Gaëlle Roux', 'gaelle@example.com', 'Paris', '2024-04-30'),
    (8, 'Hugo Faure', 'hugo@example.com', NULL, '2024-06-01');
  INSERT INTO commandes VALUES
    (1, 1, '2024-01-10', 'expediee'),
    (2, 1, '2024-03-05', 'expediee'),
    (3, 2, '2024-02-18', 'expediee'),
    (4, 3, '2024-03-22', 'annulee'),
    (5, 4, '2024-04-02', 'payee'),
    (6, 4, '2024-04-20', 'expediee'),
    (7, 5, '2024-05-15', 'payee'),
    (8, 2, '2024-06-03', 'en_attente'),
    (9, 6, '2024-06-10', 'expediee'),
    (10, 1, '2024-06-25', 'payee');
  INSERT INTO lignes_commande VALUES
    (1, 1, 1), (1, 9, 2),
    (2, 3, 1),
    (3, 13, 1), (3, 11, 1), (3, 12, 1),
    (4, 5, 1),
    (5, 7, 2), (5, 8, 1),
    (6, 10, 1),
    (7, 1, 1), (7, 4, 1),
    (8, 9, 1),
    (9, 13, 2),
    (10, 11, 1), (10, 2, 1), (10, 9, 1);
starter: |-
  SELECT
  FROM livres;
solution: |-
  SELECT titre, stock
  FROM livres;
tests: |-
  SELECT titre, stock FROM livres;
hints:
  - Après SELECT, listez les colonnes séparées par des virgules.
  - Les colonnes voulues s'appellent `titre` et `stock`.
```

```quiz
title: Quiz — Le modèle relationnel
questions:
  - type: single
    prompt: Dans `livres`, quelle colonne est une clé étrangère ?
    choices:
      - text: "`id`"
      - text: "`titre`"
      - text: "`auteur_id`"
        correct: true
      - text: "`prix_cents`"
    explanation: "`auteur_id` référence `auteurs.id`. La colonne `id` de `livres` est, elle, la clé primaire : elle identifie le livre, elle ne pointe vers rien."
    difficulty: facile
  - type: truefalse
    prompt: Une clé primaire peut contenir la même valeur sur deux lignes différentes si les autres colonnes diffèrent.
    answer: false
    explanation: Une clé primaire est unique par définition. Deux lignes ne peuvent jamais partager la même valeur de clé, quelles que soient les autres colonnes.
    difficulty: facile
  - type: single
    prompt: Qu'empêche l'intégrité référentielle ?
    choices:
      - text: Qu'un livre ait un prix négatif
      - text: Qu'un livre référence un auteur qui n'existe pas
        correct: true
      - text: Qu'on stocke deux livres au même titre
      - text: Qu'on lise une table sans clé primaire
    explanation: "L'intégrité référentielle ne concerne que les liens entre tables. Le prix négatif relève d'une autre contrainte (`CHECK`), et deux livres peuvent très bien partager un titre."
    difficulty: moyen
  - type: single
    prompt: Pourquoi la librairie stocke-t-elle les prix en centimes entiers ?
    choices:
      - text: Parce que SQL interdit les nombres à virgule
      - text: Pour éviter les erreurs d'arrondi des nombres flottants
        correct: true
      - text: Pour que les requêtes s'exécutent plus vite
    explanation: "SQL accepte les décimaux, mais un `REAL` binaire représente mal des valeurs comme 0,1. Pour l'argent, on stocke un entier de centimes (ou un type `DECIMAL` exact quand le SGBD en propose un)."
    difficulty: moyen
```

:::remember À retenir
- Une base relationnelle range chaque information **une seule fois**, dans des **tables** liées entre elles.
- La **clé primaire** identifie une ligne ; la **clé étrangère** référence la clé primaire d'une autre table.
- L'**intégrité référentielle** interdit les liens vers des lignes inexistantes.
- `SELECT colonnes FROM table` lit des données ; `SELECT *` lit toutes les colonnes.

Dans la leçon suivante, vous allez filtrer les lignes avec `WHERE` pour ne garder que celles qui vous intéressent.
:::
