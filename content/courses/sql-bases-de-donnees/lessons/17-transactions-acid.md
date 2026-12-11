---
title: Transactions et propriétés ACID
summary: Regrouper plusieurs écritures pour qu'elles réussissent toutes ou échouent toutes.
duration: 30
kind: lesson
---

Un client valide son panier : deux exemplaires de *L'Étranger*. Le site doit (1) créer la commande, (2) ajouter sa ligne, (3) décrémenter le stock. Si le serveur plante entre la deuxième et la troisième étape, la commande existe mais le stock n'a pas bougé : le livre sera peut-être vendu une fois de trop. Il faut pouvoir dire « ces trois écritures forment un tout ».

Dans cette leçon, vous saurez :

- délimiter une **transaction** avec `BEGIN`, `COMMIT` et `ROLLBACK` ;
- expliquer les quatre propriétés **ACID** ;
- reconnaître les problèmes de concurrence (mise à jour perdue) et la bonne façon de les éviter.

## Qu'est-ce qu'une transaction ?

:::definition Transaction
Un groupe d'opérations traité comme **un tout indivisible** : soit toutes les opérations sont appliquées (`COMMIT`), soit aucune ne l'est (`ROLLBACK`). Tant qu'une transaction n'est pas validée, ses modifications ne sont pas définitives.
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
  BEGIN;

  INSERT INTO commandes (id, client_id, date_commande, statut)
  VALUES (11, 7, '2024-07-02', 'payee');
  INSERT INTO lignes_commande (commande_id, livre_id, quantite)
  VALUES (11, 9, 2);
  UPDATE livres SET stock = stock - 2 WHERE id = 9;

  COMMIT;

  SELECT (SELECT stock FROM livres WHERE id = 9) AS stock_etranger,
         (SELECT COUNT(*) FROM lignes_commande WHERE commande_id = 11) AS nb_lignes;
```

`BEGIN` ouvre la transaction, `COMMIT` la valide. Si quelque chose se passe mal avant le `COMMIT` (une erreur, une panne, un `ROLLBACK`), tout est annulé. Remplacez `COMMIT` par `ROLLBACK` et relancez : le stock reste à 20 et la commande n'existe plus.

:::info Chaque instruction est déjà une transaction
Hors `BEGIN`, chaque instruction `INSERT`, `UPDATE` ou `DELETE` est validée immédiatement (mode « autocommit »). C'est vrai aussi d'une instruction qui touche plusieurs lignes : elle réussit ou échoue en entier.
:::

## Les quatre propriétés ACID

Un SGBD sérieux garantit quatre propriétés, résumées par l'acronyme **ACID**.

| Lettre | Propriété | Garantie | Exemple de la librairie |
| --- | --- | --- | --- |
| **A** | Atomicité | tout ou rien | commande, ligne et stock sont enregistrés ensemble ou pas du tout |
| **C** | Cohérence | la base passe d'un état valide à un autre état valide | les contraintes (`CHECK`, clés étrangères) restent respectées |
| **I** | Isolation | des transactions simultanées ne se perturbent pas | deux clients qui achètent le dernier exemplaire ne le « vendent » pas deux fois |
| **D** | Durabilité | une transaction validée survit à une panne | après `COMMIT`, la commande est toujours là si le serveur redémarre |

```flashcards
title: ACID
cards:
  - front: Atomicité
    back: Une transaction s'applique entièrement ou pas du tout.
  - front: Cohérence
    back: Après la transaction, toutes les contraintes de la base sont respectées.
  - front: Isolation
    back: Chaque transaction se comporte comme si elle s'exécutait seule, malgré les accès simultanés.
  - front: Durabilité
    back: Une fois validée par COMMIT, une transaction n'est jamais perdue, même en cas de panne.
  - front: ROLLBACK
    back: Annule toutes les modifications de la transaction en cours.
```

## Quand une erreur survient

Les contraintes jouent leur rôle dans les transactions. Imaginons que la table `livres` porte `CHECK (stock >= 0)` : la décrémentation d'un livre épuisé échoue, et l'application peut alors annuler toute la commande avec `ROLLBACK`, au lieu de laisser une commande à moitié enregistrée.

```playground
language: sql
setup: |-
  CREATE TABLE stock_livres (id INTEGER PRIMARY KEY, titre TEXT NOT NULL, stock INTEGER NOT NULL CHECK (stock >= 0));
  INSERT INTO stock_livres VALUES (1, 'Voyage au centre de la Terre', 0), (2, 'La Peste', 9);
code: |-
  BEGIN;
  UPDATE stock_livres SET stock = stock - 1 WHERE id = 2;   -- réussit
  -- UPDATE stock_livres SET stock = stock - 1 WHERE id = 1; -- violerait le CHECK : erreur
  ROLLBACK;                                                  -- on annule tout, y compris la première ligne

  SELECT id, titre, stock FROM stock_livres ORDER BY id;
```

## Isolation et mise à jour perdue

Deux clients achètent *La Peste* au même instant. Une application naïve lit le stock, calcule, puis réécrit :

```mermaid
%% caption: Mise à jour perdue : deux lectures du même stock, deux écritures, un seul exemplaire décompté
sequenceDiagram
  participant A as Client A
  participant B as Client B
  participant DB as Base de données
  A->>DB: lit stock = 9
  B->>DB: lit stock = 9
  A->>DB: écrit stock = 8
  B->>DB: écrit stock = 8
  Note over DB: Deux ventes, mais le stock n'a baissé que de 1
```

Deux remèdes :

1. **Écrire l'opération, pas le résultat** : `UPDATE livres SET stock = stock - 1 WHERE id = 10 AND stock > 0` est atomique et ne se perd jamais.
2. **Utiliser une transaction avec un niveau d'isolation adapté** (selon le SGBD : verrous, `SERIALIZABLE`…) quand la logique est plus complexe.

Les SGBD proposent plusieurs **niveaux d'isolation** : plus ils sont stricts, plus les transactions sont protégées les unes des autres, au prix de performances moindres. Le standard SQL en définit quatre, selon les anomalies qu'ils autorisent encore :

| Niveau | Lecture sale | Lecture non répétable | Lecture fantôme |
| --- | --- | --- | --- |
| `READ UNCOMMITTED` | possible | possible | possible |
| `READ COMMITTED` | impossible | possible | possible |
| `REPEATABLE READ` | impossible | impossible | possible |
| `SERIALIZABLE` | impossible | impossible | impossible |

Une **lecture sale** consiste à voir une écriture que son auteur n'a pas encore validée (et qu'il peut annuler). Une **lecture non répétable** : relire la même ligne dans une transaction et obtenir une autre valeur, parce qu'une autre transaction l'a validée entre-temps. Une **lecture fantôme** : relire un ensemble de lignes et voir apparaître de nouvelles lignes. Les moteurs diffèrent dans les détails (PostgreSQL travaille par défaut en `READ COMMITTED`, MySQL InnoDB en `REPEATABLE READ`) ; SQLite, qui n'autorise qu'une seule écriture à la fois, se comporte comme du `SERIALIZABLE`. Pour un débutant, retenez le principe : *une transaction ne doit voir ni les écritures non validées des autres, ni subir de mises à jour perdues*.

:::tip Gardez les transactions courtes
Une transaction ouverte maintient des verrous. N'y mettez que les écritures qui doivent réussir ensemble, jamais d'attente d'une saisie utilisateur ou d'un appel réseau.
:::

## Exercices

```parsons
title: Une commande en une transaction
language: sql
instructions: Remettez les instructions dans l'ordre pour enregistrer une commande de façon atomique.
lines:
  - "BEGIN;"
  - "INSERT INTO commandes (id, client_id, date_commande, statut) VALUES (11, 7, '2024-07-02', 'payee');"
  - "INSERT INTO lignes_commande (commande_id, livre_id, quantite) VALUES (11, 9, 2);"
  - "UPDATE livres SET stock = stock - 2 WHERE id = 9;"
  - "COMMIT;"
```

```exercise
title: Enregistrer une commande de façon atomique
language: sql
instructions: |-
  Dans **une transaction**, créez la commande n°`11` (client 7, date `2024-07-02`, statut `payee`), ajoutez-lui 2 exemplaires du livre 9, retirez 2 unités de son stock, puis validez. Conservez le `SELECT` final.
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
  BEGIN;
  -- À compléter, puis validez la transaction

  SELECT (SELECT stock FROM livres WHERE id = 9) AS stock,
         (SELECT COUNT(*) FROM lignes_commande WHERE commande_id = 11) AS nb_lignes;
solution: |-
  BEGIN;
  INSERT INTO commandes (id, client_id, date_commande, statut) VALUES (11, 7, '2024-07-02', 'payee');
  INSERT INTO lignes_commande (commande_id, livre_id, quantite) VALUES (11, 9, 2);
  UPDATE livres SET stock = stock - 2 WHERE id = 9;
  COMMIT;

  SELECT (SELECT stock FROM livres WHERE id = 9) AS stock,
         (SELECT COUNT(*) FROM lignes_commande WHERE commande_id = 11) AS nb_lignes;
tests: |-
  BEGIN;
  INSERT INTO commandes (id, client_id, date_commande, statut) VALUES (11, 7, '2024-07-02', 'payee');
  INSERT INTO lignes_commande (commande_id, livre_id, quantite) VALUES (11, 9, 2);
  UPDATE livres SET stock = stock - 2 WHERE id = 9;
  COMMIT;
  SELECT (SELECT stock FROM livres WHERE id = 9), (SELECT COUNT(*) FROM lignes_commande WHERE commande_id = 11);
hints:
  - "Trois écritures : `INSERT` dans `commandes`, `INSERT` dans `lignes_commande`, `UPDATE` sur `livres`."
  - "Terminez par `COMMIT;` avant le `SELECT` final."
```

```exercise
title: Annuler une opération hasardeuse
language: sql
instructions: |-
  Un script de test supprime toutes les lignes de commande. Conservez le `DELETE`, encadrez-le dans une transaction et **annulez-la**, de sorte que le nombre de lignes de commande (`nb_lignes`) reste à 17.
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
  DELETE FROM lignes_commande;

  SELECT COUNT(*) AS nb_lignes FROM lignes_commande;
solution: |-
  BEGIN;
  DELETE FROM lignes_commande;
  ROLLBACK;

  SELECT COUNT(*) AS nb_lignes FROM lignes_commande;
tests: |-
  SELECT COUNT(*) FROM lignes_commande;
hints:
  - "Ouvrez la transaction avec `BEGIN;` avant le `DELETE`."
  - "Terminez par `ROLLBACK;` plutôt que `COMMIT;`."
```

```quiz
title: Quiz — Transactions et ACID
questions:
  - type: matching
    prompt: Associez chaque propriété ACID à sa garantie.
    pairs:
      - left: Atomicité
        right: Tout ou rien
      - left: Cohérence
        right: Les contraintes restent respectées
      - left: Isolation
        right: Les transactions simultanées ne se perturbent pas
      - left: Durabilité
        right: Une transaction validée survit à une panne
    explanation: Ce sont les quatre garanties d'un SGBD transactionnel.
    difficulty: facile
  - type: single
    prompt: "Après `BEGIN; UPDATE livres SET stock = 0; ROLLBACK;`, quel est l'état de la table `livres` ?"
    choices:
      - text: Tous les stocks valent 0
      - text: Elle est inchangée
        correct: true
      - text: La table est verrouillée définitivement
    explanation: "`ROLLBACK` annule toutes les modifications de la transaction en cours : c'est le `A` d'ACID."
    difficulty: facile
  - type: single
    prompt: "Deux clients lisent un stock de 9, chacun calcule 9 - 1 = 8 et écrit 8. Quel problème est illustré ?"
    choices:
      - text: Une violation de durabilité
      - text: Une mise à jour perdue (défaut d'isolation)
        correct: true
      - text: Une violation de clé étrangère
    explanation: Deux ventes ont eu lieu, mais le stock n'a baissé que d'une unité. Écrire `stock = stock - 1` directement dans l'`UPDATE` évite ce problème.
    difficulty: moyen
  - type: single
    prompt: "Une transaction lit une ligne, une autre transaction modifie puis valide cette ligne, et la première la relit : elle obtient une valeur différente. Comment nomme-t-on cette anomalie ?"
    choices:
      - text: Une lecture sale
      - text: Une lecture non répétable
        correct: true
      - text: Une violation de durabilité
    explanation: "La seconde transaction a validé sa modification : il ne s'agit donc pas d'une lecture sale (qui porterait sur une écriture non validée). Relire une même ligne et la trouver changée est une lecture non répétable, que `REPEATABLE READ` et `SERIALIZABLE` empêchent."
    difficulty: difficile
  - type: truefalse
    prompt: "Une instruction `UPDATE` qui modifie 100 lignes est appliquée en entier ou pas du tout, même sans `BEGIN`."
    answer: true
    explanation: "Chaque instruction est elle-même atomique. Une erreur sur la 57e ligne annule les 56 premières modifications de cette instruction."
    difficulty: difficile
  - type: single
    prompt: "Quelle est la meilleure raison d'utiliser une transaction pour passer une commande ?"
    choices:
      - text: Pour que la requête s'exécute plus vite
      - text: Pour que la commande, ses lignes et la baisse de stock soient enregistrées ensemble ou pas du tout
        correct: true
      - text: Pour éviter d'écrire des clés étrangères
    explanation: "L'intérêt est l'atomicité. Une transaction n'accélère pas la requête et ne remplace pas les clés étrangères."
    difficulty: facile
```

:::remember À retenir
- Une transaction regroupe des écritures : `BEGIN` … `COMMIT` (valider) ou `ROLLBACK` (annuler).
- **ACID** : Atomicité, Cohérence, Isolation, Durabilité.
- Écrivez `stock = stock - 1` dans le `UPDATE` plutôt que de relire puis réécrire la valeur : cela évite la mise à jour perdue.
- Gardez les transactions courtes et ciblées.

Dans la leçon suivante, vous allez donner un nom à une requête complexe pour la réutiliser : les vues.
:::
