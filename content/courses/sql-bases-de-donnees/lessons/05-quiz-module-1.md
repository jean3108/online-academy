---
title: Quiz du module 1
summary: Vérifiez que vous savez lire une table, filtrer, trier et calculer.
duration: 20
kind: quiz
---

Ce quiz couvre tout le module : modèle relationnel, `SELECT`, `WHERE`, tri, expressions et `NULL`. Vous pouvez le refaire autant de fois que vous voulez ; relisez les explications des questions manquées avant de recommencer.

````quiz
id: quiz-module-1
title: Quiz — Lire les données d'une table
kind: graded
settings:
  passingScore: 70
  shuffleQuestions: false
  feedback: end
questions:
  - type: single
    prompt: Quelle affirmation décrit une clé primaire ?
    choices:
      - text: Une colonne qui référence une autre table
      - text: Une colonne dont la valeur identifie de façon unique et non vide chaque ligne
        correct: true
      - text: Une colonne triée automatiquement
      - text: La première colonne de la table, quelle qu'elle soit
    explanation: La clé primaire garantit l'unicité et l'absence de valeur vide. C'est la clé étrangère, pas la primaire, qui référence une autre table.
    difficulty: facile
  - type: truefalse
    prompt: En SQL standard, on peut utiliser dans `WHERE` un alias défini par `AS` dans le `SELECT` de la même requête.
    answer: false
    explanation: "`WHERE` est évalué avant le `SELECT`, donc l'alias n'existe pas encore (SQLite le tolère, mais PostgreSQL ou SQL Server le refusent). En revanche, `ORDER BY` s'exécute après et peut l'utiliser."
    difficulty: moyen
  - type: numeric
    prompt: Combien de lignes renvoie `SELECT titre FROM livres WHERE genre_id = 2 AND stock > 0` ? (La science-fiction compte 6 livres, dont un en rupture de stock.)
    answer: 5
    explanation: 6 livres de science-fiction, moins celui dont le stock vaut 0, donne 5.
    difficulty: facile
  - type: short
    prompt: Quel mot-clé, placé juste après `SELECT`, supprime les lignes en double du résultat ?
    answers:
      - DISTINCT
    placeholder: Un mot-clé SQL
    explanation: "`SELECT DISTINCT` ne garde qu'un exemplaire de chaque ligne identique."
    difficulty: facile
  - type: multiple
    prompt: Quelles expressions valent `NULL` (inconnu) dans SQLite ?
    choices:
      - text: "`1 + NULL`"
        correct: true
      - text: "`NULL = NULL`"
        correct: true
      - text: "`NULL IS NULL`"
      - text: "`COALESCE(NULL, 0)`"
    explanation: "Toute opération ou comparaison avec `NULL` donne `NULL`, y compris `NULL = NULL`. `NULL IS NULL` vaut vrai (1) et `COALESCE(NULL, 0)` vaut 0."
    difficulty: moyen
  - type: ordering
    prompt: Dans quel ordre écrit-on les clauses d'une requête qui filtre, trie et limite ?
    items:
      - SELECT
      - FROM
      - WHERE
      - ORDER BY
      - LIMIT
    explanation: "L'écriture suit toujours cet ordre, même si le moteur évalue `FROM` en premier."
    difficulty: facile
  - type: matching
    prompt: Associez chaque besoin à la clause ou fonction adaptée.
    pairs:
      - left: Garder les livres de moins de 8 euros
        right: WHERE
      - left: Afficher du plus récent au plus ancien
        right: ORDER BY annee DESC
      - left: Remplacer une ville inconnue par un texte
        right: COALESCE
      - left: Ne garder que les 3 premières lignes
        right: LIMIT 3
    explanation: Chaque clause a un rôle précis ; `COALESCE` est une fonction, pas une clause.
    difficulty: facile
  - type: single
    prompt: |-
      Quel est le premier titre renvoyé par cette requête ?

      ```sql
      SELECT titre
      FROM livres
      WHERE annee < 1850
      ORDER BY annee DESC;
      ```
    choices:
      - text: Frankenstein
      - text: Notre-Dame de Paris
        correct: true
      - text: Contes populaires
    explanation: "Seuls Frankenstein (1818) et Notre-Dame de Paris (1831) ont une année inférieure à 1850. Le tri est décroissant : 1831 passe avant 1818. « Contes populaires » (`NULL`) est exclu par `WHERE`."
    difficulty: moyen
  - type: numeric
    prompt: Combien de livres sont parus entre 1940 et 1950 (bornes incluses) ? (Titres de 1942, 1942 et 1947 dans la base.)
    answer: 3
    explanation: "`BETWEEN 1940 AND 1950` : L'Étranger (1942), Le Mythe de Sisyphe (1942) et La Peste (1947)."
    difficulty: moyen
  - type: single
    prompt: Pourquoi `SELECT prix_cents / 100 FROM livres` affiche-t-il `12` au lieu de `12.5` pour un livre à 1250 centimes ?
    choices:
      - text: Parce que `ROUND` est appliqué automatiquement
      - text: Parce que la division de deux entiers est entière
        correct: true
      - text: Parce que les colonnes entières ne peuvent pas contenir de virgule
    explanation: "Entre deux entiers, `/` renvoie un entier. Écrire `100.0` rend l'un des opérandes décimal, donc le résultat aussi."
    difficulty: moyen
  - type: single
    prompt: |-
      Un étudiant écrit `SELECT titre FROM livres LIMIT 3` pour afficher « les 3 plus chers ». Quel est le défaut ?
    choices:
      - text: "`LIMIT` n'existe pas en SQL"
      - text: "Il manque un `ORDER BY prix_cents DESC` : sans tri, les 3 lignes sont quelconques"
        correct: true
      - text: "Il manque `DISTINCT`"
    explanation: Sans tri, aucun ordre n'est garanti. Il faut trier par prix décroissant avant de limiter.
    difficulty: facile
````
