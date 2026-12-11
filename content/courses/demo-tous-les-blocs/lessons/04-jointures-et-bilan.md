---
title: Jointures et bilan
summary: Relier deux tables avec JOIN, puis faire le point sur le cours.
duration: 30
kind: lesson
---

Dans notre bibliothèque, chaque livre ne contient que le **numéro** de son auteur (`auteur_id`). Pour afficher le nom de l'auteur à côté du titre, il faut relier les deux tables : c'est le rôle d'une **jointure**.

Objectifs : écrire une jointure `INNER JOIN`, utiliser des alias de tables, et résumer des données avec `GROUP BY`.

## La jointure interne

Ce découpage en plusieurs tables évite de répéter le nom de l'auteur sur chaque ligne de livre : si un auteur change d'orthographe, une seule ligne est à corriger. C'est le principe de la **normalisation**. Le prix à payer est qu'il faut ensuite recoller les morceaux au moment de la lecture, et c'est précisément ce que fait une jointure.

`INNER JOIN` associe chaque livre à l'auteur dont l'`id` est égal à `auteur_id`. La condition de jointure se place après `ON`.

```playground
language: sql
setup: |-
  CREATE TABLE auteurs (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, pays TEXT);
  CREATE TABLE livres (id INTEGER PRIMARY KEY, titre TEXT NOT NULL, annee INTEGER, prix REAL, auteur_id INTEGER REFERENCES auteurs(id));
  INSERT INTO auteurs VALUES (1, 'Victor Hugo', 'France'), (2, 'Mary Shelley', 'Royaume-Uni'), (3, 'Jules Verne', 'France');
  INSERT INTO livres VALUES (1, 'Les Misérables', 1862, 12.50, 1), (2, 'Notre-Dame de Paris', 1831, 9.90, 1), (3, 'Frankenstein', 1818, 7.50, 2), (4, 'Vingt mille lieues sous les mers', 1870, 8.90, 3), (5, 'Le Tour du monde en quatre-vingts jours', 1872, 6.90, 3);
code: |-
  SELECT l.titre, a.nom AS auteur
  FROM livres AS l
  INNER JOIN auteurs AS a ON a.id = l.auteur_id
  ORDER BY a.nom, l.titre;
```

```mermaid
%% caption: Chaque livre pointe vers un auteur
erDiagram
  AUTEURS ||--o{ LIVRES : "a écrit"
  AUTEURS {
    int id
    string nom
    string pays
  }
  LIVRES {
    int id
    string titre
    int annee
    float prix
    int auteur_id
  }
```

:::example Prix moyen par auteur
Regrouper avec `GROUP BY` permet de calculer un agrégat par catégorie :

```sql
SELECT a.nom, ROUND(AVG(l.prix), 2) AS prix_moyen
FROM livres AS l
JOIN auteurs AS a ON a.id = l.auteur_id
GROUP BY a.nom;
```
:::

:::remember
Une jointure relie deux tables grâce à une **clé étrangère** : `ON a.id = l.auteur_id`. Sans condition `ON`, on obtient le produit cartésien, presque jamais ce que l'on veut.
:::

## Pourquoi tant de précautions ?

Une jointure mal écrite est l'une des causes classiques de résultats faux, sans aucun message d'erreur. Deux pièges reviennent sans cesse : oublier la condition `ON` (le moteur renvoie alors toutes les combinaisons possibles, soit 5 × 3 = 15 lignes ici au lieu de 5), et joindre sur la mauvaise colonne (le résultat paraît plausible mais associe les mauvais auteurs aux mauvais livres). Prenez l'habitude de vérifier le **nombre de lignes** obtenu : avec une jointure interne sur une clé étrangère obligatoire, il doit être égal au nombre de lignes de la table qui porte la clé.

## Un aperçu en HTML

Le bloc suivant montre qu'un extrait HTML est aussi exécutable.

```html run
<h1 style="font-family: sans-serif">Bibliothèque</h1>
<ul>
  <li>Les Misérables — Victor Hugo</li>
  <li>Frankenstein — Mary Shelley</li>
</ul>
```

## Entraînement

Pour terminer, un dernier conseil de méthode valable en Python comme en SQL : avancez par petites étapes vérifiables. Écrivez d'abord la requête la plus simple qui renvoie quelque chose, regardez le résultat, puis ajoutez une clause à la fois. Lorsqu'un résultat vous surprend, retirez la dernière clause ajoutée : le coupable est presque toujours là.

```flashcards
title: Vocabulaire SQL
cards:
  - front: Clé primaire
    back: La colonne qui identifie de façon unique chaque ligne d'une table.
  - front: Clé étrangère
    back: Une colonne qui référence la clé primaire d'une autre table.
  - front: Jointure
    back: L'opération qui combine les lignes de deux tables à partir d'une condition.
```

```parsons
title: Une jointure bien formée
language: sql
lines:
  - SELECT l.titre, a.nom
  - FROM livres AS l
  - JOIN auteurs AS a ON a.id = l.auteur_id
  - WHERE a.pays = 'France';
distractors:
  - JOIN auteurs AS a WHERE a.id = l.auteur_id
```

```fill
title: Compléter la requête
text: |-
  SELECT nom, {{COUNT|count}}(*) AS nb_livres
  FROM livres JOIN auteurs ON auteurs.id = livres.auteur_id
  {{GROUP BY}} nom;
code: true
language: sql
```

```accordion
items:
  - title: Quelle différence entre INNER JOIN et LEFT JOIN ?
    md: |-
      `INNER JOIN` ne garde que les lignes qui ont une correspondance des deux côtés.
      `LEFT JOIN` garde **toutes** les lignes de la table de gauche, avec des `NULL` quand il n'y a pas de correspondance.
```

````quiz
title: Quiz final — Python et SQL
kind: final
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Quelle clause relie les lignes de deux tables ?
    choices:
      - text: "`GROUP BY`"
      - text: "`JOIN … ON …`"
        correct: true
      - text: "`ORDER BY`"
    explanation: JOIN associe les lignes de deux tables ; ON précise la condition d'association.
  - type: multiple
    prompt: Parmi ces propositions, lesquelles décrivent une clé étrangère ?
    choices:
      - text: Elle référence la clé primaire d'une autre table.
        correct: true
      - text: Elle permet de relier deux tables.
        correct: true
      - text: Elle est toujours égale à `NULL`.
    explanation: Une clé étrangère matérialise le lien entre deux tables.
  - type: truefalse
    prompt: "`WHERE` s'applique aux lignes avant le regroupement, alors que `HAVING` s'applique aux groupes."
    answer: true
    explanation: WHERE filtre les lignes avant GROUP BY ; HAVING filtre ensuite les groupes obtenus.
  - type: short
    prompt: Quelle fonction d'agrégat calcule une moyenne en SQL ?
    answers:
      - AVG
      - avg()
    explanation: AVG(colonne) calcule la moyenne des valeurs non nulles.
  - type: ordering
    prompt: Remettez dans l'ordre d'écriture les clauses d'une requête.
    items:
      - SELECT
      - FROM
      - WHERE
      - ORDER BY
    explanation: L'ordre d'écriture est SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY.
  - type: matching
    prompt: Associez chaque langage à son usage dans ce cours.
    pairs:
      - [Python, Programmer la logique d'un traitement]
      - [SQL, Interroger une base de données]
    explanation: Python exprime des algorithmes ; SQL décrit les données que l'on veut obtenir.
  - type: numeric
    prompt: Combien de livres a écrit Victor Hugo dans notre jeu de données ?
    answer: 2
    explanation: Les Misérables et Notre-Dame de Paris (auteur_id = 1).
````
