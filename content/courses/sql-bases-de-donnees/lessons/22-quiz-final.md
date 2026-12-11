---
title: Quiz final du cours
summary: Dix-neuf questions pour valider l'ensemble du cours, du modèle relationnel à la sécurité.
duration: 30
kind: quiz
---

Ce quiz final couvre tout le cours. Prenez le temps de lire chaque énoncé ; pour les questions de calcul, vous pouvez rouvrir un bac à sable des leçons précédentes. Le seuil de réussite est de 70 %.

````quiz
id: quiz-final
title: Quiz final — SQL et bases de données relationnelles
kind: final
settings:
  passingScore: 70
  shuffleQuestions: false
  feedback: end
questions:
  - type: single
    prompt: Pour relier chaque commande à son client, où place-t-on la clé étrangère ?
    choices:
      - text: Dans `clients`, une colonne `commande_id`
      - text: Dans `commandes`, une colonne `client_id`
        correct: true
      - text: Dans une table à part obligatoire
    explanation: "Un client a plusieurs commandes, une commande un seul client : association 1-N, la clé étrangère va du côté « N », donc dans `commandes`. Une table d'association ne sert que pour le N-N."
    difficulty: facile
  - type: truefalse
    prompt: "`SELECT * FROM clients WHERE ville = NULL` renvoie les clients dont la ville est inconnue."
    answer: false
    explanation: "Une comparaison avec `NULL` n'est jamais vraie. Il faut écrire `WHERE ville IS NULL`."
    difficulty: facile
  - type: short
    prompt: Quelle clause trie le résultat d'une requête ? Écrivez-la en deux mots.
    answers:
      - ORDER BY
    placeholder: Deux mots
    explanation: "`ORDER BY colonne [ASC|DESC]` trie le résultat ; sans elle, aucun ordre n'est garanti."
    difficulty: facile
  - type: numeric
    prompt: Combien de livres ont un stock égal à 0 dans la base de la librairie ?
    answer: 1
    explanation: "Seul « Voyage au centre de la Terre » est en rupture de stock."
    difficulty: facile
  - type: matching
    prompt: Associez chaque fonction d'agrégation à son rôle.
    pairs:
      - left: COUNT(*)
        right: Nombre de lignes
      - left: SUM(stock)
        right: Total d'une colonne
      - left: AVG(prix_cents)
        right: Moyenne des valeurs non nulles
      - left: MAX(annee)
        right: Plus grande valeur
    explanation: Les agrégats résument plusieurs lignes en une valeur et ignorent les `NULL` (sauf `COUNT(*)`).
    difficulty: facile
  - type: single
    prompt: Vous voulez lister tous les clients, y compris ceux qui n'ont jamais commandé, avec leurs commandes. Quelle jointure ?
    choices:
      - text: "`clients INNER JOIN commandes`"
      - text: "`clients LEFT JOIN commandes`"
        correct: true
      - text: "`commandes LEFT JOIN clients`"
    explanation: "Il faut conserver toutes les lignes de `clients`, qui doit donc être la table de gauche d'un `LEFT JOIN`. Avec la dernière, ce sont les commandes qui seraient toutes conservées."
    difficulty: facile
  - type: single
    prompt: |-
      Où placer le filtre « au moins 2 commandes par client » ?

      ```sql
      SELECT client_id, COUNT(*) AS nb
      FROM commandes
      GROUP BY client_id
      ____ COUNT(*) >= 2;
      ```
    choices:
      - text: "`WHERE`"
      - text: "`HAVING`"
        correct: true
      - text: "`ORDER BY`"
    explanation: "Le filtre porte sur un agrégat calculé après le regroupement : c'est le rôle de `HAVING`. `WHERE` s'applique aux lignes avant regroupement."
    difficulty: moyen
  - type: numeric
    prompt: Combien de lignes renvoie `SELECT * FROM clients c LEFT JOIN commandes o ON o.client_id = c.id` ? (8 clients, 10 commandes, 2 clients sans commande.)
    answer: 12
    explanation: "Chacune des 10 commandes est associée à son client (10 lignes), et chacun des 2 clients sans commande produit une ligne complétée par des `NULL`, soit 12 lignes."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les instructions d'une commande enregistrée de façon atomique.
    items:
      - "`BEGIN`"
      - Insérer la commande
      - Insérer ses lignes
      - Décrémenter le stock
      - "`COMMIT`"
    explanation: "On ouvre la transaction, on effectue les écritures (en créant d'abord ce qui est référencé), puis on valide. En cas d'erreur, un `ROLLBACK` annulerait l'ensemble."
    difficulty: moyen
  - type: single
    prompt: |-
      Que renvoie cette requête ?

      ```sql
      SELECT genre_id, COUNT(*)
      FROM livres
      GROUP BY genre_id
      HAVING COUNT(*) >= 5
      ORDER BY genre_id;
      ```
    choices:
      - text: "Les genres 1 et 2 avec 5 et 6 livres"
        correct: true
      - text: "Tous les genres avec leur nombre de livres"
      - text: "Uniquement le genre 2"
    explanation: "Le catalogue compte 5 romans (genre 1), 6 livres de science-fiction (genre 2), 2 policiers, 1 jeunesse et 1 essai. `HAVING` ne garde que les groupes d'au moins 5 livres."
    difficulty: moyen
  - type: short
    prompt: Quelle instruction annule toutes les modifications d'une transaction en cours ? Écrivez le mot-clé.
    answers:
      - ROLLBACK
    placeholder: Un mot-clé
    explanation: "`ROLLBACK` annule la transaction ; `COMMIT` la valide."
    difficulty: moyen
  - type: single
    prompt: "Dans `lignes(commande_id, livre_id, quantite, titre_livre)` de clé `(commande_id, livre_id)`, quelle forme normale viole `titre_livre` ?"
    choices:
      - text: 1NF
      - text: 2NF, car il ne dépend que de `livre_id`
        correct: true
      - text: 3NF, car il dépend d'un autre attribut non-clé
    explanation: "`livre_id → titre_livre` est une dépendance sur une partie de la clé composée : violation de la 2NF. Une dépendance entre deux attributs non-clé relèverait de la 3NF."
    difficulty: moyen
  - type: numeric
    prompt: |-
      Parmi les lignes renvoyées par la requête suivante, combien ont une valeur `nb` égale à 0 ?

      ```sql
      SELECT c.id, COUNT(o.id) AS nb
      FROM clients AS c
      LEFT JOIN commandes AS o ON o.client_id = c.id AND o.statut = 'annulee'
      GROUP BY c.id;
      ```
    answer: 7
    explanation: "La condition est dans `ON` : tous les clients (8 lignes) sont conservés, et un seul, Chloé, a une commande annulée (nb = 1). Les 7 autres ont `nb = 0`."
    difficulty: difficile
  - type: single
    prompt: Quelle recherche ne peut pas profiter d'un index classique sur la colonne `titre` ?
    choices:
      - text: "`WHERE titre = 'Fondation'`"
      - text: "`WHERE titre LIKE 'Fon%'`"
      - text: "`WHERE titre LIKE '%dation'`"
        correct: true
    explanation: "Un index trié permet de se positionner à partir du début de la valeur. Un motif qui commence par `%` oblige à examiner chaque titre. `LIKE 'Fon%'` (préfixe fixe) peut utiliser l'index dans la plupart des SGBD."
    difficulty: difficile
  - type: single
    prompt: Quelle contrainte déclarée dans `CREATE TABLE livres` empêche d'enregistrer un stock négatif ?
    choices:
      - text: "`UNIQUE (stock)`"
      - text: "`CHECK (stock >= 0)`"
        correct: true
      - text: "`stock INTEGER PRIMARY KEY`"
      - text: "`stock INTEGER REFERENCES livres(id)`"
    explanation: "`CHECK` exprime une condition que chaque ligne doit respecter. `UNIQUE` interdirait que deux livres aient le même stock, et une clé primaire ou étrangère n'a aucun rapport avec le signe de la valeur."
    difficulty: facile
  - type: single
    prompt: Que contient réellement une vue ordinaire, créée avec `CREATE VIEW` ?
    choices:
      - text: Une copie figée des lignes au moment de la création
      - text: La définition d'une requête, réexécutée à chaque lecture
        correct: true
      - text: Un index qui accélère la requête
    explanation: "Une vue ne stocke pas de données : elle reflète toujours l'état courant des tables d'origine, mais n'accélère rien par elle-même."
    difficulty: facile
  - type: numeric
    prompt: |-
      Combien de lignes sont modifiées par cette instruction ? (Deux livres appartiennent au genre 3, Policier.)

      ```sql
      UPDATE livres
      SET prix_cents = prix_cents + 100
      WHERE genre_id = 3;
      ```
    answer: 2
    explanation: "Seules les lignes qui satisfont le `WHERE` sont modifiées : les deux policiers. Sans `WHERE`, les 15 livres l'auraient été."
    difficulty: moyen
  - type: single
    prompt: |-
      Que renvoie cette requête dans la base de la librairie, où un livre a un `auteur_id` à `NULL` ?

      ```sql
      SELECT nom FROM auteurs
      WHERE id NOT IN (SELECT auteur_id FROM livres);
      ```
    choices:
      - text: Marguerite Duras, l'auteure sans livre
      - text: Aucune ligne
        correct: true
      - text: Une erreur, car la sous-requête contient un `NULL`
    explanation: "La liste produite par la sous-requête contient un `NULL` : `id NOT IN (…, NULL)` est inconnu pour chaque auteur, donc aucune ligne n'est gardée. Il aurait fallu `NOT EXISTS`, ou filtrer `auteur_id IS NOT NULL` dans la sous-requête."
    difficulty: moyen
  - type: multiple
    prompt: Quelles lignes Python sont vulnérables à l'injection SQL ?
    choices:
      - text: "`db.execute(f\"SELECT * FROM clients WHERE nom = '{nom}'\")`"
        correct: true
      - text: "`db.execute(\"SELECT * FROM clients WHERE nom = '%s'\" % nom)`"
        correct: true
      - text: "`db.execute(\"SELECT * FROM clients WHERE nom = ?\", (nom,))`"
      - text: "`db.execute(\"SELECT * FROM clients WHERE nom = :nom\", {\"nom\": nom})`"
    explanation: "Les deux premières assemblent la saisie dans le texte de la requête (f-string, formatage `%`). Les deux dernières transmettent la valeur séparément par un paramètre, ce qui est la bonne pratique."
    difficulty: difficile
````
