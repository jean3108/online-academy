---
title: SELECT, filtres et tri en SQL
summary: Lire des données dans une table, les filtrer avec WHERE et les trier avec ORDER BY.
duration: 30
kind: lesson
---

Une base de données relationnelle range l'information dans des **tables**, un peu comme des feuilles de calcul très strictes : chaque colonne a un type, chaque ligne est un enregistrement. Le langage **SQL** (*Structured Query Language*) sert à poser des questions à ces tables : « Quels sont les élèves de plus de 18 ans ? », « Quel est le prix moyen des livres ? ».

Dans cette leçon, vous apprendrez à lire une table avec `SELECT`, à filtrer avec `WHERE` et à trier avec `ORDER BY`.

## Notre jeu de données

Avant d'écrire une requête, prenez toujours le temps de regarder la structure des tables : quelles colonnes existent, de quel type, laquelle sert d'identifiant ? Cette habitude évite les erreurs de nom de colonne et vous aide à anticiper la forme du résultat. Ici, `livres` contient un titre, une année, un prix et une référence vers son auteur. Les noms de colonnes sont en minuscules, sans accent ni espace, ce qui évite d'avoir à les entourer de guillemets.

Voici une petite bibliothèque. Le bloc ci-dessous crée les tables dans un bac à sable (en SQLite) ; modifiez la requête et relancez-la.

```playground
language: sql
setup: |-
  CREATE TABLE auteurs (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, pays TEXT);
  CREATE TABLE livres (
    id INTEGER PRIMARY KEY,
    titre TEXT NOT NULL,
    annee INTEGER,
    prix REAL,
    auteur_id INTEGER REFERENCES auteurs(id)
  );
  INSERT INTO auteurs VALUES (1, 'Victor Hugo', 'France'), (2, 'Mary Shelley', 'Royaume-Uni'), (3, 'Jules Verne', 'France');
  INSERT INTO livres VALUES
    (1, 'Les Misérables', 1862, 12.50, 1),
    (2, 'Notre-Dame de Paris', 1831, 9.90, 1),
    (3, 'Frankenstein', 1818, 7.50, 2),
    (4, 'Vingt mille lieues sous les mers', 1870, 8.90, 3),
    (5, 'Le Tour du monde en quatre-vingts jours', 1872, 6.90, 3);
code: |-
  SELECT titre, annee, prix
  FROM livres;
```

:::definition Requête
Une **requête** est une question posée à la base. `SELECT` choisit les colonnes, `FROM` désigne la table. Le résultat est toujours une nouvelle table.
:::

## Filtrer avec WHERE

Sans filtre, `SELECT` renvoie toutes les lignes, ce qui devient vite ingérable sur une vraie base de plusieurs millions d'enregistrements. Le filtre est exécuté par le moteur de base de données, pas par votre programme : seules les lignes utiles voyagent sur le réseau. C'est l'une des raisons pour lesquelles on préfère toujours filtrer en SQL plutôt que de tout récupérer puis trier en Python. Les opérateurs de comparaison sont `=`, `<>` (différent), `<`, `<=`, `>` et `>=`, complétés par `BETWEEN`, `IN` et `LIKE` pour les intervalles, les listes et les motifs de texte.

La clause `WHERE` ne garde que les lignes qui satisfont une condition. On combine les conditions avec `AND`, `OR` et `NOT`.

```sql run
SELECT titre, prix
FROM livres
WHERE prix < 9 AND annee > 1860
ORDER BY prix DESC;
```

:::warning Texte et guillemets
En SQL, les chaînes de caractères s'écrivent entre **apostrophes** : `'France'`. Les guillemets doubles sont réservés aux noms de colonnes ou de tables.
:::

:::info NULL n'est pas une valeur comme les autres
`NULL` signifie « inconnu ». Pour le tester, écrivez `WHERE prix IS NULL` et jamais `WHERE prix = NULL`, qui ne renvoie jamais rien.
:::

```exercise
title: Les livres du XIXe siècle les moins chers
language: sql
instructions: |-
  Écrivez une requête qui renvoie le `titre` et le `prix` des livres parus **avant 1870** (strictement),
  triés du **moins cher au plus cher**.
setup: |-
  CREATE TABLE livres (id INTEGER PRIMARY KEY, titre TEXT, annee INTEGER, prix REAL);
  INSERT INTO livres VALUES (1, 'Les Misérables', 1862, 12.50), (2, 'Notre-Dame de Paris', 1831, 9.90), (3, 'Frankenstein', 1818, 7.50), (4, 'Vingt mille lieues sous les mers', 1870, 8.90);
starter: |-
  SELECT
  FROM livres;
solution: |-
  SELECT titre, prix
  FROM livres
  WHERE annee < 1870
  ORDER BY prix ASC;
tests: |-
  SELECT titre, prix FROM livres WHERE annee < 1870 ORDER BY prix ASC;
hints:
  - Le filtre porte sur la colonne `annee`.
  - ORDER BY prix ASC trie du plus petit au plus grand.
```

```match
title: Associer clause et rôle
instructions: Reliez chaque mot-clé SQL à ce qu'il fait.
pairs:
  - [SELECT, Choisit les colonnes à afficher]
  - [FROM, Désigne la table interrogée]
  - [WHERE, Filtre les lignes selon une condition]
  - [ORDER BY, Trie le résultat]
```

Une fiche récapitulative est disponible en téléchargement.

```file
url: /file.svg
name: Fiche récapitulative SQL
description: Les clauses SELECT, FROM, WHERE et ORDER BY en une page.
```

:::tip Écrire proprement
Mettez chaque clause sur sa propre ligne et les mots-clés SQL en majuscules : la requête se lit alors comme une phrase.
:::

```quiz
title: Quiz — SELECT et filtres
questions:
  - type: matching
    prompt: Associez chaque besoin à la requête qui y répond.
    pairs:
      - left: Compter les lignes
        right: SELECT COUNT(*) FROM livres
      - left: Garder les livres de plus de 10 euros
        right: SELECT * FROM livres WHERE prix > 10
      - left: Trier du plus récent au plus ancien
        right: SELECT * FROM livres ORDER BY annee DESC
    explanation: Chaque clause répond à un besoin précis (agrégat, filtre, tri).
  - type: single
    prompt: Quelle condition teste correctement qu'un prix est inconnu ?
    choices:
      - text: "`WHERE prix = NULL`"
      - text: "`WHERE prix IS NULL`"
        correct: true
      - text: "`WHERE prix == NULL`"
    explanation: NULL ne se compare qu'avec IS NULL ou IS NOT NULL.
  - type: numeric
    prompt: |-
      Avec les 5 livres de la bibliothèque, combien de lignes renvoie `SELECT * FROM livres WHERE annee > 1860` ?
    answer: 3
    explanation: Les Misérables (1862), Vingt mille lieues (1870) et Le Tour du monde (1872).
```
