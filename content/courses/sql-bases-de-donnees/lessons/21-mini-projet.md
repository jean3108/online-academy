---
title: "Mini-projet : la base d'une médiathèque de quartier"
summary: Concevoir, créer, remplir, interroger et sécuriser la base d'une médiathèque associative, étape par étape.
duration: 90
kind: project
---

Une médiathèque associative de quartier gère ses prêts sur un cahier. Elle vous demande de remplacer le cahier par une vraie base de données : savoir qui a emprunté quoi, qui est en retard, quels documents sont les plus demandés, et quels livres personne n'a jamais sortis. Ce projet reprend, dans l'ordre, tout ce que vous avez appris : modélisation, création du schéma, écriture dans une transaction, requêtes, vue, index et sécurité.

## Cahier des charges

- Les **adhérents** ont un nom, un e-mail unique et une date d'inscription.
- Les **documents** (livres, bandes dessinées…) ont un titre, un auteur, une année et appartiennent à **une catégorie**.
- Un adhérent peut **emprunter** plusieurs documents, un même document est emprunté à de nombreuses reprises (une fois à la fois). Pour chaque emprunt, on enregistre la date d'emprunt, la date de retour **prévue** et la date de retour **réelle** (vide tant que le document n'est pas rendu).

Dates au format texte `AAAA-MM-JJ`. Pour les calculs de retard, on prend pour « aujourd'hui » la date fixe **`2024-07-05`**.

**Livrables.** À la fin, vous aurez un script SQL complet (schéma + requêtes + vue + index) et une fonction d'accès aux données sécurisée. Chaque étape ci-dessous comporte un exercice corrigé automatiquement.

## Étape 1 : modéliser

Avant d'écrire une ligne de SQL, identifiez les entités et les associations. Voici le modèle conceptuel à analyser.

```mermaid
%% caption: Modèle conceptuel de la médiathèque
erDiagram
  CATEGORIE ||--o{ DOCUMENT : "classe"
  ADHERENT }o--o{ DOCUMENT : "emprunte"
  CATEGORIE {
    int id PK
    string libelle
  }
  DOCUMENT {
    int id PK
    string titre
    string auteur
    int annee
  }
  ADHERENT {
    int id PK
    string nom
    string email
    date inscrit_le
  }
```

L'association « emprunte » est de type plusieurs à plusieurs **et porte des attributs** (les trois dates) : selon les règles de traduction, elle devient une table à part, `emprunts`, qui a sa propre clé primaire `id`, car un même adhérent peut emprunter plusieurs fois le même document à des dates différentes.

```fill
title: Traduction du modèle
instructions: Complétez la traduction en tables.
text: |-
  Chaque entité devient une {{table}}.
  La catégorie d'un document est une {{clé étrangère}} placée dans la table {{documents}}.
  L'association « emprunte » est de type N-N : elle devient la table {{emprunts}}, qui contient deux clés étrangères et les dates.
```

```accordion
items:
  - title: Pourquoi emprunts n'a-t-elle pas une clé composée (adherent_id, document_id) ?
    md: |-
      Parce qu'un adhérent peut emprunter plusieurs fois le **même** document à des dates différentes. Le couple (adhérent, document) ne serait alors pas unique. On choisit donc une clé artificielle `id`, et on garde `adherent_id` et `document_id` comme clés étrangères.
  - title: Le nom de l'auteur est-il dans une table à part ?
    md: |-
      Ici, `auteur` reste une simple colonne texte de `documents` : l'énoncé ne demande aucune information sur l'auteur. Dans un projet plus ambitieux, on ajouterait une table `auteurs`, comme dans la librairie.
```

## Étape 2 : créer le schéma

```exercise
title: Créer les quatre tables
language: sql
instructions: |-
  Créez les tables `categories`, `adherents`, `documents` et `emprunts`, avec leurs clés primaires, clés étrangères et contraintes :

  - `categories(id, libelle)` : `libelle` obligatoire ;
  - `adherents(id, nom, email, inscrit_le)` : tout obligatoire, `email` **unique** ;
  - `documents(id, titre, auteur, annee, categorie_id)` : `titre` et `categorie_id` obligatoires ;
  - `emprunts(id, adherent_id, document_id, date_emprunt, date_retour_prevue, date_retour)` : tout obligatoire sauf `date_retour`.

  Conservez les dernières instructions : elles testent vos contraintes.
setup: |-
  SELECT 1;
starter: |-
  -- Version minimale à renforcer : ajoutez clés étrangères, NOT NULL et UNIQUE
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT);
  CREATE TABLE adherents (id INTEGER PRIMARY KEY, nom TEXT, email TEXT, inscrit_le TEXT);
  CREATE TABLE documents (id INTEGER PRIMARY KEY, titre TEXT, auteur TEXT, annee INTEGER, categorie_id INTEGER);
  CREATE TABLE emprunts (id INTEGER PRIMARY KEY, adherent_id INTEGER, document_id INTEGER, date_emprunt TEXT, date_retour_prevue TEXT, date_retour TEXT);

  INSERT OR IGNORE INTO categories VALUES (1, 'Roman');
  INSERT OR IGNORE INTO adherents VALUES (1, 'A', 'a@example.com', '2024-01-01'), (2, 'B', 'a@example.com', '2024-01-02');
  INSERT OR IGNORE INTO documents VALUES (1, 'Titre', 'Auteur', 2000, 1), (2, NULL, 'Auteur', 2000, 1);
  INSERT OR IGNORE INTO emprunts VALUES (1, 1, 1, '2024-06-01', '2024-06-29', NULL);

  SELECT (SELECT COUNT(*) FROM adherents) AS nb_adherents,
         (SELECT COUNT(*) FROM documents) AS nb_documents,
         (SELECT COUNT(*) FROM emprunts) AS nb_emprunts,
         (SELECT group_concat(name, ',') FROM pragma_table_info('emprunts')) AS colonnes_emprunts;
solution: |-
  CREATE TABLE categories (
    id INTEGER PRIMARY KEY,
    libelle TEXT NOT NULL
  );
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );

  INSERT OR IGNORE INTO categories VALUES (1, 'Roman');
  INSERT OR IGNORE INTO adherents VALUES (1, 'A', 'a@example.com', '2024-01-01'), (2, 'B', 'a@example.com', '2024-01-02');
  INSERT OR IGNORE INTO documents VALUES (1, 'Titre', 'Auteur', 2000, 1), (2, NULL, 'Auteur', 2000, 1);
  INSERT OR IGNORE INTO emprunts VALUES (1, 1, 1, '2024-06-01', '2024-06-29', NULL);

  SELECT (SELECT COUNT(*) FROM adherents) AS nb_adherents,
         (SELECT COUNT(*) FROM documents) AS nb_documents,
         (SELECT COUNT(*) FROM emprunts) AS nb_emprunts,
         (SELECT group_concat(name, ',') FROM pragma_table_info('emprunts')) AS colonnes_emprunts;
tests: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL);
  CREATE TABLE adherents (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, email TEXT NOT NULL UNIQUE, inscrit_le TEXT NOT NULL);
  CREATE TABLE documents (id INTEGER PRIMARY KEY, titre TEXT NOT NULL, auteur TEXT, annee INTEGER, categorie_id INTEGER NOT NULL REFERENCES categories(id));
  CREATE TABLE emprunts (id INTEGER PRIMARY KEY, adherent_id INTEGER NOT NULL REFERENCES adherents(id), document_id INTEGER NOT NULL REFERENCES documents(id), date_emprunt TEXT NOT NULL, date_retour_prevue TEXT NOT NULL, date_retour TEXT);
  INSERT OR IGNORE INTO categories VALUES (1, 'Roman');
  INSERT OR IGNORE INTO adherents VALUES (1, 'A', 'a@example.com', '2024-01-01'), (2, 'B', 'a@example.com', '2024-01-02');
  INSERT OR IGNORE INTO documents VALUES (1, 'Titre', 'Auteur', 2000, 1), (2, NULL, 'Auteur', 2000, 1);
  INSERT OR IGNORE INTO emprunts VALUES (1, 1, 1, '2024-06-01', '2024-06-29', NULL);
  SELECT (SELECT COUNT(*) FROM adherents), (SELECT COUNT(*) FROM documents), (SELECT COUNT(*) FROM emprunts), (SELECT group_concat(name, ',') FROM pragma_table_info('emprunts'));
hints:
  - "Les clés étrangères s'écrivent `REFERENCES table(id)`."
  - "L'unicité de l'e-mail : `email TEXT NOT NULL UNIQUE`."
  - "`date_retour` est la seule colonne sans `NOT NULL`."
```

Dans la suite du projet, la base est fournie avec ce schéma et des données de test : 6 adhérents, 10 documents, 12 emprunts. Explorez-la d'abord.

```playground
language: sql
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
code: |-
  SELECT a.nom, d.titre, e.date_emprunt, e.date_retour_prevue, e.date_retour
  FROM emprunts AS e
  JOIN adherents AS a ON a.id = e.adherent_id
  JOIN documents AS d ON d.id = e.document_id
  ORDER BY e.date_emprunt, e.id;
```

## Étape 3 : les emprunts en retard

Un emprunt est **en retard** s'il n'est pas rendu (`date_retour` vide) et si la date de retour prévue est **antérieure** au `2024-07-05`.

```exercise
title: Les retards à relancer
language: sql
instructions: |-
  Affichez le `nom` de l'adhérent, le `titre` du document et la `date_retour_prevue` des emprunts **en retard au 2024-07-05**, du plus ancien retard au plus récent (puis par nom).
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
starter: |-
  SELECT a.nom, d.titre, e.date_retour_prevue
  FROM emprunts AS e
  JOIN adherents AS a ON a.id = e.adherent_id
  JOIN documents AS d ON d.id = e.document_id
  ORDER BY e.date_retour_prevue, a.nom;
solution: |-
  SELECT a.nom, d.titre, e.date_retour_prevue
  FROM emprunts AS e
  JOIN adherents AS a ON a.id = e.adherent_id
  JOIN documents AS d ON d.id = e.document_id
  WHERE e.date_retour IS NULL
    AND e.date_retour_prevue < '2024-07-05'
  ORDER BY e.date_retour_prevue, a.nom;
tests: |-
  SELECT a.nom, d.titre, e.date_retour_prevue FROM emprunts e JOIN adherents a ON a.id = e.adherent_id JOIN documents d ON d.id = e.document_id WHERE e.date_retour IS NULL AND e.date_retour_prevue < '2024-07-05' ORDER BY e.date_retour_prevue, a.nom;
hints:
  - "« Pas rendu » s'écrit `date_retour IS NULL`, jamais `= NULL`."
  - "Les dates en `AAAA-MM-JJ` se comparent comme du texte."
```

## Étape 4 : enregistrer un retour et un nouveau prêt

Mehdi Cohen (adhérent n°2) rapporte *Tintin au Tibet* (emprunt n°4) le `2024-07-05` et repart aussitôt avec *Sapiens* (document n°6), à rendre le `2024-08-02`. Les deux écritures vont ensemble : si l'une échoue, l'autre ne doit pas rester.

```exercise
title: Un retour et un prêt dans une transaction
language: sql
instructions: |-
  Dans **une transaction**, enregistrez la date de retour `2024-07-05` de l'emprunt n°4, puis créez l'emprunt de *Sapiens* (document 6) pour l'adhérent 2, emprunté le `2024-07-05` et à rendre le `2024-08-02` (laissez l'`id` se générer et `date_retour` vide). Validez, puis conservez la requête finale, qui liste les emprunts en cours de Mehdi.
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
starter: |-
  BEGIN;
  -- À compléter : UPDATE du retour, INSERT du nouvel emprunt
  COMMIT;

  SELECT d.titre, e.date_retour_prevue
  FROM emprunts AS e
  JOIN documents AS d ON d.id = e.document_id
  WHERE e.adherent_id = 2 AND e.date_retour IS NULL
  ORDER BY e.id;
solution: |-
  BEGIN;
  UPDATE emprunts SET date_retour = '2024-07-05' WHERE id = 4;
  INSERT INTO emprunts (adherent_id, document_id, date_emprunt, date_retour_prevue)
  VALUES (2, 6, '2024-07-05', '2024-08-02');
  COMMIT;

  SELECT d.titre, e.date_retour_prevue
  FROM emprunts AS e
  JOIN documents AS d ON d.id = e.document_id
  WHERE e.adherent_id = 2 AND e.date_retour IS NULL
  ORDER BY e.id;
tests: |-
  BEGIN;
  UPDATE emprunts SET date_retour = '2024-07-05' WHERE id = 4;
  INSERT INTO emprunts (adherent_id, document_id, date_emprunt, date_retour_prevue) VALUES (2, 6, '2024-07-05', '2024-08-02');
  COMMIT;
  SELECT d.titre, e.date_retour_prevue FROM emprunts e JOIN documents d ON d.id = e.document_id WHERE e.adherent_id = 2 AND e.date_retour IS NULL ORDER BY e.id;
hints:
  - "Le retour est un `UPDATE emprunts SET date_retour = ... WHERE id = 4` : n'oubliez pas le `WHERE`."
  - "Le nouvel emprunt est un `INSERT INTO emprunts (adherent_id, document_id, date_emprunt, date_retour_prevue) VALUES (...)`."
```

## Étape 5 : les documents les plus empruntés

```exercise
title: Le podium des documents
language: sql
instructions: |-
  Affichez le `titre` et le nombre d'emprunts (`nb_emprunts`) des **3 documents les plus empruntés**. En cas d'égalité, départagez par ordre alphabétique du titre.
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
starter: |-
  SELECT d.titre, COUNT(*) AS nb_emprunts
  FROM documents AS d
  JOIN emprunts AS e ON e.document_id = d.id
  GROUP BY d.id, d.titre;
solution: |-
  SELECT d.titre, COUNT(*) AS nb_emprunts
  FROM documents AS d
  JOIN emprunts AS e ON e.document_id = d.id
  GROUP BY d.id, d.titre
  ORDER BY nb_emprunts DESC, d.titre
  LIMIT 3;
tests: |-
  SELECT d.titre, COUNT(*) FROM documents d JOIN emprunts e ON e.document_id = d.id GROUP BY d.id, d.titre ORDER BY 2 DESC, d.titre LIMIT 3;
hints:
  - "Triez sur le compte, du plus grand au plus petit, puis sur le titre."
  - "Terminez par `LIMIT 3`."
```

## Étape 6 : ce que personne n'emprunte

Pour décider quoi retirer des étagères, la bibliothécaire veut la liste des documents **jamais empruntés**, avec leur catégorie.

```exercise
title: Documents jamais empruntés
language: sql
instructions: |-
  Affichez le `titre` et le `libelle` de la catégorie des documents qui n'apparaissent dans **aucun** emprunt, triés par titre.
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
starter: |-
  SELECT d.titre, c.libelle
  FROM documents AS d
  JOIN categories AS c ON c.id = d.categorie_id
  ORDER BY d.titre;
solution: |-
  SELECT d.titre, c.libelle
  FROM documents AS d
  JOIN categories AS c ON c.id = d.categorie_id
  LEFT JOIN emprunts AS e ON e.document_id = d.id
  WHERE e.id IS NULL
  ORDER BY d.titre;
tests: |-
  SELECT d.titre, c.libelle FROM documents d JOIN categories c ON c.id = d.categorie_id LEFT JOIN emprunts e ON e.document_id = d.id WHERE e.id IS NULL ORDER BY d.titre;
hints:
  - "Ajoutez un `LEFT JOIN` vers `emprunts`, puis testez `e.id IS NULL`."
  - "Vous pouvez aussi utiliser `NOT EXISTS`."
```

## Étape 7 : une vue pour le comptoir

L'équipe du comptoir consulte tous les jours les emprunts en cours. Plutôt que de recopier la jointure, créez une vue.

```exercise
title: La vue des emprunts en cours
language: sql
instructions: |-
  Créez la vue `v_emprunts_en_cours` avec les colonnes `emprunt_id`, `adherent` (nom), `titre` et `date_retour_prevue`, pour les emprunts **non rendus**. Conservez la requête finale.
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
starter: |-
  -- Créez la vue ici

  SELECT emprunt_id, adherent, titre, date_retour_prevue
  FROM v_emprunts_en_cours
  ORDER BY date_retour_prevue, emprunt_id;
solution: |-
  CREATE VIEW v_emprunts_en_cours AS
  SELECT e.id AS emprunt_id,
         a.nom AS adherent,
         d.titre AS titre,
         e.date_retour_prevue AS date_retour_prevue
  FROM emprunts AS e
  JOIN adherents AS a ON a.id = e.adherent_id
  JOIN documents AS d ON d.id = e.document_id
  WHERE e.date_retour IS NULL;

  SELECT emprunt_id, adherent, titre, date_retour_prevue
  FROM v_emprunts_en_cours
  ORDER BY date_retour_prevue, emprunt_id;
tests: |-
  CREATE VIEW v_emprunts_en_cours AS SELECT e.id AS emprunt_id, a.nom AS adherent, d.titre AS titre, e.date_retour_prevue AS date_retour_prevue FROM emprunts e JOIN adherents a ON a.id = e.adherent_id JOIN documents d ON d.id = e.document_id WHERE e.date_retour IS NULL;
  SELECT emprunt_id, adherent, titre, date_retour_prevue FROM v_emprunts_en_cours ORDER BY date_retour_prevue, emprunt_id;
hints:
  - "Nommez les colonnes avec `AS` : `e.id AS emprunt_id`, `a.nom AS adherent`."
  - "Le filtre est `WHERE e.date_retour IS NULL`."
```

## Étape 8 : un index pour les consultations

La page « Mes emprunts » cherche les emprunts d'un adhérent. Avec des milliers de prêts, un index sur `emprunts(adherent_id)` s'impose, et un second sur `emprunts(document_id)` accélère les statistiques par document.

```exercise
title: Indexer les clés étrangères des emprunts
language: sql
instructions: |-
  Créez l'index `idx_emprunts_adherent` sur `emprunts(adherent_id)` et l'index `idx_emprunts_document` sur `emprunts(document_id)`. Conservez la requête finale qui liste les index créés.
setup: |-
  CREATE TABLE categories (id INTEGER PRIMARY KEY, libelle TEXT NOT NULL UNIQUE);
  CREATE TABLE adherents (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    inscrit_le TEXT NOT NULL
  );
  CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    auteur TEXT,
    annee INTEGER,
    categorie_id INTEGER NOT NULL REFERENCES categories(id)
  );
  CREATE TABLE emprunts (
    id INTEGER PRIMARY KEY,
    adherent_id INTEGER NOT NULL REFERENCES adherents(id),
    document_id INTEGER NOT NULL REFERENCES documents(id),
    date_emprunt TEXT NOT NULL,
    date_retour_prevue TEXT NOT NULL,
    date_retour TEXT
  );
  INSERT INTO categories VALUES (1, 'Roman'), (2, 'Bande dessinée'), (3, 'Documentaire'), (4, 'Jeunesse');
  INSERT INTO adherents VALUES
    (1, 'Léa Bernard', 'lea@example.com', '2024-01-05'),
    (2, 'Mehdi Cohen', 'mehdi@example.com', '2024-02-11'),
    (3, 'Sophie Lambert', 'sophie@example.com', '2024-03-02'),
    (4, 'Théo Girard', 'theo@example.com', '2024-03-19'),
    (5, 'Yasmine Haddad', 'yasmine@example.com', '2024-04-08'),
    (6, 'Zoé Fabre', 'zoe@example.com', '2024-05-21');
  INSERT INTO documents VALUES
    (1, 'Les Misérables', 'Victor Hugo', 1862, 1),
    (2, 'L''Étranger', 'Albert Camus', 1942, 1),
    (3, 'Astérix le Gaulois', 'René Goscinny', 1961, 2),
    (4, 'Tintin au Tibet', 'Hergé', 1960, 2),
    (5, 'Une brève histoire du temps', 'Stephen Hawking', 1988, 3),
    (6, 'Sapiens', 'Yuval Noah Harari', 2011, 3),
    (7, 'Le Petit Prince', 'Antoine de Saint-Exupéry', 1943, 4),
    (8, 'Matilda', 'Roald Dahl', 1988, 4),
    (9, 'La Peste', 'Albert Camus', 1947, 1),
    (10, 'Persepolis', 'Marjane Satrapi', 2000, 2);
  INSERT INTO emprunts VALUES
    (1, 1, 1, '2024-05-02', '2024-05-30', '2024-05-28'),
    (2, 1, 2, '2024-05-02', '2024-05-30', '2024-06-10'),
    (3, 2, 3, '2024-05-10', '2024-06-07', '2024-06-05'),
    (4, 2, 4, '2024-05-10', '2024-06-07', NULL),
    (5, 3, 7, '2024-05-15', '2024-06-12', '2024-06-01'),
    (6, 3, 8, '2024-05-15', '2024-06-12', '2024-06-01'),
    (7, 4, 2, '2024-05-20', '2024-06-17', '2024-06-15'),
    (8, 4, 5, '2024-06-01', '2024-06-29', NULL),
    (9, 5, 7, '2024-06-03', '2024-07-01', NULL),
    (10, 5, 2, '2024-06-10', '2024-07-08', NULL),
    (11, 1, 7, '2024-06-12', '2024-07-10', NULL),
    (12, 2, 9, '2024-06-14', '2024-07-12', NULL);
starter: |-
  -- Créez les deux index ici

  SELECT name, tbl_name FROM sqlite_master
  WHERE type = 'index' AND name LIKE 'idx_%'
  ORDER BY name;
solution: |-
  CREATE INDEX idx_emprunts_adherent ON emprunts (adherent_id);
  CREATE INDEX idx_emprunts_document ON emprunts (document_id);

  SELECT name, tbl_name FROM sqlite_master
  WHERE type = 'index' AND name LIKE 'idx_%'
  ORDER BY name;
tests: |-
  CREATE INDEX idx_emprunts_adherent ON emprunts (adherent_id);
  CREATE INDEX idx_emprunts_document ON emprunts (document_id);
  SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name LIKE 'idx_%' ORDER BY name;
hints:
  - "`CREATE INDEX nom ON table (colonne);`"
```

## Étape 9 : l'accès sécurisé depuis l'application

L'application web affiche les emprunts d'un adhérent à partir de son e-mail saisi dans un formulaire. Écrivez cette fonction **sans aucune concaténation**.

```exercise
title: Les emprunts d'un adhérent, version sécurisée
language: python
instructions: |-
  Écrivez `emprunts_de(db, email)` qui renvoie la liste des titres (triée par date d'emprunt) des documents empruntés par l'adhérent dont l'e-mail est `email`, en utilisant une **requête paramétrée**. Une saisie malveillante comme `' OR '1'='1` doit renvoyer une liste vide.
starter: |-
  def emprunts_de(db, email):
      requete = (
          "SELECT d.titre FROM emprunts e "
          "JOIN adherents a ON a.id = e.adherent_id "
          "JOIN documents d ON d.id = e.document_id "
          "WHERE a.email = '" + email + "' ORDER BY e.date_emprunt, e.id"
      )
      return [ligne[0] for ligne in db.execute(requete).fetchall()]
solution: |-
  def emprunts_de(db, email):
      requete = (
          "SELECT d.titre FROM emprunts e "
          "JOIN adherents a ON a.id = e.adherent_id "
          "JOIN documents d ON d.id = e.document_id "
          "WHERE a.email = ? ORDER BY e.date_emprunt, e.id"
      )
      return [ligne[0] for ligne in db.execute(requete, (email,)).fetchall()]
tests: |-
  import sqlite3
  db = sqlite3.connect(":memory:")
  db.executescript("""
  CREATE TABLE adherents (id INTEGER PRIMARY KEY, nom TEXT, email TEXT);
  CREATE TABLE documents (id INTEGER PRIMARY KEY, titre TEXT);
  CREATE TABLE emprunts (id INTEGER PRIMARY KEY, adherent_id INTEGER, document_id INTEGER, date_emprunt TEXT);
  INSERT INTO adherents VALUES (1, 'Léa', 'lea@example.com'), (5, 'Yasmine', 'yasmine@example.com');
  INSERT INTO documents VALUES (2, 'L''Étranger'), (7, 'Le Petit Prince'), (1, 'Les Misérables');
  INSERT INTO emprunts VALUES (1, 1, 1, '2024-05-02'), (9, 5, 7, '2024-06-03'), (10, 5, 2, '2024-06-10');
  """)
  assert emprunts_de(db, "yasmine@example.com") == ["Le Petit Prince", "L'Étranger"]
  assert emprunts_de(db, "lea@example.com") == ["Les Misérables"]
  assert emprunts_de(db, "inconnu@example.com") == []
  assert emprunts_de(db, "' OR '1'='1") == []
hints:
  - "Remplacez la valeur concaténée par un `?` dans le texte de la requête."
  - "Transmettez la valeur à `db.execute(requete, (email,))`."
```

## Auto-évaluation

Avant de considérer le projet comme terminé, vérifiez point par point :

- [ ] Chaque table a une clé primaire, et les liens entre tables sont des clés étrangères.
- [ ] Les contraintes expriment les règles du cahier des charges (`UNIQUE` sur l'e-mail, `NOT NULL`…).
- [ ] Le retour et le nouveau prêt sont enregistrés dans une même transaction.
- [ ] Les requêtes de retards, de podium et de documents jamais empruntés renvoient les bons résultats sur les données de test.
- [ ] La vue évite de recopier la jointure des emprunts en cours.
- [ ] Les clés étrangères fréquemment utilisées en filtre ou en jointure sont indexées.
- [ ] Aucune requête de l'application n'est construite par concaténation d'une saisie.

:::remember Pour aller plus loin
Quelques extensions possibles : empêcher d'emprunter plus de 5 documents à la fois (contrôle applicatif ou déclencheur), calculer le nombre de jours de retard à l'aide de `julianday`, ajouter une table `auteurs` en 3NF, ou enregistrer un emprunt dans une transaction qui vérifie d'abord que le document est disponible.

Il ne vous reste plus qu'à valider l'ensemble du cours avec le quiz final.
:::
