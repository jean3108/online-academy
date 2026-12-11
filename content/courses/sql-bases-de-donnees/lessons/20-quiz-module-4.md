---
title: Quiz du module 4
summary: Index, transactions, vues et sécurité des requêtes.
duration: 25
kind: quiz
---

Ce quiz porte sur le module 4 : performance, fiabilité et sécurité.

````quiz
id: quiz-module-4
title: Quiz — Performance, fiabilité et sécurité
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: "`EXPLAIN QUERY PLAN` affiche `SCAN journal` pour une recherche par `client_id`. Que signifie ce plan ?"
    choices:
      - text: La table entière est parcourue ligne par ligne
        correct: true
      - text: Un index est utilisé pour une recherche très rapide
      - text: La requête est invalide
    explanation: "`SCAN` désigne un balayage complet. Un plan `SEARCH ... USING INDEX` indiquerait l'usage d'un index."
    difficulty: facile
  - type: single
    prompt: "Un index existe sur `(client_id, jour)`. Quelle requête ne peut pas l'utiliser pour une recherche ?"
    choices:
      - text: "`WHERE client_id = 7`"
      - text: "`WHERE client_id = 7 AND jour = '2024-03-01'`"
      - text: "`WHERE jour = '2024-03-01'`"
        correct: true
    explanation: "Un index composite se lit à partir de sa première colonne. Le filtre sur `jour` seul ne permet pas de se positionner dans l'index."
    difficulty: moyen
  - type: truefalse
    prompt: Ajouter un index peut changer le résultat d'une requête `SELECT`.
    answer: false
    explanation: Un index ne change que la manière d'obtenir le résultat (et donc le temps), pas son contenu. L'ordre des lignes sans `ORDER BY` n'étant pas garanti, on ne doit pas s'y fier.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque propriété ACID à sa définition.
    pairs:
      - left: Atomicité
        right: Tout ou rien
      - left: Cohérence
        right: Les contraintes restent respectées
      - left: Isolation
        right: Les transactions concurrentes ne se perturbent pas
      - left: Durabilité
        right: Une transaction validée survit à une panne
    explanation: Chaque lettre d'ACID correspond à une garantie distincte.
    difficulty: facile
  - type: numeric
    prompt: |-
      Combien de lignes contient `t` à la fin de ce script ?

      ```sql
      CREATE TABLE t (x INTEGER);
      INSERT INTO t VALUES (1), (2);
      BEGIN;
      INSERT INTO t VALUES (3), (4), (5);
      ROLLBACK;
      INSERT INTO t VALUES (6);
      ```
    answer: 3
    explanation: "Les valeurs 1 et 2, plus 6. Les trois insertions de la transaction ont été annulées par `ROLLBACK`."
    difficulty: moyen
  - type: single
    prompt: "Pour décrémenter le stock sans risque de mise à jour perdue, quelle écriture est la meilleure ?"
    choices:
      - text: "Lire le stock dans l'application, calculer, puis `UPDATE livres SET stock = 8`"
      - text: "`UPDATE livres SET stock = stock - 1 WHERE id = 10 AND stock > 0`"
        correct: true
    explanation: "L'opération relative est exécutée atomiquement par le moteur à partir de la valeur courante ; la version « lire puis écrire » peut écraser la vente d'un autre client."
    difficulty: moyen
  - type: truefalse
    prompt: Une vue ordinaire stocke le résultat de sa requête pour répondre plus vite.
    answer: false
    explanation: "Une vue ordinaire ne stocke que la définition de la requête, réexécutée à chaque lecture. Seules les vues matérialisées stockent un résultat."
    difficulty: facile
  - type: single
    prompt: Quelle est la meilleure défense contre l'injection SQL ?
    choices:
      - text: Retirer les apostrophes de la saisie
      - text: Utiliser des requêtes paramétrées
        correct: true
      - text: Mettre la saisie en majuscules
    explanation: "Les filtrages de caractères sont contournables. Les requêtes paramétrées séparent définitivement le code des données."
    difficulty: facile
  - type: short
    prompt: "Quel caractère sert de marqueur de paramètre dans une requête paramétrée de la bibliothèque `sqlite3` de Python (la forme sans nom) ?"
    answers:
      - "?"
    placeholder: Un caractère
    explanation: "On écrit `WHERE email = ?` et on passe les valeurs en tuple. On peut aussi nommer les paramètres avec `:nom`."
    difficulty: facile
  - type: multiple
    prompt: "Un site veut laisser l'utilisateur choisir la colonne de tri d'une liste. Quelles approches sont sûres ?"
    choices:
      - text: Tester la valeur contre une liste blanche de colonnes autorisées
        correct: true
      - text: Associer un choix de l'interface (« prix ») à un nom de colonne écrit dans le code
        correct: true
      - text: Concaténer directement le nom reçu dans le `ORDER BY`
      - text: Utiliser `ORDER BY ?` avec le nom en paramètre
    explanation: "Un paramètre ne peut pas remplacer un nom de colonne (`ORDER BY ?` ne trie pas sur la colonne voulue). Il faut choisir parmi des morceaux de SQL écrits par le développeur."
    difficulty: difficile
````
