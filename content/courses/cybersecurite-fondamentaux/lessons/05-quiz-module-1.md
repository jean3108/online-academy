---
title: Quiz du module 1 — enjeux et menaces
summary: Vérifiez votre maîtrise du vocabulaire, des critères DICP, des menaces et de l'analyse de risques.
duration: 15
kind: quiz
---

Ce quiz couvre les quatre leçons du module : vocabulaire, critères DICP, menaces et analyse de risques. Il faut 70 % pour valider. Reprenez les leçons concernées si une notion reste floue.

```quiz
id: quiz-module-1
title: Quiz du module 1
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Un employé laisse son mot de passe sur un papier collé sous son clavier. De quoi s'agit-il ?
    choices:
      - text: D'une menace
      - text: D'une vulnérabilité
        correct: true
      - text: D'un actif
      - text: D'une mesure de sécurité
    explanation: C'est une faiblesse exploitable (par un visiteur, un collègue). La menace serait la personne qui s'en servirait.
    difficulty: facile
  - type: truefalse
    prompt: On peut supprimer complètement tout risque en investissant suffisamment dans la sécurité.
    answer: false
    explanation: Un risque résiduel subsiste toujours ; on vise un niveau acceptable au regard de la valeur protégée.
    difficulty: facile
  - type: matching
    prompt: Associez chaque critère à la mesure qui le protège principalement.
    pairs:
      - left: Disponibilité
        right: Redondance et sauvegardes
      - left: Intégrité
        right: Empreintes et contrôle des modifications
      - left: Confidentialité
        right: Chiffrement et contrôle d'accès
      - left: Preuve
        right: Journaux horodatés et protégés
    explanation: Chaque critère DICP a ses mesures privilégiées, même si beaucoup se complètent.
    difficulty: moyen
  - type: single
    prompt: Un site de vente est rendu inaccessible par une avalanche de requêtes venant de milliers d'ordinateurs. Quel critère est visé en premier ?
    choices:
      - text: Confidentialité
      - text: Intégrité
      - text: Disponibilité
        correct: true
      - text: Preuve
    explanation: Un déni de service distribué vise l'accès au service, donc la disponibilité.
    difficulty: facile
  - type: single
    prompt: Un fournisseur vous demande par courriel de modifier son IBAN pour les prochains paiements. Quelle est la bonne pratique ?
    choices:
      - text: Mettre à jour l'IBAN et répondre pour confirmer
      - text: Appeler le fournisseur sur un numéro déjà connu avant de modifier quoi que ce soit
        correct: true
      - text: Demander au fournisseur de renvoyer le message
      - text: Attendre le prochain paiement pour voir si la réclamation se répète
    explanation: Une vérification par un second canal fiable contre la fraude au faux fournisseur. Répondre au même message ne prouve rien.
    difficulty: moyen
  - type: multiple
    prompt: Quels indices peuvent signaler un courriel d'hameçonnage ?
    choices:
      - text: Un ton d'urgence et une menace de blocage de compte
        correct: true
      - text: Un lien dont le domaine réel diffère du texte affiché
        correct: true
      - text: Une signature automatique de l'entreprise avec ses mentions légales
        feedback: Une signature se copie très facilement ; elle ne prouve rien.
      - text: Un expéditeur dont le domaine ressemble à l'original sans être identique
        correct: true
    explanation: Urgence, liens trompeurs et domaines approchants sont les signes classiques. Une signature n'est pas un gage d'authenticité.
    difficulty: moyen
  - type: numeric
    prompt: Un scénario a une vraisemblance de 2 et un impact de 4. Quel est son niveau de risque (vraisemblance × impact) ?
    answer: 8
    tolerance: 0
    explanation: 2 × 4 = 8, soit un risque moyen avec les seuils du cours (5 à 8).
    difficulty: facile
  - type: single
    prompt: Une entreprise cesse d'exposer sur Internet un ancien service d'administration qu'elle n'utilise plus. Quelle option de traitement est-ce ?
    choices:
      - text: Réduire
      - text: Éviter
        correct: true
      - text: Transférer
      - text: Accepter
    explanation: En supprimant la source du risque, on l'évite. Réduire consisterait à ajouter des protections tout en conservant le service.
    difficulty: moyen
  - type: ordering
    prompt: Classez ces étapes d'une attaque par rançongiciel, de la première à la dernière.
    items:
      - Réception d'un courriel piégé
      - Exécution du code malveillant
      - Déplacement dans le réseau et élévation de privilèges
      - Chiffrement des données
      - Demande de rançon
    explanation: L'entrée précède l'exécution, puis la propagation, le chiffrement et enfin la demande de rançon.
    difficulty: difficile
  - type: short
    prompt: Comment appelle-t-on le risque qui subsiste après la mise en place des mesures de sécurité ?
    answers:
      - risque résiduel
      - résiduel
      - residuel
      - risque residuel
    placeholder: Deux mots
    explanation: Le risque résiduel doit être formellement accepté par la direction.
    difficulty: moyen
```
