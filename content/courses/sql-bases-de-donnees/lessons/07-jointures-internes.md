---
title: Jointures internes
summary: Relier plusieurs tables avec INNER JOIN pour afficher des noms au lieu de numéros.
duration: 35
kind: lesson
---

Jusqu'ici, nos résultats affichaient des numéros : `genre_id = 2`, `auteur_id = 3`. Pas très parlant pour un client de la librairie. Les noms se trouvent dans d'autres tables ; il faut donc **recoller** les morceaux au moment de la lecture. C'est le travail de la jointure, l'opération la plus caractéristique du modèle relationnel.

Dans cette leçon, vous saurez :

- expliquer ce qu'est une jointure et pourquoi un produit cartésien est un piège ;
- écrire un `INNER JOIN ... ON` entre deux, puis trois tables ;
- utiliser des alias de tables pour lever les ambiguïtés ;
- combiner jointure, filtre et agrégat.

## Le problème : un numéro n'est pas un nom

Les livres ne contiennent que `auteur_id`. Pour obtenir le nom de l'auteur, il faut aller le chercher dans `auteurs` en suivant la clé étrangère. Une **jointure** associe chaque ligne d'une table à la ou aux lignes d'une autre table dont la clé correspond.

```mermaid
%% caption: La jointure suit la clé étrangère : livres.auteur_id = auteurs.id
flowchart LR
  L["livres : id=3, titre=Frankenstein, auteur_id=2"] -->|auteur_id = id| A["auteurs : id=2, nom=Mary Shelley"]
  L --> R["résultat : Frankenstein, Mary Shelley"]
  A --> R
```

## INNER JOIN ... ON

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
  SELECT l.titre, a.nom AS auteur
  FROM livres AS l
  INNER JOIN auteurs AS a ON a.id = l.auteur_id
  ORDER BY a.nom, l.titre;
```

Lisons cette requête :

1. `FROM livres AS l` : on part de la table `livres`, que l'on appelle `l` pour la suite ;
2. `INNER JOIN auteurs AS a` : on lui associe `auteurs`, appelée `a` ;
3. `ON a.id = l.auteur_id` : la **condition de jointure** — une ligne de `livres` est associée à la ligne d'`auteurs` dont l'`id` vaut son `auteur_id`.

:::definition Jointure interne (INNER JOIN)
Ne garde que les couples de lignes **pour lesquels la condition `ON` est vraie**. Une ligne sans correspondance, d'un côté ou de l'autre, disparaît du résultat. `INNER` est facultatif : `JOIN` seul veut dire `INNER JOIN`.
:::

Comptez les lignes du résultat : il y en a **14**, alors que la table `livres` en compte 15. Le livre « Contes populaires » n'a pas d'auteur (`auteur_id` est `NULL`) : il n'a aucune correspondance, donc il disparaît. Nous verrons à la leçon suivante comment le conserver.

:::tip Les alias de tables
`livres AS l` raccourcit la requête, et surtout lève les ambiguïtés : `id` existe dans `livres` **et** dans `auteurs`. Écrire `l.id` ou `a.id` dit précisément de quelle table on parle. Préfixez toutes les colonnes dès qu'il y a une jointure, même quand ce n'est pas obligatoire.
:::

## Le piège du produit cartésien

Que se passe-t-il si on oublie la condition de jointure ?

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
  SELECT COUNT(*) AS nb_lignes
  FROM livres, auteurs;
```

Résultat : **120** lignes, soit 15 livres × 8 auteurs. Écrire plusieurs tables séparées par des virgules, sans condition, associe **chaque** ligne de l'une à **chaque** ligne de l'autre : c'est le **produit cartésien**. Avec deux tables de 100 000 lignes, on obtiendrait 10 milliards de lignes et un serveur à genoux.

:::warning Toujours une condition ON
Si le nombre de lignes de votre résultat est bien plus grand qu'attendu, cherchez d'abord une condition de jointure manquante ou incorrecte. Préférez la syntaxe `JOIN ... ON`, qui force à écrire la condition.
:::

## Relier trois tables ou plus

On enchaîne les `JOIN` : chacun ajoute une table, avec sa propre condition `ON`. Pour afficher le titre, l'auteur et le **libellé du genre** :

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
  SELECT l.titre, a.nom AS auteur, g.libelle AS genre
  FROM livres AS l
  JOIN auteurs AS a ON a.id = l.auteur_id
  JOIN genres  AS g ON g.id = l.genre_id
  WHERE l.annee > 1900
  ORDER BY l.annee;
```

On peut aussi remonter un chemin plus long, jusqu'à la table de liaison `lignes_commande`. Quels sont les livres commandés par chaque client ? Le trajet est `clients → commandes → lignes_commande → livres`.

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
  SELECT c.nom AS client, o.date_commande, l.titre, lc.quantite
  FROM clients AS c
  JOIN commandes AS o ON o.client_id = c.id
  JOIN lignes_commande AS lc ON lc.commande_id = o.id
  JOIN livres AS l ON l.id = lc.livre_id
  WHERE c.nom = 'Alice Martin'
  ORDER BY o.date_commande, l.titre;
```

La table `lignes_commande` est une **table d'association** : elle relie les commandes aux livres (une commande contient plusieurs livres, un livre figure dans plusieurs commandes). Nous la retrouverons dans la leçon de modélisation.

## Jointure et agrégat

Les jointures se combinent naturellement avec `GROUP BY`. Les noms deviennent enfin lisibles :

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
  SELECT g.libelle AS genre, COUNT(*) AS nb_livres
  FROM livres AS l
  JOIN genres AS g ON g.id = l.genre_id
  GROUP BY g.id, g.libelle
  ORDER BY nb_livres DESC, g.libelle;
```

Regroupez sur la **clé** (`g.id`) et ajoutez le libellé : deux genres qui porteraient le même nom resteraient ainsi distincts.

```fill
title: Compléter une jointure
instructions: Complétez la requête qui affiche chaque commande avec le nom de son client.
code: true
language: sql
text: |-
  SELECT o.id, c.nom
  FROM commandes AS o
  {{JOIN|INNER JOIN}} clients AS c {{ON}} c.id = o.client_id;
```

## Exercices

```exercise
title: Chaque livre avec son auteur
language: sql
instructions: |-
  Affichez le `titre` de chaque livre et le `nom` de son auteur, pour les livres parus **avant 1900**, triés par titre.
  (Le starter oublie la condition de jointure : observez le résultat.)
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
  SELECT l.titre, a.nom
  FROM livres AS l, auteurs AS a
  WHERE l.annee < 1900
  ORDER BY l.titre;
solution: |-
  SELECT l.titre, a.nom
  FROM livres AS l
  JOIN auteurs AS a ON a.id = l.auteur_id
  WHERE l.annee < 1900
  ORDER BY l.titre;
tests: |-
  SELECT l.titre, a.nom FROM livres l JOIN auteurs a ON a.id = l.auteur_id WHERE l.annee < 1900 ORDER BY l.titre;
hints:
  - "Remplacez la virgule par `JOIN ... ON`."
  - "La condition est `a.id = l.auteur_id`."
```

```exercise
title: Qui a commandé quoi ?
language: sql
instructions: |-
  Affichez le `nom` du client et le `titre` du livre pour chaque ligne de commande **dont la commande est au statut `payee`**. Triez par nom de client, puis par titre.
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
  SELECT c.nom, l.titre
  FROM clients AS c
  JOIN commandes AS o ON o.client_id = c.id
  ORDER BY c.nom, l.titre;
solution: |-
  SELECT c.nom, l.titre
  FROM clients AS c
  JOIN commandes AS o ON o.client_id = c.id
  JOIN lignes_commande AS lc ON lc.commande_id = o.id
  JOIN livres AS l ON l.id = lc.livre_id
  WHERE o.statut = 'payee'
  ORDER BY c.nom, l.titre;
tests: |-
  SELECT c.nom, l.titre FROM clients c JOIN commandes o ON o.client_id = c.id JOIN lignes_commande lc ON lc.commande_id = o.id JOIN livres l ON l.id = lc.livre_id WHERE o.statut = 'payee' ORDER BY c.nom, l.titre;
hints:
  - "Il manque deux jointures : `lignes_commande`, puis `livres`."
  - "Le filtre porte sur `o.statut`."
```

```exercise
title: Chiffre d'affaires par client
language: sql
instructions: |-
  Calculez le chiffre d'affaires de chaque client en **centimes** (somme de `quantite × prix_cents`) en ignorant les commandes annulées. Affichez `nom` et `ca_cents`, du plus grand au plus petit chiffre d'affaires.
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
  SELECT c.nom, SUM(lc.quantite * l.prix_cents) AS ca_cents
  FROM clients AS c
  JOIN commandes AS o ON o.client_id = c.id
  GROUP BY c.id, c.nom
  ORDER BY ca_cents DESC;
solution: |-
  SELECT c.nom, SUM(lc.quantite * l.prix_cents) AS ca_cents
  FROM clients AS c
  JOIN commandes AS o ON o.client_id = c.id
  JOIN lignes_commande AS lc ON lc.commande_id = o.id
  JOIN livres AS l ON l.id = lc.livre_id
  WHERE o.statut <> 'annulee'
  GROUP BY c.id, c.nom
  ORDER BY ca_cents DESC;
tests: |-
  SELECT c.nom, SUM(lc.quantite * l.prix_cents) FROM clients c JOIN commandes o ON o.client_id = c.id JOIN lignes_commande lc ON lc.commande_id = o.id JOIN livres l ON l.id = lc.livre_id WHERE o.statut <> 'annulee' GROUP BY c.id, c.nom ORDER BY 2 DESC;
hints:
  - "Joignez `lignes_commande` puis `livres` pour accéder à `quantite` et `prix_cents`."
  - "Excluez les annulées dans `WHERE`, avant le regroupement."
```

```quiz
title: Quiz — Jointures internes
questions:
  - type: numeric
    prompt: "`livres` contient 15 lignes et `auteurs` 8. Combien de lignes produit `SELECT * FROM livres, auteurs` (sans condition) ?"
    answer: 120
    explanation: Le produit cartésien associe chaque ligne à chaque ligne, soit 15 × 8 = 120.
    difficulty: facile
  - type: single
    prompt: Une jointure interne entre `livres` et `auteurs` sur `auteur_id` renvoie 14 lignes sur 15 livres. Pourquoi ?
    choices:
      - text: Un livre est en double dans la table
      - text: Un livre a un `auteur_id` à `NULL`, donc aucune correspondance, et la ligne est écartée
        correct: true
      - text: "`INNER JOIN` supprime toujours une ligne"
    explanation: "`NULL = quelquechose` n'est jamais vrai : la condition `ON` échoue pour ce livre, et `INNER JOIN` ne garde que les correspondances."
    difficulty: moyen
  - type: single
    prompt: |-
      Quelle est l'erreur dans cette requête ?

      ```sql
      SELECT titre, nom
      FROM livres
      JOIN auteurs;
      ```
    choices:
      - text: Il manque la condition `ON a.id = l.auteur_id` (ici : `ON auteurs.id = livres.auteur_id`)
        correct: true
      - text: "`JOIN` doit être écrit en minuscules"
      - text: Il faut remplacer `JOIN` par `FROM`
    explanation: Sans condition, la jointure ne relie rien (SQLite l'accepte comme produit cartésien, d'autres SGBD la refusent). Dans tous les cas, le résultat ne correspond pas à ce que l'on veut.
    difficulty: moyen
  - type: multiple
    prompt: Quelles colonnes doivent être préfixées par un alias dans `livres l JOIN genres g ON ...` pour éviter une ambiguïté ?
    choices:
      - text: "`id` (présente dans les deux tables)"
        correct: true
      - text: "`titre` (seulement dans `livres`)"
      - text: "`libelle` (seulement dans `genres`)"
    explanation: "Seule `id` existe dans les deux tables : sans préfixe, le moteur ne sait pas laquelle choisir. Préfixer toutes les colonnes reste néanmoins une excellente habitude."
    difficulty: facile
```

:::remember À retenir
- Une jointure relie deux tables en suivant une clé étrangère : `JOIN autre ON condition`.
- `INNER JOIN` ne garde que les lignes qui ont une correspondance des deux côtés.
- Sans condition, on obtient un **produit cartésien** (lignes × lignes).
- Utilisez des alias de tables et préfixez les colonnes.

Que faire des livres sans auteur, ou des clients sans commande ? La leçon suivante répond avec les jointures externes.
:::
