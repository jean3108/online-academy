---
title: Quiz du module 3
summary: Écriture des données, contraintes, modélisation et formes normales.
duration: 25
kind: quiz
---

Ce quiz porte sur le module 3 : modifier les données, créer un schéma, le concevoir et le normaliser.

````quiz
id: quiz-module-3
title: Quiz — Modifier, créer et concevoir
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: "Quelle instruction ajoute correctement une ligne ?"
    choices:
      - text: "`INSERT clients SET nom = 'Zoé'`"
      - text: "`INSERT INTO clients (nom, email, inscrit_le) VALUES ('Zoé', 'zoe@example.com', '2024-08-01')`"
        correct: true
      - text: "`ADD INTO clients VALUES ('Zoé')`"
    explanation: "La forme standard est `INSERT INTO table (colonnes) VALUES (valeurs)`. Les autres écritures n'existent pas en SQLite."
    difficulty: facile
  - type: truefalse
    prompt: "`DELETE FROM commandes;` (sans `WHERE`) supprime toutes les commandes."
    answer: true
    explanation: Sans condition, toutes les lignes sont concernées. La structure de la table, elle, est conservée.
    difficulty: facile
  - type: short
    prompt: "Quel mot-clé, dans un `CREATE TABLE`, interdit à deux lignes de partager la même valeur dans une colonne comme `email` ?"
    answers:
      - UNIQUE
    placeholder: Un mot-clé
    explanation: "`UNIQUE` interdit les doublons. `PRIMARY KEY` le fait aussi, mais une table n'a qu'une clé primaire."
    difficulty: facile
  - type: numeric
    prompt: |-
      Combien de lignes contient `avis` après ces instructions ?

      ```sql
      CREATE TABLE avis (
        client_id INTEGER NOT NULL,
        livre_id INTEGER NOT NULL,
        note INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
        PRIMARY KEY (client_id, livre_id)
      );
      INSERT OR IGNORE INTO avis VALUES (1, 1, 5), (1, 1, 3), (2, 1, 0), (2, 2, 4);
      ```
    answer: 2
    explanation: "(1, 1, 5) est valide ; (1, 1, 3) viole la clé primaire (ignorée) ; (2, 1, 0) viole le `CHECK` (ignorée) ; (2, 2, 4) est valide. Il reste 2 lignes."
    difficulty: moyen
  - type: single
    prompt: "Un client a des commandes. Sa clé étrangère est déclarée sans `ON DELETE`. On exécute `DELETE FROM clients WHERE id = 1` avec les clés étrangères activées. Résultat ?"
    choices:
      - text: Le client et ses commandes sont supprimés
      - text: L'opération échoue avec une erreur de clé étrangère
        correct: true
      - text: Le client est supprimé, ses commandes pointent vers `NULL`
    explanation: "Par défaut, la suppression d'une ligne référencée est refusée. Il faudrait déclarer `ON DELETE CASCADE` ou `SET NULL` (ce dernier exige une colonne nullable)."
    difficulty: moyen
  - type: matching
    prompt: Associez chaque situation à sa traduction en schéma relationnel.
    pairs:
      - left: Un genre contient plusieurs livres, un livre a un seul genre
        right: Clé étrangère dans `livres`
      - left: Un client s'inscrit à plusieurs événements, un événement a plusieurs inscrits
        right: Table d'association
      - left: La date d'inscription d'un client à un événement
        right: Colonne de la table d'association
    explanation: L'association 1-N se traduit par une clé étrangère côté « N » ; l'association N-N par une table dédiée, qui porte aussi les attributs de l'association.
    difficulty: moyen
  - type: single
    prompt: "Une colonne `tags` contient `policier, anglais, classique`. Quelle forme normale est violée ?"
    choices:
      - text: 1NF
        correct: true
      - text: 2NF
      - text: 3NF
    explanation: Plusieurs valeurs dans une même cellule violent la première forme normale (valeurs atomiques).
    difficulty: facile
  - type: single
    prompt: "Dans `lignes(commande_id, livre_id, quantite, prix_livre)` de clé `(commande_id, livre_id)`, que viole `prix_livre` ?"
    choices:
      - text: 1NF
      - text: 2NF, car il ne dépend que de `livre_id`
        correct: true
      - text: Rien, c'est correct
    explanation: "`livre_id → prix_livre` : dépendance partielle d'une clé composée, donc violation de la 2NF. (Dans la pratique, on garde parfois le prix à l'instant de la commande, volontairement : c'est alors une autre donnée.)"
    difficulty: difficile
  - type: ordering
    prompt: Dans quel ordre insérer ces lignes pour respecter les clés étrangères ?
    items:
      - Le client
      - La commande
      - Les lignes de commande
    explanation: "Une ligne ne peut référencer qu'une ligne existante : on crée d'abord ce qui est référencé (client), puis ce qui le référence (commande), puis ses lignes."
    difficulty: moyen
  - type: multiple
    prompt: "Quelles règles métier sont correctement exprimées par une contrainte ?"
    choices:
      - text: "Le prix ne peut pas être négatif : `CHECK (prix_cents >= 0)`"
        correct: true
      - text: "L'e-mail d'un client est unique : `UNIQUE`"
        correct: true
      - text: "Le stock vaut 0 par défaut : `DEFAULT 0`"
        correct: true
      - text: "Un livre a au plus 3 auteurs : `UNIQUE (livre_id)`"
    explanation: "Les trois premières sont des usages standards. `UNIQUE (livre_id)` limiterait à **un** auteur par livre, pas à trois : une règle de ce type demanderait un déclencheur ou un contrôle applicatif."
    difficulty: difficile
````
