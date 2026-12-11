---
title: Analyse de risques simple
summary: Identifier, évaluer et traiter les risques avec une grille vraisemblance × impact.
duration: 30
kind: lesson
---

Votre budget sécurité est limité, et la liste des problèmes possibles est infinie : faut-il d'abord former les salariés, remplacer le pare-feu, ou acheter un coffre-fort pour les sauvegardes ? Sans méthode, on décide au hasard, ou sous le coup de l'émotion après le dernier incident médiatisé. L'analyse de risques sert à **prioriser**.

Dans cette leçon, vous saurez :

- dérouler une démarche d'analyse de risques en cinq étapes ;
- évaluer la gravité et la vraisemblance d'un scénario ;
- choisir un traitement (réduire, éviter, transférer, accepter) ;
- calculer et classer des risques avec un petit programme.

## Une démarche en cinq étapes

Les méthodes officielles (EBIOS Risk Manager en France, ISO 27005 à l'international) sont détaillées, mais elles suivent toutes la même logique, que l'on peut appliquer à petite échelle.

1. **Établir le contexte** : quelle organisation, quels objectifs, quelles contraintes légales ?
2. **Identifier** les actifs essentiels, les menaces et les vulnérabilités, et formuler des **scénarios de risque** (« un rançongiciel chiffre le serveur de fichiers »).
3. **Estimer** chaque scénario : vraisemblance et impact.
4. **Traiter** les risques jugés inacceptables.
5. **Suivre** : réévaluer régulièrement, car les menaces et l'organisation changent.

```mermaid
%% caption: Le cycle de l'analyse de risques
flowchart LR
  A[1 Contexte] --> B[2 Identification des scénarios]
  B --> C[3 Estimation]
  C --> D[4 Traitement]
  D --> E[5 Suivi et réévaluation]
  E --> B
```

:::definition Scénario de risque
Une histoire courte et précise qui relie une source de menace, une vulnérabilité exploitée, un actif et un impact. Plus il est concret, plus il est facile à évaluer et à traiter.
:::

## Estimer : vraisemblance et impact

On note chaque scénario sur deux échelles de 1 à 4.

| Niveau | Vraisemblance | Impact |
| --- | --- | --- |
| 1 | Très improbable | Gêne mineure |
| 2 | Possible | Perturbation limitée, quelques jours de gêne |
| 3 | Probable | Perte financière importante, atteinte à l'image |
| 4 | Quasi certain | Arrêt d'activité, sanction lourde, mise en danger de personnes |

Le **niveau de risque** est le produit des deux : de 1 à 16. On définit des seuils, par exemple : 1 à 4 risque faible, 5 à 8 moyen, 9 à 16 élevé. Les seuils dépendent de l'organisation ; l'important est qu'ils soient **définis avant** l'évaluation.

:::tip Impact avant technique
Pour estimer l'impact, parlez le langage de l'activité (heures d'arrêt, euros perdus, clients touchés), pas celui de la technique. C'est ce qui permet à la direction de décider.
:::

Voici un petit programme qui calcule ce niveau. Modifiez les valeurs et relancez.

```python run
def niveau(vraisemblance: int, impact: int) -> tuple[int, str]:
    score = vraisemblance * impact
    if score <= 4:
        etiquette = "faible"
    elif score <= 8:
        etiquette = "moyen"
    else:
        etiquette = "élevé"
    return score, etiquette

scenarios = {
    "Rançongiciel sur le serveur de fichiers": (3, 4),
    "Perte d'un ordinateur portable non chiffré": (3, 2),
    "Panne de climatisation de la salle serveur": (2, 3),
}

for nom, (v, i) in scenarios.items():
    score, etiquette = niveau(v, i)
    print(f"{score:>2} {etiquette:<7} {nom}")
```

## Traiter les risques

Une fois les risques estimés, quatre options s'offrent à vous.

| Option | Principe | Exemple |
| --- | --- | --- |
| **Réduire** | Ajouter des mesures qui diminuent vraisemblance ou impact | MFA, sauvegardes, formation |
| **Éviter** | Supprimer l'activité ou la source du risque | Arrêter d'exposer un service obsolète sur Internet |
| **Transférer** | Faire porter tout ou partie du risque par un tiers | Assurance cyber, hébergement chez un prestataire spécialisé |
| **Accepter** | Décider en connaissance de cause de ne rien faire | Risque faible dont le traitement coûte plus cher que l'impact |

Après traitement subsiste un **risque résiduel**. Il doit être **formellement accepté** par la direction, pas seulement par l'équipe technique : c'est elle qui engage l'organisation.

:::warning L'acceptation n'est pas l'oubli
Accepter un risque suppose de l'avoir identifié, évalué et documenté. Ignorer un risque parce qu'on ne l'a pas vu n'est pas une acceptation : c'est un angle mort.
:::

## Un exemple complet : l'agence de voyages

Une agence de cinq personnes stocke les passeports de ses clients sur un serveur local. Deux scénarios :

- **S1** : un courriel piégé installe un rançongiciel, les sauvegardes sont sur un disque toujours branché. Vraisemblance 3, impact 4, soit **12 (élevé)**. Traitement : sauvegarde hors ligne, MFA sur la messagerie, formation. Risque résiduel : vraisemblance 2, impact 2, soit 4 (faible).
- **S2** : un salarié emporte un portable non chiffré qui est volé. Vraisemblance 2, impact 3, soit **6 (moyen)**. Traitement : chiffrement du disque. Risque résiduel faible.

La priorité est claire : S1 d'abord. Remarquez que **chaque traitement agit sur un facteur** : la sauvegarde réduit l'impact (on récupère les données), la formation réduit la vraisemblance.

À vous d'écrire la fonction qui classe les risques.

```exercise
title: Classer les scénarios par niveau de risque
language: python
instructions: |-
  Écrivez `classer(scenarios)` qui reçoit une liste de tuples `(nom, vraisemblance, impact)` et renvoie la liste des **noms**, du risque le plus élevé au plus faible (le niveau est `vraisemblance * impact`).

  En cas d'égalité de niveau, conservez l'ordre d'origine.

  Exemple : `classer([("A", 1, 2), ("B", 3, 3)])` renvoie `["B", "A"]`.
starter: |-
  def classer(scenarios):
      # À compléter : trier par niveau décroissant et renvoyer les noms
      return []
solution: |-
  def classer(scenarios):
      tries = sorted(scenarios, key=lambda s: s[1] * s[2], reverse=True)
      return [nom for nom, _, _ in tries]
tests: |-
  assert classer([("A", 1, 2), ("B", 3, 3)]) == ["B", "A"]
  assert classer([]) == []
  assert classer([("X", 2, 2), ("Y", 1, 4), ("Z", 4, 1)]) == ["X", "Y", "Z"]
  assert classer([("P", 4, 4), ("Q", 1, 1), ("R", 3, 2)]) == ["P", "R", "Q"]
hints:
  - La fonction `sorted` accepte un paramètre `key` et un paramètre `reverse`.
  - La clé de tri est le produit du deuxième et du troisième élément du tuple.
  - Le tri de Python est stable, donc l'ordre initial est conservé en cas d'égalité.
```

```match
title: Traitement du risque
pairs:
  - [Souscrire une assurance cyber, Transférer]
  - [Ajouter la double authentification, Réduire]
  - [Fermer un service obsolète exposé sur Internet, Éviter]
  - [Documenter et valider un risque faible sans traitement, Accepter]
```

```fill
title: Compléter la formule
instructions: Complétez avec les termes du cours.
text: |-
  Le niveau de risque est le produit de la {{vraisemblance}} par l'{{impact}}.
  Ce qui subsiste après traitement est le risque {{résiduel|residuel}}.
```

## Quiz de fin de leçon

```quiz
title: Quiz — analyse de risques
kind: practice
settings:
  feedback: immediate
questions:
  - type: numeric
    prompt: Un scénario a une vraisemblance de 3 et un impact de 4. Quel est son niveau de risque avec la formule du cours ?
    answer: 12
    tolerance: 0
    explanation: 3 × 4 = 12, ce qui correspond à un risque élevé avec les seuils de la leçon.
    difficulty: facile
  - type: single
    prompt: Une entreprise souscrit une assurance couvrant les pertes liées à un incident. Quelle option de traitement est-ce ?
    choices:
      - text: Réduire
      - text: Éviter
      - text: Transférer
        correct: true
      - text: Accepter
        feedback: Accepter signifie ne rien faire ; ici, une partie du coût est portée par un assureur.
    explanation: L'assurance transfère la charge financière à un tiers. Elle ne réduit pas la probabilité de l'incident.
    difficulty: moyen
  - type: ordering
    prompt: Remettez les étapes de la démarche dans l'ordre.
    items:
      - Établir le contexte
      - Identifier les scénarios de risque
      - Estimer vraisemblance et impact
      - Traiter les risques inacceptables
      - Suivre et réévaluer
    explanation: On ne peut pas estimer avant d'avoir identifié, ni traiter avant d'avoir estimé. Le suivi reboucle sur l'identification.
    difficulty: moyen
  - type: truefalse
    prompt: Le risque résiduel après traitement peut être accepté par l'équipe technique sans en référer à la direction.
    answer: false
    explanation: C'est à la direction, qui engage l'organisation, d'accepter formellement le risque résiduel.
    difficulty: difficile
  - type: multiple
    prompt: Quels éléments permettent de réduire la vraisemblance d'un scénario d'hameçonnage ?
    choices:
      - text: Former les salariés
        correct: true
      - text: Filtrer les courriels frauduleux
        correct: true
      - text: Multiplier les sauvegardes
        feedback: Les sauvegardes réduisent l'impact d'une perte de données, pas la probabilité du clic.
      - text: Mettre en place un processus de signalement
        correct: true
    explanation: Formation, filtrage et signalement agissent sur la vraisemblance. Les sauvegardes agissent sur l'impact.
    difficulty: difficile
```

:::remember À retenir
- Un scénario de risque est concret : menace, vulnérabilité, actif, impact.
- Niveau de risque = vraisemblance × impact, avec des seuils définis à l'avance.
- Quatre traitements : réduire, éviter, transférer, accepter ; le risque résiduel est accepté par la direction.
- L'analyse est un **cycle** : on la refait quand le contexte change.

Vérifiez maintenant vos acquis du module avec le quiz suivant, avant de plonger dans la cryptographie et l'authentification.
:::
