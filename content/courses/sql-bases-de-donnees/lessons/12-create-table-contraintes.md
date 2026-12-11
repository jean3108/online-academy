---
title: CREATE TABLE et contraintes
summary: Définir une table avec ses types, clés et contraintes pour que la base refuse les données incohérentes.
duration: 35
kind: lesson
---

Votre librairie veut permettre aux clients de noter les livres de 1 à 5. Si la base accepte une note de 42, une note vide, ou deux avis du même client sur le même livre, il faudra vérifier tout cela dans chaque programme qui écrit des données, et un seul oubli suffira à polluer les statistiques. La bonne approche : **déclarer les règles dans la base**, une fois pour toutes.

Dans cette leçon, vous saurez :

- créer une table avec `CREATE TABLE` et choisir des types ;
- déclarer des clés primaires (simples ou composées) et des clés étrangères ;
- poser les contraintes `NOT NULL`, `UNIQUE`, `DEFAULT` et `CHECK` ;
- choisir une action de suppression (`ON DELETE`) ;
- modifier ou supprimer une table (`ALTER TABLE`, `DROP TABLE`).

## Créer une table

La syntaxe : le nom de la table, puis entre parenthèses la liste des colonnes (nom, type, contraintes) et les contraintes de table.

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
  CREATE TABLE avis (
    id          INTEGER PRIMARY KEY,
    client_id   INTEGER NOT NULL REFERENCES clients(id),
    livre_id    INTEGER NOT NULL REFERENCES livres(id),
    note        INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
    commentaire TEXT,
    UNIQUE (client_id, livre_id)
  );

  INSERT INTO avis (client_id, livre_id, note, commentaire)
  VALUES (1, 9, 5, 'Un classique'), (2, 9, 4, NULL);

  SELECT * FROM avis;
```

Chaque ligne de la définition a son rôle :

| Élément | Rôle |
| --- | --- |
| `id INTEGER PRIMARY KEY` | clé primaire ; en SQLite, un entier attribué automatiquement |
| `NOT NULL` | la valeur est obligatoire |
| `REFERENCES clients(id)` | clé étrangère vers `clients.id` |
| `CHECK (note BETWEEN 1 AND 5)` | condition que doit respecter chaque ligne |
| `UNIQUE (client_id, livre_id)` | un client ne peut noter un livre qu'une fois |
| `commentaire TEXT` | colonne facultative (pas de `NOT NULL`) |

## Les types de données

Le type d'une colonne décrit ce qu'elle peut contenir. Les noms varient selon les SGBD ; voici les familles courantes, avec les types SQLite.

| Famille | Types usuels (standard) | Dans SQLite |
| --- | --- | --- |
| Entier | `INTEGER`, `SMALLINT`, `BIGINT` | `INTEGER` |
| Décimal exact | `DECIMAL(10,2)`, `NUMERIC` | `NUMERIC` (ici : centimes en `INTEGER`) |
| Décimal approché | `REAL`, `FLOAT`, `DOUBLE` | `REAL` |
| Texte | `CHAR(n)`, `VARCHAR(n)`, `TEXT` | `TEXT` |
| Date et heure | `DATE`, `TIMESTAMP` | `TEXT` au format `AAAA-MM-JJ` (ou entier) |
| Booléen | `BOOLEAN` | `INTEGER` (0 ou 1) |

:::info SQLite et le typage souple
SQLite applique une « affinité » de type : il accepterait d'écrire du texte dans une colonne `INTEGER` si le texte ne ressemble pas à un nombre. Les autres SGBD sont stricts. Les contraintes (`CHECK`, `NOT NULL`) deviennent donc d'autant plus importantes. Le mot-clé `STRICT` en fin de `CREATE TABLE` active un typage strict dans les versions récentes.
:::

## Les contraintes, une par une

- **`PRIMARY KEY`** : unique et non nulle. Elle peut être composée : `PRIMARY KEY (commande_id, livre_id)`.
- **`NOT NULL`** : interdit l'absence de valeur.
- **`UNIQUE`** : interdit les doublons (mais accepte plusieurs `NULL` dans la plupart des SGBD). L'e-mail d'un client est un bon candidat.
- **`DEFAULT valeur`** : valeur prise quand la colonne est omise à l'insertion (`stock INTEGER NOT NULL DEFAULT 0`).
- **`CHECK (condition)`** : n'importe quelle condition sur la ligne (`prix_cents >= 0`).
- **`FOREIGN KEY`** (ou `REFERENCES`) : impose que la valeur existe dans la table référencée.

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
  CREATE TABLE avis (
    client_id INTEGER NOT NULL REFERENCES clients(id),
    livre_id  INTEGER NOT NULL REFERENCES livres(id),
    note      INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
    PRIMARY KEY (client_id, livre_id)
  );

  -- OR IGNORE : une ligne qui viole une contrainte est simplement ignorée
  INSERT OR IGNORE INTO avis (client_id, livre_id, note)
  VALUES (1, 1, 5),   -- valide
         (1, 1, 4),   -- doublon de clé primaire : ignoré
         (2, 1, 9);   -- viole le CHECK : ignorée

  SELECT * FROM avis;
```

Sans `OR IGNORE`, la première violation interromprait l'instruction avec une erreur (par exemple `CHECK constraint failed: note BETWEEN 1 AND 5`) : c'est ce que vous voulez en production, car l'erreur signale un bug.

## Que faire quand on supprime une ligne référencée ?

Que doit-il se passer si on supprime un client qui a laissé des avis ? La clé étrangère accepte une règle `ON DELETE` :

| Règle | Effet à la suppression de la ligne référencée |
| --- | --- |
| `RESTRICT` / `NO ACTION` (défaut) | la suppression est **refusée** |
| `CASCADE` | les lignes qui la référencent sont **supprimées aussi** |
| `SET NULL` | la clé étrangère est mise à `NULL` (colonne nullable) |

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
  PRAGMA foreign_keys = ON;

  CREATE TABLE favoris (
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    livre_id  INTEGER NOT NULL REFERENCES livres(id)  ON DELETE CASCADE,
    PRIMARY KEY (client_id, livre_id)
  );
  INSERT INTO favoris VALUES (7, 1), (7, 3), (8, 9);

  DELETE FROM clients WHERE id = 7;   -- les favoris du client 7 disparaissent avec lui

  SELECT * FROM favoris;
```

:::warning CASCADE : à utiliser avec discernement
Pour des données « dépendantes » (favoris, lignes d'une commande), la cascade est pratique. Pour des données qui ont une valeur propre (les commandes d'un client, historique comptable), préférez refuser la suppression ou *désactiver* le client (une colonne `actif`) plutôt que d'effacer en chaîne.
:::

## Modifier ou supprimer une table

```sql
-- Ajouter une colonne (les lignes existantes recevront NULL ou la valeur par défaut)
ALTER TABLE livres ADD COLUMN isbn TEXT;

-- Renommer une table
ALTER TABLE avis RENAME TO notes_clients;

-- Supprimer définitivement une table et ses données
DROP TABLE favoris;
```

`DROP TABLE` est irréversible. `CREATE TABLE IF NOT EXISTS` et `DROP TABLE IF EXISTS` évitent les erreurs quand on rejoue un script.

```fill
title: Compléter la définition d'une table
instructions: Complétez la table des adresses de livraison.
code: true
language: sql
text: |-
  CREATE TABLE adresses (
    id        INTEGER {{PRIMARY KEY}},
    client_id INTEGER NOT NULL {{REFERENCES}} clients(id),
    ville     TEXT {{NOT NULL}},
    pays      TEXT NOT NULL {{DEFAULT}} 'France'
  );
```

```match
title: Quelle contrainte pour quelle règle ?
instructions: Associez chaque règle métier à la contrainte qui l'exprime.
pairs:
  - ["Un e-mail ne peut pas servir deux fois", UNIQUE]
  - ["Une note est comprise entre 1 et 5", CHECK]
  - ["Un livre doit référencer un auteur existant", FOREIGN KEY]
  - ["Le titre est obligatoire", NOT NULL]
  - ["Le stock vaut 0 par défaut", DEFAULT]
```

## Exercices

```exercise
title: Créer la table des avis
language: sql
instructions: |-
  Créez la table `avis` avec : `client_id` et `livre_id` (entiers obligatoires, clés étrangères vers `clients` et `livres`), `note` (entier obligatoire compris entre 1 et 5) et `commentaire` (texte facultatif). Un client ne doit pouvoir noter un livre **qu'une seule fois** (clé primaire composée).
  Conservez l'`INSERT` et le `SELECT` fournis : ils testent vos contraintes (les lignes invalides doivent être ignorées).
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
  -- À compléter : NOT NULL, clés étrangères, CHECK, colonne commentaire et clé primaire composée
  CREATE TABLE avis (
    client_id INTEGER,
    livre_id  INTEGER,
    note      INTEGER
  );

  INSERT OR IGNORE INTO avis (client_id, livre_id, note)
  VALUES (1, 1, 5), (1, 1, 4), (2, 1, 9), (2, 3, NULL), (3, 3, 3);

  SELECT client_id, livre_id, note FROM avis ORDER BY client_id, livre_id;
solution: |-
  CREATE TABLE avis (
    client_id   INTEGER NOT NULL REFERENCES clients(id),
    livre_id    INTEGER NOT NULL REFERENCES livres(id),
    note        INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
    commentaire TEXT,
    PRIMARY KEY (client_id, livre_id)
  );

  INSERT OR IGNORE INTO avis (client_id, livre_id, note)
  VALUES (1, 1, 5), (1, 1, 4), (2, 1, 9), (2, 3, NULL), (3, 3, 3);

  SELECT client_id, livre_id, note FROM avis ORDER BY client_id, livre_id;
tests: |-
  CREATE TABLE avis (client_id INTEGER NOT NULL REFERENCES clients(id), livre_id INTEGER NOT NULL REFERENCES livres(id), note INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5), commentaire TEXT, PRIMARY KEY (client_id, livre_id));
  INSERT OR IGNORE INTO avis (client_id, livre_id, note) VALUES (1, 1, 5), (1, 1, 4), (2, 1, 9), (2, 3, NULL), (3, 3, 3);
  SELECT client_id, livre_id, note FROM avis ORDER BY client_id, livre_id;
hints:
  - "Quatre colonnes : `client_id`, `livre_id`, `note` et `commentaire`."
  - "`note INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5)`"
  - "Terminez par `PRIMARY KEY (client_id, livre_id)`."
```

```exercise
title: Des favoris qui disparaissent avec le client
language: sql
instructions: |-
  Complétez la table `favoris` pour que la suppression d'un client **supprime automatiquement ses favoris** (`ON DELETE CASCADE`), puis constatez le résultat. Conservez les instructions suivantes.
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
  PRAGMA foreign_keys = ON;

  CREATE TABLE favoris (
    client_id INTEGER NOT NULL REFERENCES clients(id),
    livre_id  INTEGER NOT NULL REFERENCES livres(id),
    PRIMARY KEY (client_id, livre_id)
  );
  INSERT INTO favoris VALUES (7, 1), (7, 3), (8, 9);

  DELETE FROM clients WHERE id = 7;

  SELECT client_id, livre_id FROM favoris ORDER BY client_id, livre_id;
solution: |-
  PRAGMA foreign_keys = ON;

  CREATE TABLE favoris (
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    livre_id  INTEGER NOT NULL REFERENCES livres(id),
    PRIMARY KEY (client_id, livre_id)
  );
  INSERT INTO favoris VALUES (7, 1), (7, 3), (8, 9);

  DELETE FROM clients WHERE id = 7;

  SELECT client_id, livre_id FROM favoris ORDER BY client_id, livre_id;
tests: |-
  PRAGMA foreign_keys = ON;
  CREATE TABLE favoris (client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE, livre_id INTEGER NOT NULL REFERENCES livres(id), PRIMARY KEY (client_id, livre_id));
  INSERT INTO favoris VALUES (7, 1), (7, 3), (8, 9);
  DELETE FROM clients WHERE id = 7;
  SELECT client_id, livre_id FROM favoris ORDER BY client_id, livre_id;
hints:
  - "Sans règle, la suppression du client 7 est refusée : une erreur apparaît."
  - "Ajoutez `ON DELETE CASCADE` à la fin de la clé étrangère `client_id`."
```

```quiz
title: Quiz — CREATE TABLE et contraintes
questions:
  - type: single
    prompt: Quelle contrainte garantit qu'une note est comprise entre 1 et 5 ?
    choices:
      - text: "`UNIQUE (note)`"
      - text: "`CHECK (note BETWEEN 1 AND 5)`"
        correct: true
      - text: "`NOT NULL`"
      - text: "`FOREIGN KEY (note)`"
    explanation: "`CHECK` exprime une condition arbitraire sur la ligne. `NOT NULL` interdit seulement l'absence de valeur ; `UNIQUE` interdirait que deux avis aient la même note."
    difficulty: facile
  - type: single
    prompt: Dans `PRIMARY KEY (client_id, livre_id)`, qu'est-ce qui est interdit ?
    choices:
      - text: Qu'un client note plusieurs livres
      - text: Que le même couple (client, livre) apparaisse deux fois
        correct: true
      - text: Qu'un livre soit noté par plusieurs clients
    explanation: "C'est le **couple** qui est unique : un client peut noter plusieurs livres, et un livre peut être noté par plusieurs clients. Seul le doublon exact du couple est refusé."
    difficulty: moyen
  - type: single
    prompt: "Un client est supprimé alors que la clé étrangère de `commandes` est déclarée sans règle `ON DELETE`. Que se passe-t-il (clés étrangères activées) ?"
    choices:
      - text: Ses commandes sont supprimées en cascade
      - text: Sa suppression est refusée s'il a des commandes
        correct: true
      - text: "`commandes.client_id` est mis à `NULL`"
    explanation: "Le comportement par défaut est de refuser (`NO ACTION` / `RESTRICT`). `CASCADE` et `SET NULL` doivent être demandés explicitement, et `SET NULL` ne marcherait pas ici car `client_id` est `NOT NULL`."
    difficulty: moyen
  - type: truefalse
    prompt: "`DROP TABLE avis` supprime la structure **et** les données de la table."
    answer: true
    explanation: "Contrairement à `DELETE FROM avis` qui ne vide que les lignes, `DROP TABLE` supprime tout. L'opération est irréversible."
    difficulty: facile
  - type: short
    prompt: Quelle clause donne la valeur `0` à `stock` quand il est omis à l'insertion ? Écrivez le mot-clé.
    answers:
      - DEFAULT
    placeholder: Un mot-clé
    explanation: "`stock INTEGER NOT NULL DEFAULT 0` : la valeur par défaut est utilisée si la colonne n'est pas fournie."
    difficulty: facile
```

:::remember À retenir
- `CREATE TABLE` déclare colonnes, types et **contraintes** : la base refuse les données incohérentes, quel que soit le programme qui écrit.
- `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `DEFAULT`, `CHECK` et `FOREIGN KEY` couvrent la plupart des règles.
- `ON DELETE` choisit le sort des lignes qui référencent : refuser (défaut), `CASCADE` ou `SET NULL`.
- Dans SQLite, activez `PRAGMA foreign_keys = ON` à chaque connexion.

Mais comment décider quelles tables créer, et avec quelles colonnes ? C'est l'objet de la modélisation, dans la leçon suivante.
:::
