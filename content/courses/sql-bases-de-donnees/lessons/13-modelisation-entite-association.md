---
title: Modélisation entité-association
summary: Passer d'un besoin à un schéma de tables, avec le modèle entité-association puis les règles de traduction.
duration: 35
kind: lesson
---

La librairie organise des rencontres : des auteurs viennent présenter leurs livres, et les clients s'inscrivent aux événements. Avant d'écrire la moindre ligne de `CREATE TABLE`, une question : **quelles tables, avec quelles colonnes, et reliées comment ?** Une mauvaise réponse se paie pendant des années. La modélisation est l'étape qui permet d'y répondre sur le papier.

Dans cette leçon, vous saurez :

- identifier **entités**, **attributs** et **associations** dans un énoncé ;
- lire et écrire des **cardinalités** ;
- traduire un modèle entité-association en tables, avec leurs clés.

## Du besoin au modèle conceptuel

Un énoncé de besoin décrit le monde ; on y cherche :

- les **entités** : les « choses » qu'on veut mémoriser (un auteur, un client, un événement) ;
- leurs **attributs** : leurs propriétés (le titre, la date, la capacité) ;
- les **associations** : les liens entre entités (un client *s'inscrit à* un événement) ;
- pour chaque entité, un **identifiant** : un attribut (ou un groupe d'attributs) qui la distingue de toutes les autres.

:::definition Modèle entité-association (MCD)
Un schéma qui décrit les entités, leurs attributs et leurs associations **indépendamment de toute technologie** : il parle du métier, pas des tables. On le traduit ensuite en schéma relationnel. En France, on le connaît aussi sous le nom de MCD (modèle conceptuel de données, méthode Merise).
:::

Énoncé : « Chaque **événement** a un titre, une date, un lieu et une capacité maximale. Un événement accueille un ou plusieurs **auteurs**. Un **client** peut s'inscrire à plusieurs événements, et on conserve la date de son inscription. »

```mermaid
%% caption: Modèle entité-association des rencontres en librairie
erDiagram
  AUTEUR }o--o{ EVENEMENT : "participe à"
  CLIENT }o--o{ EVENEMENT : "s'inscrit à"
  AUTEUR {
    int id PK
    string nom
  }
  CLIENT {
    int id PK
    string nom
    string email
  }
  EVENEMENT {
    int id PK
    string titre
    date date_evenement
    string lieu
    int capacite
  }
```

## Les cardinalités : combien ?

Les symboles aux extrémités de chaque lien indiquent, pour chaque côté, **le minimum et le maximum** de participations :

| Symbole à gauche du lien | Symbole à droite du lien | Lecture |
| --- | --- | --- |
| `\|\|` | `\|\|` | exactement un |
| `\|o` | `o\|` | zéro ou un |
| `}o` | `o{` | zéro ou plusieurs |
| `}\|` | `\|{` | un ou plusieurs |

Le symbole est le même, retourné comme dans un miroir selon le côté où il se trouve : le trait vertical signifie « un », le petit cercle « zéro », et le pied de corbeau (`}` ou `{`) « plusieurs ».

Ainsi `AUTEUR }o--o{ EVENEMENT` se lit : « un auteur participe à zéro, un ou plusieurs événements ; un événement accueille zéro, un ou plusieurs auteurs ». Les cardinalités sont décisives, parce que **le type d'association détermine la traduction** :

- **un à plusieurs** (1-N) : un auteur écrit plusieurs livres, un livre a un seul auteur ;
- **plusieurs à plusieurs** (N-N) : un client s'inscrit à plusieurs événements, un événement a plusieurs inscrits ;
- **un à un** (1-1) : plus rare ; un client a au plus un profil de fidélité.

## Traduire en tables : les règles

Trois règles suffisent pour passer au **modèle relationnel** (le futur `CREATE TABLE`).

1. **Chaque entité devient une table**, son identifiant devient la clé primaire, ses attributs deviennent des colonnes.
2. **Association 1-N** : on place une **clé étrangère du côté « N »**, vers la clé primaire du côté « 1 ». (Exemple : `livres.auteur_id`.)
3. **Association N-N** : on crée une **table d'association** dont la clé primaire est le **couple des deux clés étrangères**. Les attributs portés par l'association (la date d'inscription) deviennent des colonnes de cette table.

Les associations 1-1 se traduisent par une clé étrangère `UNIQUE`, ou en fusionnant les tables.

```mermaid
%% caption: Après traduction, chaque association N-N devient une table de liaison
erDiagram
  AUTEUR ||--o{ PARTICIPATION : "figure dans"
  EVENEMENT ||--o{ PARTICIPATION : "compte"
  CLIENT ||--o{ INSCRIPTION : "fait"
  EVENEMENT ||--o{ INSCRIPTION : "reçoit"
  PARTICIPATION {
    int evenement_id PK
    int auteur_id PK
  }
  INSCRIPTION {
    int evenement_id PK
    int client_id PK
    date date_inscription
  }
```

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
  CREATE TABLE evenements (
    id             INTEGER PRIMARY KEY,
    titre          TEXT NOT NULL,
    date_evenement TEXT NOT NULL,
    lieu           TEXT NOT NULL,
    capacite       INTEGER NOT NULL CHECK (capacite > 0)
  );

  CREATE TABLE participations (
    evenement_id INTEGER NOT NULL REFERENCES evenements(id),
    auteur_id    INTEGER NOT NULL REFERENCES auteurs(id),
    PRIMARY KEY (evenement_id, auteur_id)
  );

  CREATE TABLE inscriptions (
    evenement_id     INTEGER NOT NULL REFERENCES evenements(id),
    client_id        INTEGER NOT NULL REFERENCES clients(id),
    date_inscription TEXT NOT NULL,
    PRIMARY KEY (evenement_id, client_id)
  );

  INSERT INTO evenements VALUES
    (1, 'Rencontre autour de la science-fiction', '2024-09-14', 'Lyon', 40),
    (2, 'Lecture publique', '2024-10-05', 'Paris', 25);
  INSERT INTO participations VALUES (1, 6), (1, 8), (2, 5);
  INSERT INTO inscriptions VALUES (1, 1, '2024-08-01'), (1, 5, '2024-08-03'), (2, 1, '2024-08-10');

  SELECT e.titre, a.nom AS auteur
  FROM evenements AS e
  JOIN participations AS p ON p.evenement_id = e.id
  JOIN auteurs AS a ON a.id = p.auteur_id
  ORDER BY e.id, a.nom;
```

:::tip Un test simple pour reconnaître le N-N
Posez deux questions : « un A peut-il avoir plusieurs B ? » et « un B peut-il avoir plusieurs A ? ». Si les deux réponses sont oui, il faut une table d'association. Si une seule est oui, une clé étrangère du côté « plusieurs » suffit.
:::

:::warning Ne stockez pas une liste dans une colonne
Il est tentant d'écrire `auteurs = 'Camus, Duras'` dans la table `evenements`. C'est une erreur : impossible de joindre, de contrôler l'intégrité ou de compter proprement. Une association N-N se traduit toujours par une table de liaison.
:::

## Bien choisir ses clés et ses attributs

- **Un identifiant artificiel** (`id` entier) est stable et compact. Un identifiant « naturel » (e-mail, numéro de sécurité sociale) peut changer ou être erroné : on l'ajoute plutôt comme colonne `UNIQUE`.
- **Un attribut calculable ne se stocke pas** : le nombre d'inscrits d'un événement se calcule avec `COUNT(*)`, il ne doit pas devenir une colonne qu'il faudrait maintenir à jour.
- **Une propriété de l'association** appartient à la table d'association : la date d'inscription n'est ni dans `clients` ni dans `evenements`.

```match
title: Association et traduction
instructions: Associez chaque cas à sa traduction en tables.
pairs:
  - ["Un auteur écrit plusieurs livres ; un livre a un seul auteur", "Clé étrangère auteur_id dans livres"]
  - ["Un client s'inscrit à plusieurs événements ; un événement a plusieurs inscrits", "Table d'association inscriptions"]
  - ["La date d'inscription d'un client à un événement", "Colonne de la table d'association"]
  - ["Le nombre d'inscrits d'un événement", "Se calcule, ne se stocke pas"]
```

```parsons
title: Créer la table d'association des inscriptions
language: sql
instructions: Remettez les lignes dans l'ordre pour obtenir une table d'association valide.
lines:
  - "CREATE TABLE inscriptions ("
  - "  evenement_id INTEGER NOT NULL REFERENCES evenements(id),"
  - "  client_id INTEGER NOT NULL REFERENCES clients(id),"
  - "  date_inscription TEXT NOT NULL,"
  - "  PRIMARY KEY (evenement_id, client_id)"
  - ");"
```

## Exercices

```exercise
title: Table d'association pour les inscriptions
language: sql
instructions: |-
  La table `evenements` existe déjà. Créez la table d'association `inscriptions` : `evenement_id` et `client_id` (obligatoires, clés étrangères), `date_inscription` (texte obligatoire), avec la clé primaire composée `(evenement_id, client_id)`.
  Conservez les instructions suivantes, qui testent vos contraintes (les doublons seront ignorés).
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
  CREATE TABLE evenements (id INTEGER PRIMARY KEY, titre TEXT NOT NULL, date_evenement TEXT NOT NULL, lieu TEXT NOT NULL, capacite INTEGER NOT NULL CHECK (capacite > 0));
  INSERT INTO evenements VALUES (1, 'Rencontre autour de la science-fiction', '2024-09-14', 'Lyon', 40), (2, 'Lecture publique', '2024-10-05', 'Paris', 25);
starter: |-
  -- À compléter : NOT NULL, clés étrangères et clé primaire composée
  CREATE TABLE inscriptions (
    evenement_id     INTEGER,
    client_id        INTEGER,
    date_inscription TEXT
  );

  INSERT OR IGNORE INTO inscriptions VALUES (1, 1, '2024-08-01'), (1, 1, '2024-08-02'), (1, 5, '2024-08-03'), (2, 1, '2024-08-10');

  SELECT evenement_id, client_id, date_inscription FROM inscriptions ORDER BY 1, 2;
solution: |-
  CREATE TABLE inscriptions (
    evenement_id     INTEGER NOT NULL REFERENCES evenements(id),
    client_id        INTEGER NOT NULL REFERENCES clients(id),
    date_inscription TEXT NOT NULL,
    PRIMARY KEY (evenement_id, client_id)
  );

  INSERT OR IGNORE INTO inscriptions VALUES (1, 1, '2024-08-01'), (1, 1, '2024-08-02'), (1, 5, '2024-08-03'), (2, 1, '2024-08-10');

  SELECT evenement_id, client_id, date_inscription FROM inscriptions ORDER BY 1, 2;
tests: |-
  CREATE TABLE inscriptions (evenement_id INTEGER NOT NULL REFERENCES evenements(id), client_id INTEGER NOT NULL REFERENCES clients(id), date_inscription TEXT NOT NULL, PRIMARY KEY (evenement_id, client_id));
  INSERT OR IGNORE INTO inscriptions VALUES (1, 1, '2024-08-01'), (1, 1, '2024-08-02'), (1, 5, '2024-08-03'), (2, 1, '2024-08-10');
  SELECT evenement_id, client_id, date_inscription FROM inscriptions ORDER BY 1, 2;
hints:
  - "Trois colonnes : `evenement_id`, `client_id`, `date_inscription`."
  - "Le doublon `(1, 1)` est refusé grâce à la clé primaire composée."
```

```exercise
title: Remplissage des événements
language: sql
instructions: |-
  Affichez chaque événement (`titre`) avec son nombre d'inscrits (`nb_inscrits`), **y compris les événements sans inscrit** (0). Triez par `titre`.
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
  CREATE TABLE evenements (id INTEGER PRIMARY KEY, titre TEXT NOT NULL, date_evenement TEXT NOT NULL, lieu TEXT NOT NULL, capacite INTEGER NOT NULL CHECK (capacite > 0));
  CREATE TABLE inscriptions (evenement_id INTEGER NOT NULL REFERENCES evenements(id), client_id INTEGER NOT NULL REFERENCES clients(id), date_inscription TEXT NOT NULL, PRIMARY KEY (evenement_id, client_id));
  INSERT INTO evenements VALUES (1, 'Rencontre autour de la science-fiction', '2024-09-14', 'Lyon', 40), (2, 'Lecture publique', '2024-10-05', 'Paris', 25), (3, 'Atelier de reliure', '2024-11-09', 'Lille', 12);
  INSERT INTO inscriptions VALUES (1, 1, '2024-08-01'), (1, 5, '2024-08-03'), (2, 1, '2024-08-10');
starter: |-
  SELECT e.titre, COUNT(*) AS nb_inscrits
  FROM evenements AS e
  JOIN inscriptions AS i ON i.evenement_id = e.id
  GROUP BY e.id, e.titre
  ORDER BY e.titre;
solution: |-
  SELECT e.titre, COUNT(i.client_id) AS nb_inscrits
  FROM evenements AS e
  LEFT JOIN inscriptions AS i ON i.evenement_id = e.id
  GROUP BY e.id, e.titre
  ORDER BY e.titre;
tests: |-
  SELECT e.titre, COUNT(i.client_id) FROM evenements e LEFT JOIN inscriptions i ON i.evenement_id = e.id GROUP BY e.id, e.titre ORDER BY e.titre;
hints:
  - "L'atelier de reliure n'a aucun inscrit : il faut une jointure externe."
  - "Comptez `i.client_id`, pas `*`."
```

```quiz
title: Quiz — Modélisation
questions:
  - type: single
    prompt: "Un livre appartient à un seul genre, un genre contient plusieurs livres. Comment le traduire ?"
    choices:
      - text: "Une colonne `livres` (liste de titres) dans la table `genres`"
      - text: "Une clé étrangère `genre_id` dans la table `livres`"
        correct: true
      - text: "Une table d'association `livres_genres`"
    explanation: "C'est une association 1-N : la clé étrangère se place du côté « N », ici `livres`. Une table d'association ne serait nécessaire que si un livre pouvait avoir plusieurs genres."
    difficulty: facile
  - type: single
    prompt: "Un client peut commander plusieurs livres, et un livre peut être commandé par plusieurs clients. Que faut-il ?"
    choices:
      - text: Une clé étrangère `livre_id` dans `clients`
      - text: Une clé étrangère `client_id` dans `livres`
      - text: Une table d'association entre les deux (via les commandes)
        correct: true
    explanation: "Les deux côtés sont « plusieurs » : association N-N, donc une table dédiée dont la clé est le couple de clés étrangères (ici `commandes` puis `lignes_commande`)."
    difficulty: moyen
  - type: truefalse
    prompt: "La date d'inscription d'un client à un événement doit être stockée dans la table `clients`."
    answer: false
    explanation: "Cette date dépend du **couple** (client, événement) : un client peut s'inscrire à plusieurs événements à des dates différentes. Elle va dans la table d'association."
    difficulty: moyen
  - type: matching
    prompt: Associez chaque notation de cardinalité à sa signification.
    pairs:
      - left: "`||`"
        right: Exactement un
      - left: "`o{`"
        right: Zéro ou plusieurs
      - left: "`|{`"
        right: Un ou plusieurs
      - left: "`|o`"
        right: Zéro ou un
    explanation: Le trait vertical signifie « un », le petit cercle « zéro », le pied de corbeau « plusieurs ».
    difficulty: moyen
  - type: single
    prompt: Faut-il ajouter une colonne `nb_inscrits` à la table `evenements` ?
    choices:
      - text: Oui, pour accélérer les lectures, et c'est sans risque
      - text: Non, c'est une donnée calculable avec `COUNT(*)` qui risque de devenir incohérente
        correct: true
    explanation: "Une donnée dérivée stockée doit être maintenue à chaque inscription ou annulation ; au moindre oubli, elle contredit la table `inscriptions`. On la calcule à la demande (ou on la met en cache de façon contrôlée en cas de besoin de performance)."
    difficulty: difficile
```

:::remember À retenir
- On modélise d'abord le métier : **entités**, **attributs**, **associations** et **cardinalités**.
- Entité → table ; association 1-N → clé étrangère côté N ; association N-N → table d'association à clé composée (qui porte aussi les attributs de l'association).
- Ne stockez jamais une liste dans une colonne, ni une valeur calculable.
- Un identifiant artificiel (`id`) est plus stable qu'un identifiant naturel.

Reste à vérifier qu'un schéma est « bien construit », à l'aide des formes normales, dans la leçon suivante.
:::
