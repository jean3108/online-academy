---
title: Index et notions de performance
summary: Comprendre pourquoi une requête devient lente, et comment un index l'accélère (et à quel prix).
duration: 30
kind: lesson
---

Votre librairie a du succès : la table des opérations de caisse (`journal`) contient désormais des dizaines de milliers de lignes, et la page « Historique d'un client » met plusieurs secondes à s'afficher. La requête est correcte, la table aussi. Le moteur, simplement, **lit toute la table à chaque fois**. La solution s'appelle un index.

Dans cette leçon, vous saurez :

- expliquer ce qu'est un **index** et ce qu'il coûte ;
- le créer avec `CREATE INDEX` et vérifier qu'il est utilisé (`EXPLAIN QUERY PLAN`) ;
- choisir les colonnes à indexer et reconnaître les écritures qui empêchent son usage.

## L'idée : l'index d'un livre

Pour retrouver le mot « jointure » dans un manuel de 500 pages, vous n'ouvrez pas chaque page : vous consultez l'**index** en fin d'ouvrage, trié par ordre alphabétique, qui vous renvoie à la bonne page. Un index de base de données est la même chose : une structure **triée** (le plus souvent un arbre équilibré, le *B-tree*) qui associe des valeurs de colonne aux lignes qui les contiennent.

:::definition Index
Structure annexe, maintenue automatiquement par le SGBD, qui permet de retrouver très vite les lignes selon la valeur d'une ou plusieurs colonnes. Il ne change **jamais le résultat** d'une requête, seulement son coût.
:::

Sans index, le moteur doit faire un **balayage complet** de la table (*full scan*) : il lit les 20 000 lignes pour trouver les 40 d'un client. Avec index, il fait une **recherche** : quelques lectures suffisent, quelle que soit la taille de la table. Le coût passe de proportionnel à $n$ à proportionnel à $\log n$.

## Voir ce que fait le moteur

`EXPLAIN QUERY PLAN` (propre à SQLite ; `EXPLAIN` dans PostgreSQL ou MySQL) affiche le **plan d'exécution** sans lancer la requête. Ce bac à sable contient une table `journal` de 20 000 lignes.

```playground
language: sql
setup: |-
  CREATE TABLE journal (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL, montant_cents INTEGER NOT NULL, jour TEXT NOT NULL);
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 20000)
  INSERT INTO journal SELECT i, i % 500 + 1, (i * 37) % 5000 + 100, date('2024-01-01', '+' || (i % 365) || ' days') FROM n;
code: |-
  EXPLAIN QUERY PLAN
  SELECT * FROM journal WHERE client_id = 42;
```

La colonne `detail` annonce **`SCAN journal`** : balayage complet. Créons maintenant un index sur `client_id` et comparons.

```playground
language: sql
setup: |-
  CREATE TABLE journal (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL, montant_cents INTEGER NOT NULL, jour TEXT NOT NULL);
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 20000)
  INSERT INTO journal SELECT i, i % 500 + 1, (i * 37) % 5000 + 100, date('2024-01-01', '+' || (i % 365) || ' days') FROM n;
code: |-
  CREATE INDEX idx_journal_client ON journal (client_id);

  EXPLAIN QUERY PLAN
  SELECT * FROM journal WHERE client_id = 42;
```

Le plan indique maintenant `SEARCH journal USING INDEX idx_journal_client (client_id=?)`. La requête et son résultat sont inchangés, mais le moteur n'examine plus que les 40 lignes du client.

:::tip Les clés sont déjà indexées
La clé primaire et les colonnes `UNIQUE` sont indexées automatiquement : c'est ce qui permet de vérifier l'unicité sans parcourir la table. Les **clés étrangères**, en revanche, ne le sont pas toujours (SQLite, PostgreSQL) : indexer `commandes.client_id` accélère les jointures et les suppressions.
:::

## Index composites et ordre des colonnes

Un index peut porter sur plusieurs colonnes. L'**ordre** compte : un index `(client_id, jour)` est trié par client, puis par date au sein de chaque client.

```playground
language: sql
setup: |-
  CREATE TABLE journal (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL, montant_cents INTEGER NOT NULL, jour TEXT NOT NULL);
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 20000)
  INSERT INTO journal SELECT i, i % 500 + 1, (i * 37) % 5000 + 100, date('2024-01-01', '+' || (i % 365) || ' days') FROM n;
  CREATE INDEX idx_journal_client_jour ON journal (client_id, jour);
code: |-
  -- Utilise l'index : on filtre d'abord sur la première colonne
  EXPLAIN QUERY PLAN
  SELECT jour FROM journal WHERE client_id = 42 AND jour >= '2024-06-01';

  -- N'utilise pas la recherche par index : la première colonne n'est pas filtrée
  EXPLAIN QUERY PLAN
  SELECT * FROM journal WHERE jour = '2024-06-01';
```

Règle : un index composite sert aux requêtes qui filtrent sur sa **première colonne**, ou sur ses premières colonnes dans l'ordre. Mettez en premier la colonne filtrée par égalité, puis celle filtrée par intervalle ou utilisée pour le tri.

## Ce qui empêche l'usage d'un index

Un index trie des **valeurs de colonnes**. Si la requête applique une transformation à la colonne, l'index ne sert plus.

| Écriture | Utilise l'index sur `jour` ? |
| --- | --- |
| `WHERE jour = '2024-03-01'` | oui |
| `WHERE jour >= '2024-03-01' AND jour < '2024-04-01'` | oui |
| `WHERE strftime('%m', jour) = '03'` | **non** : la fonction est appliquée à chaque ligne |
| `WHERE titre LIKE '%Nil'` | **non** : le motif commence par un joker |
| `WHERE titre LIKE 'Mort%'` | oui, dans les SGBD qui le permettent |

Réécrivez donc `strftime('%m', jour) = '03'` en intervalle de dates : c'est équivalent et indexable.

## Le prix à payer

Un index n'est pas gratuit :

- **espace disque** : il duplique les colonnes indexées ;
- **écritures plus lentes** : chaque `INSERT`, `UPDATE` ou `DELETE` doit aussi mettre à jour tous les index de la table ;
- **peu utile sur une petite table** : lire 15 lignes est instantané avec ou sans index.

:::warning Pas d'index sur tout
La bonne pratique : indexer les colonnes qui interviennent dans `WHERE`, `JOIN` et `ORDER BY` **des requêtes fréquentes sur de grosses tables**. Mesurez avant (plan d'exécution) et après. Un index jamais utilisé est un coût sans bénéfice.
:::

```match
title: Faut-il un index ?
instructions: Associez chaque situation à la décision la plus raisonnable.
pairs:
  - ["Recherche fréquente par client_id sur une table de 10 millions de lignes", "Créer un index"]
  - ["Table de 20 lignes de genres", "Pas d'index nécessaire"]
  - ["Table de journal avec 10 000 insertions par seconde et aucune lecture par date", "Éviter d'indexer la date"]
  - ["Colonne email déclarée UNIQUE", "Index déjà créé automatiquement"]
```

```fill
title: Créer un index
instructions: Complétez les instructions pour accélérer les recherches par date et vérifier le plan.
code: true
language: sql
text: |-
  {{CREATE INDEX}} idx_journal_jour ON journal ({{jour}});
  {{EXPLAIN QUERY PLAN}}
  SELECT * FROM journal WHERE jour = '2024-03-01';
```

## Exercices

```exercise
title: Un index composite pour l'historique d'un client
language: sql
instructions: |-
  Créez l'index `idx_journal_client_jour` sur la table `journal`, portant sur les colonnes `client_id` puis `jour` (dans cet ordre). Conservez la dernière requête, qui liste les colonnes de l'index créé.
setup: |-
  CREATE TABLE journal (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL, montant_cents INTEGER NOT NULL, jour TEXT NOT NULL);
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5000)
  INSERT INTO journal SELECT i, i % 500 + 1, (i * 37) % 5000 + 100, date('2024-01-01', '+' || (i % 365) || ' days') FROM n;
starter: |-
  -- Créez l'index ici

  SELECT seqno, name FROM pragma_index_info('idx_journal_client_jour') ORDER BY seqno;
solution: |-
  CREATE INDEX idx_journal_client_jour ON journal (client_id, jour);

  SELECT seqno, name FROM pragma_index_info('idx_journal_client_jour') ORDER BY seqno;
tests: |-
  CREATE INDEX idx_journal_client_jour ON journal (client_id, jour);
  SELECT seqno, name FROM pragma_index_info('idx_journal_client_jour') ORDER BY seqno;
hints:
  - "La syntaxe est `CREATE INDEX nom ON table (colonne1, colonne2)`."
  - "L'ordre des colonnes compte : `client_id` d'abord."
```

```exercise
title: Réécrire un filtre pour qu'il utilise l'index
language: sql
instructions: |-
  Un développeur compte les opérations de mars 2024 avec `WHERE strftime('%m', jour) = '03'`, qui interdit l'usage d'un index sur `jour`. Réécrivez la requête avec un **intervalle de dates** (`>= '2024-03-01'` et `< '2024-04-01'`) pour qu'elle renvoie le même nombre de lignes (`nb`).
setup: |-
  CREATE TABLE journal (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL, montant_cents INTEGER NOT NULL, jour TEXT NOT NULL);
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5000)
  INSERT INTO journal SELECT i, i % 500 + 1, (i * 37) % 5000 + 100, date('2024-01-01', '+' || (i % 365) || ' days') FROM n;
  CREATE INDEX idx_journal_jour ON journal (jour);
starter: |-
  SELECT COUNT(*) AS nb
  FROM journal
  WHERE jour >= '2024-03-01';
solution: |-
  SELECT COUNT(*) AS nb
  FROM journal
  WHERE jour >= '2024-03-01'
    AND jour < '2024-04-01';
tests: |-
  SELECT COUNT(*) FROM journal WHERE strftime('%m', jour) = '03';
hints:
  - "Le starter compte tout ce qui suit le 1er mars : il manque la borne haute."
  - "Ajoutez `AND jour < '2024-04-01'`."
```

```quiz
title: Quiz — Index et performance
questions:
  - type: single
    prompt: Qu'est-ce qu'un index modifie dans l'exécution de `SELECT * FROM journal WHERE client_id = 42` ?
    choices:
      - text: Le résultat renvoyé
      - text: La façon dont le moteur retrouve les lignes (recherche au lieu de balayage complet)
        correct: true
      - text: Les droits d'accès à la table
    explanation: "Un index ne change jamais le résultat, uniquement le chemin d'accès : le moteur évite de lire toute la table."
    difficulty: facile
  - type: single
    prompt: Quel est le principal inconvénient d'avoir beaucoup d'index sur une table ?
    choices:
      - text: Les requêtes `SELECT` deviennent fausses
      - text: Les écritures (`INSERT`, `UPDATE`, `DELETE`) sont plus lentes et l'espace disque augmente
        correct: true
      - text: Le moteur refuse les jointures
    explanation: Chaque index doit être mis à jour à chaque écriture, et il occupe de la place. Il ne rend pas les résultats faux.
    difficulty: facile
  - type: single
    prompt: "Une table a un index sur `(client_id, jour)`. Laquelle de ces requêtes peut l'utiliser pour une **recherche** ?"
    choices:
      - text: "`WHERE jour = '2024-03-01'`"
      - text: "`WHERE client_id = 42 AND jour >= '2024-03-01'`"
        correct: true
      - text: "`WHERE strftime('%m', jour) = '03'`"
    explanation: "Un index composite sert à partir de sa première colonne. Filtrer seulement sur `jour` (deuxième colonne) ne permet pas la recherche, et appliquer une fonction à la colonne l'interdit aussi."
    difficulty: moyen
  - type: truefalse
    prompt: "`WHERE titre LIKE '%Nil'` peut tirer parti d'un index classique sur `titre`."
    answer: false
    explanation: "Le motif commence par un joker : le moteur ne peut pas se positionner dans l'index trié, il doit examiner chaque valeur. Un motif `'Mort%'` (préfixe fixe) pourrait en profiter."
    difficulty: moyen
  - type: short
    prompt: Quelle commande SQLite affiche le plan d'exécution d'une requête (trois mots, sans lancer la requête) ?
    answers:
      - EXPLAIN QUERY PLAN
    placeholder: Trois mots
    explanation: "`EXPLAIN QUERY PLAN` fait apparaître `SCAN` (balayage complet) ou `SEARCH ... USING INDEX` (recherche indexée). Les autres SGBD utilisent `EXPLAIN`."
    difficulty: facile
```

:::remember À retenir
- Sans index : balayage complet de la table ; avec index : recherche rapide, **sans changer le résultat**.
- `CREATE INDEX nom ON table (col1, col2)` ; `EXPLAIN QUERY PLAN` permet de vérifier son usage.
- Un index composite sert à partir de sa première colonne ; une fonction appliquée à la colonne ou un `LIKE '%…'` l'empêche.
- Un index accélère les lectures mais ralentit les écritures et occupe de la place : indexez avec discernement.

Que se passe-t-il quand plusieurs écritures doivent réussir ou échouer ensemble ? C'est le sujet des transactions.
:::
