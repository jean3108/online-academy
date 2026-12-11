---
title: Quiz du module 2
summary: Agrégats, regroupements, jointures et sous-requêtes.
duration: 25
kind: quiz
---

Ce quiz porte sur le module 2 : résumer et croiser les données. Pour les questions de calcul, vous pouvez recopier la requête dans un bac à sable des leçons précédentes.

````quiz
id: quiz-module-2
title: Quiz — Résumer et croiser les données
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: numeric
    prompt: Combien de lignes renvoie `SELECT genre_id, COUNT(*) FROM livres GROUP BY genre_id` ? (Les livres appartiennent aux genres 1, 2, 3, 4 et 5.)
    answer: 5
    explanation: "`GROUP BY` renvoie une ligne par valeur distincte de `genre_id`."
    difficulty: facile
  - type: single
    prompt: Vous voulez garder les auteurs ayant publié au moins 3 livres. Quelle clause convient ?
    choices:
      - text: "`WHERE COUNT(*) >= 3`"
      - text: "`HAVING COUNT(*) >= 3`"
        correct: true
      - text: "`ORDER BY COUNT(*) >= 3`"
    explanation: "Un filtre sur un agrégat s'écrit dans `HAVING`, après le regroupement. `WHERE` est évalué avant que les groupes n'existent."
    difficulty: facile
  - type: truefalse
    prompt: "`COUNT(*)` et `COUNT(annee)` renvoient toujours le même nombre."
    answer: false
    explanation: "`COUNT(annee)` ignore les lignes où `annee` est `NULL`, `COUNT(*)` compte toutes les lignes."
    difficulty: facile
  - type: single
    prompt: |-
      Que renvoie cette requête ?

      ```sql
      SELECT c.nom
      FROM clients AS c
      LEFT JOIN commandes AS o ON o.client_id = c.id
      WHERE o.id IS NULL;
      ```
    choices:
      - text: Les clients ayant passé au moins une commande
      - text: Les clients n'ayant passé aucune commande
        correct: true
      - text: Toutes les commandes sans client
    explanation: "Après un `LEFT JOIN`, `o.id` est `NULL` uniquement pour les clients sans correspondance. C'est l'anti-jointure. Les commandes sans client sont impossibles ici, car `client_id` est obligatoire."
    difficulty: moyen
  - type: numeric
    prompt: Quelle est la somme de la colonne `quantite` de `lignes_commande` ? (17 lignes, avec des quantités de 1 ou 2.)
    answer: 20
    explanation: 14 lignes de quantité 1 et 3 lignes de quantité 2 (commande 1 pour L'Étranger, commande 5 pour Le Crime de l'Orient-Express, commande 9 pour Fondation) donnent 14 + 6 = 20.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque besoin à la requête adaptée.
    pairs:
      - left: Lister uniquement les livres ayant un auteur
        right: INNER JOIN
      - left: Lister tous les clients, même sans commande
        right: LEFT JOIN
      - left: Compter les livres par genre
        right: GROUP BY
      - left: Comparer un prix à la moyenne du catalogue
        right: Sous-requête scalaire
    explanation: Chaque besoin correspond à un outil précis du module.
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre logique d'exécution les étapes d'une requête avec regroupement.
    items:
      - FROM / JOIN
      - WHERE
      - GROUP BY
      - HAVING
      - SELECT
      - ORDER BY
      - LIMIT
    explanation: Les lignes sont d'abord reliées et filtrées, puis regroupées, les groupes sont filtrés, les colonnes calculées, le résultat trié, et enfin tronqué.
    difficulty: moyen
  - type: multiple
    prompt: Lesquelles de ces requêtes renvoient correctement les clients qui n'ont jamais commandé ?
    choices:
      - text: "`SELECT nom FROM clients c LEFT JOIN commandes o ON o.client_id = c.id WHERE o.id IS NULL`"
        correct: true
      - text: "`SELECT nom FROM clients c WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client_id = c.id)`"
        correct: true
      - text: "`SELECT nom FROM clients c JOIN commandes o ON o.client_id = c.id WHERE o.id IS NULL`"
      - text: "`SELECT nom FROM clients WHERE id NOT IN (SELECT client_id FROM commandes)`"
        correct: true
    explanation: "La troisième utilise un `INNER JOIN` : il ne reste que des clients qui ont une commande, `o.id IS NULL` n'est jamais vrai. La quatrième est correcte ici car `commandes.client_id` est obligatoire (`NOT NULL`) : aucun `NULL` ne vient piéger le `NOT IN`."
    difficulty: difficile
  - type: single
    prompt: "Vous voulez afficher les 15 livres avec leur auteur, y compris le livre sans auteur. Quelle jointure ?"
    choices:
      - text: "`livres INNER JOIN auteurs`"
      - text: "`livres LEFT JOIN auteurs`"
        correct: true
      - text: "`auteurs LEFT JOIN livres`"
    explanation: "Il faut conserver toutes les lignes de `livres` : `livres` doit être la table de gauche d'un `LEFT JOIN`. Le dernier choix conserverait tous les auteurs (y compris celle sans livre) mais perdrait le livre sans auteur."
    difficulty: moyen
  - type: numeric
    prompt: Combien de lignes renvoie `SELECT * FROM livres INNER JOIN auteurs ON auteurs.id = livres.auteur_id` ?
    answer: 14
    explanation: Chacun des 15 livres a au plus un auteur ; « Contes populaires » n'en a pas (`NULL`), il est écarté. Il reste 14 lignes.
    difficulty: moyen
  - type: single
    prompt: Une sous-requête est dite « corrélée » quand…
    choices:
      - text: elle renvoie une seule valeur
      - text: elle utilise une colonne de la requête externe
        correct: true
      - text: elle est placée dans la clause `FROM`
    explanation: "La corrélation désigne la dépendance à la ligne courante de la requête externe (par exemple `WHERE l.auteur_id = a.id`). Renvoyer une seule valeur, c'est une sous-requête scalaire."
    difficulty: moyen
````
