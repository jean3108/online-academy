---
title: Les formes normales (1NF à 3NF)
summary: Détecter les redondances d'un schéma et les éliminer en appliquant les trois premières formes normales.
duration: 35
kind: lesson
---

Un stagiaire a repris le tableur de la librairie et en a fait une table unique, `commandes_plates` : une ligne par livre commandé, avec toutes les informations du client, de la commande, du livre et de l'auteur. Ça marche... jusqu'au jour où Alice déménage de Lyon à Lille. Il faut corriger 4 lignes ; on en oublie une, et la base affirme désormais qu'Alice habite deux villes à la fois.

La **normalisation** est la méthode qui évite ces incohérences en structurant les tables de façon à ne stocker chaque fait qu'une seule fois.

Dans cette leçon, vous saurez :

- reconnaître les **anomalies** causées par la redondance ;
- expliquer la notion de **dépendance fonctionnelle** ;
- appliquer les formes normales **1NF, 2NF et 3NF** pour décomposer une table.

## La table fautive et ses anomalies

```playground
language: sql
setup: |-
  CREATE TABLE commandes_plates (
    commande_id INTEGER, date_commande TEXT,
    client_email TEXT, client_nom TEXT, client_ville TEXT,
    livre_titre TEXT, auteur_nom TEXT, pays_auteur TEXT,
    quantite INTEGER, prix_cents INTEGER,
    PRIMARY KEY (commande_id, livre_titre)
  );
  INSERT INTO commandes_plates VALUES
    (1, '2024-01-10', 'alice@example.com', 'Alice Martin', 'Lyon', 'Les Misérables', 'Victor Hugo', 'France', 1, 1250),
    (1, '2024-01-10', 'alice@example.com', 'Alice Martin', 'Lyon', 'L''Étranger', 'Albert Camus', 'France', 2, 780),
    (2, '2024-03-05', 'alice@example.com', 'Alice Martin', 'Lyon', 'Frankenstein', 'Mary Shelley', 'Royaume-Uni', 1, 750),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'Fondation', 'Isaac Asimov', 'États-Unis', 1, 990),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'La Main gauche de la nuit', 'Ursula K. Le Guin', 'États-Unis', 1, 940),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'Les Dépossédés', 'Ursula K. Le Guin', 'États-Unis', 1, 1050),
    (7, '2024-05-15', 'emma@example.com', 'Emma Moreau', 'Lyon', 'Les Misérables', 'Victor Hugo', 'France', 1, 1250),
    (10, '2024-06-25', 'alice@example.com', 'Alice Martin', 'Lyon', 'L''Étranger', 'Albert Camus', 'France', 1, 780);
code: |-
  SELECT * FROM commandes_plates ORDER BY commande_id, livre_titre;
```

Observez les répétitions : « Alice Martin / Lyon » apparaît 4 fois, « Victor Hugo / France » 2 fois, le prix des *Misérables* 2 fois. Cette redondance entraîne trois **anomalies** :

| Anomalie | Exemple dans la table |
| --- | --- |
| **de modification** | changer la ville d'Alice oblige à modifier 4 lignes ; en oublier une crée une contradiction |
| **d'insertion** | impossible d'enregistrer un nouvel auteur tant qu'aucune commande ne contient un de ses livres |
| **de suppression** | supprimer la commande n°7 (seule commande d'Emma) efface aussi toute trace d'Emma |

## Dépendance fonctionnelle : l'outil d'analyse

:::definition Dépendance fonctionnelle
On dit que `B` **dépend fonctionnellement** de `A` (notation `A → B`) si, pour une valeur de `A`, il n'y a qu'**une seule** valeur possible de `B`. Exemples : `client_email → client_ville` (un e-mail désigne un seul client, qui a une seule ville) ; `commande_id → date_commande` ; `auteur_nom → pays_auteur`.
:::

Chaque anomalie vient d'une dépendance fonctionnelle qui ne part **pas de la clé** de la table. Les formes normales fixent des règles sur ces dépendances.

## 1NF : des valeurs atomiques

Une table est en **première forme normale** si chaque cellule contient **une seule valeur** (pas de liste, pas de groupe répété) et si chaque ligne est identifiable par une clé.

Mauvais exemple, une colonne qui contient une liste :

| commande_id | livres |
| --- | --- |
| 1 | `Les Misérables, L'Étranger` |

On ne peut ni compter les livres, ni les joindre, ni les filtrer proprement. Correction : une ligne par couple (commande, livre), ce qui est justement la forme de notre table `commandes_plates` (et de `lignes_commande`). Une colonne `livre1`, `livre2`, `livre3` est tout aussi fautive (groupe répété).

## 2NF : tout dépend de toute la clé

Une table en 1NF est en **deuxième forme normale** si aucun attribut ne dépend d'une **partie seulement** de la clé primaire (ce n'est à vérifier que pour les clés composées).

Notre clé est `(commande_id, livre_titre)`. Or :

- `commande_id → date_commande, client_email, …` : dépend de la moitié de la clé ;
- `livre_titre → auteur_nom, prix_cents` : dépend de l'autre moitié.

Seule `quantite` dépend de la clé entière. On **décompose** en trois tables : `commandes`, `livres`, `lignes_commande`.

## 3NF : rien d'autre que la clé

Une table en 2NF est en **troisième forme normale** si aucun attribut non-clé ne dépend d'un autre attribut non-clé (pas de dépendance **transitive**). La formule de mémoire : « les attributs dépendent de la clé, de toute la clé, et de rien d'autre que la clé ».

Dans la table `commandes` issue de la 2NF (`commande_id, date, client_email, client_nom, client_ville`) :

- `commande_id → client_email` ;
- `client_email → client_nom, client_ville`.

Donc `client_ville` dépend de `commande_id` *par l'intermédiaire* de `client_email` : dépendance transitive. On extrait les clients dans leur propre table. De même `auteur_nom → pays_auteur` impose une table `auteurs`.

```mermaid
%% caption: De la table plate au schéma en 3NF
flowchart LR
  P["commandes_plates<br/>(tout dans une table)"] --> C["commandes<br/>id, date, client_id"]
  P --> CL["clients<br/>id, nom, email, ville"]
  P --> L["livres<br/>id, titre, prix, auteur_id"]
  P --> A["auteurs<br/>id, nom, pays"]
  P --> LC["lignes_commande<br/>commande_id, livre_id, quantite"]
```

C'est exactement le schéma que nous utilisons depuis le début du cours.

## Normaliser en pratique

On extrait une table avec `SELECT DISTINCT` : chaque entité est présente une seule fois.

```playground
language: sql
setup: |-
  CREATE TABLE commandes_plates (
    commande_id INTEGER, date_commande TEXT,
    client_email TEXT, client_nom TEXT, client_ville TEXT,
    livre_titre TEXT, auteur_nom TEXT, pays_auteur TEXT,
    quantite INTEGER, prix_cents INTEGER,
    PRIMARY KEY (commande_id, livre_titre)
  );
  INSERT INTO commandes_plates VALUES
    (1, '2024-01-10', 'alice@example.com', 'Alice Martin', 'Lyon', 'Les Misérables', 'Victor Hugo', 'France', 1, 1250),
    (1, '2024-01-10', 'alice@example.com', 'Alice Martin', 'Lyon', 'L''Étranger', 'Albert Camus', 'France', 2, 780),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'Fondation', 'Isaac Asimov', 'États-Unis', 1, 990),
    (7, '2024-05-15', 'emma@example.com', 'Emma Moreau', 'Lyon', 'Les Misérables', 'Victor Hugo', 'France', 1, 1250);
code: |-
  CREATE TABLE clients_n AS
    SELECT DISTINCT client_email AS email, client_nom AS nom, client_ville AS ville
    FROM commandes_plates;

  SELECT * FROM clients_n ORDER BY email;
```

:::info Pourquoi s'arrêter à la 3NF ?
Il existe des formes normales plus strictes (Boyce-Codd, 4NF, 5NF), mais la 3NF suffit presque toujours en pratique. Inversement, on **dénormalise** parfois volontairement (pour des rapports ou des entrepôts de données) afin d'accélérer certaines lectures : c'est un choix assumé, à faire *après* avoir normalisé, jamais par ignorance.
:::

## Exercices

```match
title: Quelle forme normale est violée ?
instructions: Associez chaque défaut à la forme normale qu'il viole.
pairs:
  - ["Une colonne contient la liste « Camus, Duras »", 1NF]
  - ["Dans une table de clé (commande_id, livre_id), la date de commande ne dépend que de commande_id", 2NF]
  - ["Dans livres, ville_auteur dépend de auteur_nom, lui-même non-clé", 3NF]
```

```exercise
title: Extraire la table des auteurs
language: sql
instructions: |-
  À partir de la table `commandes_plates`, affichez la liste **sans doublon** des auteurs avec leur pays (colonnes `auteur_nom` et `pays_auteur`), triée par nom d'auteur. C'est le contenu de la future table `auteurs`.
setup: |-
  CREATE TABLE commandes_plates (
    commande_id INTEGER, date_commande TEXT,
    client_email TEXT, client_nom TEXT, client_ville TEXT,
    livre_titre TEXT, auteur_nom TEXT, pays_auteur TEXT,
    quantite INTEGER, prix_cents INTEGER,
    PRIMARY KEY (commande_id, livre_titre)
  );
  INSERT INTO commandes_plates VALUES
    (1, '2024-01-10', 'alice@example.com', 'Alice Martin', 'Lyon', 'Les Misérables', 'Victor Hugo', 'France', 1, 1250),
    (1, '2024-01-10', 'alice@example.com', 'Alice Martin', 'Lyon', 'L''Étranger', 'Albert Camus', 'France', 2, 780),
    (2, '2024-03-05', 'alice@example.com', 'Alice Martin', 'Lyon', 'Frankenstein', 'Mary Shelley', 'Royaume-Uni', 1, 750),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'Fondation', 'Isaac Asimov', 'États-Unis', 1, 990),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'La Main gauche de la nuit', 'Ursula K. Le Guin', 'États-Unis', 1, 940),
    (3, '2024-02-18', 'bruno@example.com', 'Bruno Petit', 'Paris', 'Les Dépossédés', 'Ursula K. Le Guin', 'États-Unis', 1, 1050),
    (7, '2024-05-15', 'emma@example.com', 'Emma Moreau', 'Lyon', 'Les Misérables', 'Victor Hugo', 'France', 1, 1250),
    (10, '2024-06-25', 'alice@example.com', 'Alice Martin', 'Lyon', 'L''Étranger', 'Albert Camus', 'France', 1, 780);
starter: |-
  SELECT auteur_nom, pays_auteur
  FROM commandes_plates
  ORDER BY auteur_nom;
solution: |-
  SELECT DISTINCT auteur_nom, pays_auteur
  FROM commandes_plates
  ORDER BY auteur_nom;
tests: |-
  SELECT DISTINCT auteur_nom, pays_auteur FROM commandes_plates ORDER BY auteur_nom;
hints:
  - "Le starter renvoie 8 lignes : un auteur apparaît autant de fois qu'il a de livres commandés."
  - "Ajoutez `DISTINCT` après `SELECT`."
```

```exercise
title: Traquer les contradictions
language: sql
instructions: |-
  Après un déménagement mal reporté, la table `commandes_plates` contient des clients à **deux villes différentes**. Affichez le `client_email` et le nombre de villes distinctes (`nb_villes`) des clients qui ont **plus d'une ville**.
setup: |-
  CREATE TABLE commandes_plates (
    commande_id INTEGER, client_email TEXT, client_ville TEXT, livre_titre TEXT,
    PRIMARY KEY (commande_id, livre_titre)
  );
  INSERT INTO commandes_plates VALUES
    (1, 'alice@example.com', 'Lyon', 'Les Misérables'),
    (1, 'alice@example.com', 'Lyon', 'L''Étranger'),
    (2, 'alice@example.com', 'Lille', 'Frankenstein'),
    (3, 'bruno@example.com', 'Paris', 'Fondation'),
    (3, 'bruno@example.com', 'Paris', 'Les Dépossédés'),
    (7, 'emma@example.com', 'Lyon', 'Les Misérables');
starter: |-
  SELECT client_email, COUNT(DISTINCT client_ville) AS nb_villes
  FROM commandes_plates
  GROUP BY client_email;
solution: |-
  SELECT client_email, COUNT(DISTINCT client_ville) AS nb_villes
  FROM commandes_plates
  GROUP BY client_email
  HAVING COUNT(DISTINCT client_ville) > 1;
tests: |-
  SELECT client_email, COUNT(DISTINCT client_ville) FROM commandes_plates GROUP BY client_email HAVING COUNT(DISTINCT client_ville) > 1;
hints:
  - "Le starter liste tous les clients ; il faut ne garder que ceux dont le compte dépasse 1."
  - "Un filtre sur un agrégat va dans `HAVING`."
```

```quiz
title: Quiz — Formes normales
questions:
  - type: single
    prompt: "Une colonne `telephones` contient `06 11 22 33 44, 07 55 66 77 88`. Quelle forme normale est violée ?"
    choices:
      - text: 1NF, car la cellule contient plusieurs valeurs
        correct: true
      - text: 2NF
      - text: 3NF
    explanation: La première forme normale exige des valeurs atomiques. Il faut une table `telephones` avec une ligne par numéro.
    difficulty: facile
  - type: single
    prompt: |-
      Table `lignes(commande_id, livre_id, quantite, date_commande)` avec la clé `(commande_id, livre_id)`. Que viole la colonne `date_commande` ?
    choices:
      - text: 1NF
      - text: 2NF, car elle ne dépend que de `commande_id`, une partie de la clé
        correct: true
      - text: 3NF, car elle dépend d'une autre colonne non-clé
    explanation: "`commande_id → date_commande` : dépendance partielle vis-à-vis d'une clé composée, donc violation de la 2NF. Une dépendance transitive (3NF) impliquerait deux colonnes non-clé."
    difficulty: moyen
  - type: single
    prompt: |-
      Table `clients(id, nom, code_postal, ville)` avec la clé `id`, où l'on suppose que chaque `code_postal` correspond à une seule `ville` (`code_postal → ville`). Que faire ?
    choices:
      - text: Rien, la table est en 3NF
      - text: Extraire `code_postal, ville` dans une table `villes` (dépendance transitive)
        correct: true
      - text: Ajouter une colonne `region`
    explanation: "`id → code_postal → ville` : `ville` dépend d'une colonne non-clé, c'est une dépendance transitive qui viole la 3NF."
    difficulty: moyen
  - type: truefalse
    prompt: Normaliser un schéma réduit la redondance et donc le risque d'incohérences.
    answer: true
    explanation: "Chaque fait n'est stocké qu'une fois : une modification se fait à un seul endroit, c'est l'objectif des formes normales."
    difficulty: facile
  - type: multiple
    prompt: Quelles anomalies une table non normalisée peut-elle provoquer ?
    choices:
      - text: Une contradiction après une mise à jour oubliée
        correct: true
      - text: L'impossibilité d'enregistrer un auteur sans livre commandé
        correct: true
      - text: La perte d'informations en supprimant la dernière ligne qui les contient
        correct: true
      - text: Une erreur de syntaxe SQL
    explanation: "Ce sont les anomalies de modification, d'insertion et de suppression. Une erreur de syntaxe n'a rien à voir avec le schéma."
    difficulty: moyen
```

:::remember À retenir
- La redondance provoque des anomalies de modification, d'insertion et de suppression.
- **1NF** : valeurs atomiques ; **2NF** : tout dépend de **toute** la clé ; **3NF** : rien d'autre que la clé.
- Une dépendance fonctionnelle `A → B` : une valeur de `A` détermine une seule valeur de `B`.
- On décompose avec `SELECT DISTINCT` puis on relie les tables avec des clés étrangères.

Il ne reste plus qu'à vérifier vos acquis avec le quiz du module 3.
:::
