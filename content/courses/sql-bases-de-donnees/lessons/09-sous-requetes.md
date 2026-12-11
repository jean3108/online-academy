---
title: Sous-requêtes
summary: Emboîter une requête dans une autre avec IN, EXISTS, comparaisons et tables dérivées.
duration: 35
kind: lesson
---

« Quels livres sont plus chers que le prix moyen du catalogue ? » Pour répondre, il faut d'abord **calculer** le prix moyen, puis comparer chaque livre à ce résultat. Deux étapes, donc deux requêtes : la première est emboîtée dans la seconde. C'est une **sous-requête**.

Dans cette leçon, vous saurez :

- utiliser une sous-requête qui renvoie **une valeur**, **une liste**, ou **une table** ;
- choisir entre `IN` et `EXISTS` ;
- reconnaître une sous-requête **corrélée** ;
- éviter le piège de `NOT IN` avec des `NULL`.

## Une sous-requête qui renvoie une valeur

Une sous-requête est un `SELECT` entre parenthèses. Si elle renvoie **une seule valeur** (une ligne, une colonne), on peut l'utiliser partout où une valeur est attendue.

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
  SELECT titre, prix_cents
  FROM livres
  WHERE prix_cents > (SELECT AVG(prix_cents) FROM livres)
  ORDER BY prix_cents DESC, titre;
```

Le moteur calcule d'abord `AVG(prix_cents)` (environ 867 centimes), puis filtre les livres plus chers. La sous-requête ne dépend pas de la requête principale : elle est évaluée une fois.

:::definition Sous-requête (requête imbriquée)
Un `SELECT` placé entre parenthèses à l'intérieur d'une autre requête. Selon ce qu'elle renvoie, on la place dans un `WHERE` (valeur ou liste), dans un `FROM` (table) ou dans un `SELECT` (valeur).
:::

## Une sous-requête qui renvoie une liste : IN

Avec `IN`, la sous-requête renvoie **une colonne**, et la condition est vraie si la valeur figure dans cette liste.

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
  -- Les clients qui ont au moins une commande annulée
  SELECT nom
  FROM clients
  WHERE id IN (SELECT client_id FROM commandes WHERE statut = 'annulee');
```

On aurait pu écrire une jointure : très souvent, les deux formulations sont équivalentes. La jointure est utile quand on veut **afficher** des colonnes de l'autre table ; la sous-requête, quand on veut seulement **tester** l'existence d'une correspondance, et elle évite les doublons qu'une jointure `1-n` produirait.

:::warning NOT IN et NULL : un classique
Combien d'auteurs n'ont écrit aucun livre ? Essayez :

`SELECT nom FROM auteurs WHERE id NOT IN (SELECT auteur_id FROM livres);`

Résultat : **aucune ligne**, alors que Marguerite Duras n'a rien écrit ! La sous-requête contient un `NULL` (le livre sans auteur) ; `id NOT IN (…, NULL)` est alors inconnu pour toutes les lignes. Deux remèdes : filtrer `WHERE auteur_id IS NOT NULL` dans la sous-requête, ou utiliser `NOT EXISTS`.
:::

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
  -- Essayez : cette requête renvoie 0 ligne à cause du NULL
  SELECT nom FROM auteurs
  WHERE id NOT IN (SELECT auteur_id FROM livres);

  -- Variante corrigée
  SELECT nom FROM auteurs
  WHERE id NOT IN (SELECT auteur_id FROM livres WHERE auteur_id IS NOT NULL);
```

Le bac à sable affiche un résultat par requête : le premier est vide, le second contient Marguerite Duras.

## EXISTS et les sous-requêtes corrélées

`EXISTS (sous-requête)` est vrai si la sous-requête renvoie **au moins une ligne**. Elle est généralement **corrélée** : elle utilise une colonne de la requête principale.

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
  SELECT a.nom
  FROM auteurs AS a
  WHERE EXISTS (
    SELECT 1
    FROM livres AS l
    WHERE l.auteur_id = a.id
      AND l.prix_cents > 1000
  );
```

Ici, pour chaque auteur `a`, la sous-requête cherche s'il a au moins un livre à plus de 10 euros. Le `SELECT 1` est une habitude : seul compte le fait qu'une ligne existe. `NOT EXISTS` renvoie les auteurs sans correspondance, et ne souffre pas du problème des `NULL`.

La corrélation permet aussi de comparer chaque ligne à **son propre groupe** : les livres plus chers que la moyenne de **leur genre**.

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
  SELECT l.titre, l.genre_id, l.prix_cents
  FROM livres AS l
  WHERE l.prix_cents > (
    SELECT AVG(x.prix_cents)
    FROM livres AS x
    WHERE x.genre_id = l.genre_id
  )
  ORDER BY l.genre_id, l.titre;
```

## Une valeur calculée dans le SELECT

Une sous-requête qui renvoie **une seule valeur** peut aussi servir de colonne : on parle de sous-requête *scalaire*. Elle est généralement corrélée, c'est-à-dire qu'elle est calculée pour chaque ligne de la requête principale.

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
  SELECT a.nom,
         (SELECT COUNT(*) FROM livres AS l WHERE l.auteur_id = a.id) AS nb_livres
  FROM auteurs AS a
  ORDER BY nb_livres DESC, a.nom;
```

Marguerite Duras apparaît avec 0 livre, sans `NULL` ni `GROUP BY`. Cette écriture est pratique pour une ou deux colonnes calculées ; au-delà, une jointure avec `GROUP BY` est plus lisible et en général plus rapide.

## Une sous-requête dans le FROM : la table dérivée

Une sous-requête dans `FROM` produit une table temporaire que l'on peut interroger à son tour. Utile pour « agréger un agrégat » : ici, le nombre moyen de commandes par client ayant commandé.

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
  SELECT ROUND(AVG(nb_commandes), 2) AS moyenne_commandes
  FROM (
    SELECT client_id, COUNT(*) AS nb_commandes
    FROM commandes
    GROUP BY client_id
  ) AS par_client;
```

Donnez **toujours** un alias à une table dérivée (`AS par_client`) : PostgreSQL ou MySQL l'exigent, et SQLite l'accepte sans, mais un nom rend la requête lisible.

```mermaid
%% caption: Où placer une sous-requête selon ce qu'elle renvoie
flowchart TD
  Q{Que renvoie la sous-requête ?}
  Q -->|une valeur| V["Comparaison : WHERE col > (SELECT ...)"]
  Q -->|une colonne| L["Liste : WHERE col IN (SELECT ...)"]
  Q -->|tester l'existence| E["WHERE EXISTS (SELECT 1 ...)"]
  Q -->|une table| T["FROM (SELECT ...) AS alias"]
```

```parsons
title: Les clients sans commande, avec NOT EXISTS
language: sql
instructions: Remettez les lignes dans l'ordre.
lines:
  - "SELECT c.nom"
  - "FROM clients AS c"
  - "WHERE NOT EXISTS ("
  - "  SELECT 1"
  - "  FROM commandes AS o"
  - "  WHERE o.client_id = c.id"
  - ");"
```

## Exercices

```exercise
title: Plus cher que la moyenne
language: sql
instructions: |-
  Affichez le `titre` des livres **du genre 2** dont le prix est supérieur ou égal au **prix moyen de tous les livres** (pas seulement de la science-fiction). Triez par titre.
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
  SELECT titre
  FROM livres
  WHERE genre_id = 2
    AND prix_cents >= 0
  ORDER BY titre;
solution: |-
  SELECT titre
  FROM livres
  WHERE genre_id = 2
    AND prix_cents >= (SELECT AVG(prix_cents) FROM livres)
  ORDER BY titre;
tests: |-
  SELECT titre FROM livres WHERE genre_id = 2 AND prix_cents >= (SELECT AVG(prix_cents) FROM livres) ORDER BY titre;
hints:
  - "Remplacez le `0` par une sous-requête entre parenthèses."
  - "`(SELECT AVG(prix_cents) FROM livres)`"
```

```exercise
title: Auteurs sans livre, sans piège
language: sql
instructions: |-
  Affichez le `nom` des auteurs qui n'ont **aucun livre** dans la table `livres`, en utilisant `NOT EXISTS`.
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
  SELECT nom
  FROM auteurs
  WHERE id NOT IN (SELECT auteur_id FROM livres);
solution: |-
  SELECT a.nom
  FROM auteurs AS a
  WHERE NOT EXISTS (
    SELECT 1 FROM livres AS l WHERE l.auteur_id = a.id
  );
tests: |-
  SELECT a.nom FROM auteurs a WHERE NOT EXISTS (SELECT 1 FROM livres l WHERE l.auteur_id = a.id);
hints:
  - "Le starter ne renvoie rien à cause du `NULL` dans `livres.auteur_id`."
  - "Dans la sous-requête, reliez `l.auteur_id` à `a.id`."
```

```exercise
title: Clients ayant commandé un livre de science-fiction
language: sql
instructions: |-
  Affichez le `nom` des clients qui ont commandé **au moins un livre du genre 2**. Chaque client ne doit apparaître qu'une fois. Triez par nom.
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
  SELECT nom
  FROM clients
  WHERE id IN (SELECT client_id FROM commandes)
  ORDER BY nom;
solution: |-
  SELECT nom
  FROM clients
  WHERE id IN (
    SELECT o.client_id
    FROM commandes AS o
    JOIN lignes_commande AS lc ON lc.commande_id = o.id
    JOIN livres AS l ON l.id = lc.livre_id
    WHERE l.genre_id = 2
  )
  ORDER BY nom;
tests: |-
  SELECT nom FROM clients WHERE id IN (SELECT o.client_id FROM commandes o JOIN lignes_commande lc ON lc.commande_id = o.id JOIN livres l ON l.id = lc.livre_id WHERE l.genre_id = 2) ORDER BY nom;
hints:
  - "La sous-requête doit renvoyer des `client_id` : partez de `commandes`."
  - "Joignez ensuite `lignes_commande` puis `livres`, et filtrez sur `genre_id`."
```

```quiz
title: Quiz — Sous-requêtes
questions:
  - type: single
    prompt: Que renvoie la requête `SELECT nom FROM auteurs WHERE id NOT IN (SELECT auteur_id FROM livres)` quand `livres.auteur_id` contient au moins un `NULL` ?
    choices:
      - text: Les auteurs sans livre
      - text: Aucune ligne
        correct: true
      - text: Une erreur de syntaxe
    explanation: "Si la liste contient un `NULL`, `x NOT IN (…, NULL)` n'est jamais vrai (il est inconnu). `NOT EXISTS` ou un filtre `IS NOT NULL` dans la sous-requête règlent le problème."
    difficulty: difficile
  - type: single
    prompt: Dans quel cas une sous-requête s'écrit-elle dans la clause `FROM` ?
    choices:
      - text: Quand elle renvoie une seule valeur à comparer
      - text: Quand on veut interroger son résultat comme une table, par exemple pour agréger un agrégat
        correct: true
      - text: Quand on veut tester l'existence d'une ligne
    explanation: "Une table dérivée (avec alias obligatoire) permet d'appliquer un second traitement au résultat d'une première requête. Valeur : `WHERE col > (…)`, existence : `EXISTS`."
    difficulty: moyen
  - type: truefalse
    prompt: Une sous-requête corrélée est évaluée une seule fois, avant la requête principale.
    answer: false
    explanation: Une sous-requête corrélée dépend d'une colonne de la ligne courante de la requête principale ; conceptuellement, elle est réévaluée pour chaque ligne (les moteurs optimisent, mais la logique reste celle-là).
    difficulty: moyen
  - type: short
    prompt: Quel opérateur est vrai dès que la sous-requête renvoie au moins une ligne, et qui, nié (`NOT …`), n'est pas piégé par les `NULL` comme `NOT IN` ?
    answers:
      - EXISTS
    placeholder: Un mot-clé SQL
    explanation: "`EXISTS` teste seulement la présence d'une ligne, sans comparer de valeurs : un `NULL` dans la sous-requête ne change rien. `NOT EXISTS` est donc la forme sûre pour chercher « ce qui n'a pas de correspondance »."
    difficulty: facile
  - type: numeric
    prompt: Combien de livres sont strictement plus chers que la moyenne du catalogue (environ 867 centimes) ?
    answer: 7
    explanation: Les Misérables (1250), Les Dépossédés (1050), Fondation (990), Notre-Dame de Paris (990), La Main gauche de la nuit (940), La Peste (890) et Vingt mille lieues sous les mers (890).
    difficulty: moyen
```

:::remember À retenir
- Une sous-requête est un `SELECT` entre parenthèses : valeur (`> (SELECT AVG…)`), liste (`IN`), existence (`EXISTS`) ou table (`FROM (…) AS alias`).
- Une sous-requête **corrélée** utilise une colonne de la requête externe.
- `NOT IN` + `NULL` renvoie zéro ligne : préférez `NOT EXISTS`.
- Jointure pour afficher, sous-requête pour tester : souvent équivalentes, à vous de choisir la plus lisible.

Bravo : vous savez interroger une base. Le quiz de module vous attend avant de passer à l'écriture des données.
:::
