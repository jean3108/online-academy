---
title: Enjeux et vocabulaire de la cybersécurité
summary: Distinguer actif, menace, vulnérabilité, risque et mesure de sécurité.
duration: 25
kind: lesson
preview: true
---

Un lundi matin, une PME de menuiserie ne peut plus ouvrir ses fichiers : tous portent l'extension `.locked` et une note réclame une rançon. Le réseau fonctionne, les ordinateurs s'allument, et pourtant l'entreprise est à l'arrêt. Qui est responsable ? Qu'est-ce qui a été attaqué, par quel moyen, et qu'aurait-on pu faire avant ? Pour répondre, il faut un vocabulaire précis, que cette leçon pose.

À la fin de cette leçon, vous saurez :

- définir les mots **actif**, **menace**, **vulnérabilité**, **risque** et **mesure de sécurité** ;
- relier ces notions dans un scénario d'incident réel ;
- distinguer sécurité de l'information et cybersécurité ;
- identifier les grandes catégories d'acteurs, côté attaque comme côté défense.

## Pourquoi la cybersécurité nous concerne tous

Presque toute activité repose aujourd'hui sur un système d'information : facturation, messagerie, machines de production, dossiers de santé, site de vente en ligne. Quand il s'arrête, l'activité s'arrête. Les attaques ne visent d'ailleurs pas seulement les grandes entreprises : les petites structures sont des cibles faciles, car leurs protections sont plus modestes, et les attaquants fonctionnent souvent de manière **opportuniste**, en balayant Internet à la recherche de n'importe quel système mal protégé.

La sécurité n'est donc pas qu'une affaire de spécialistes. Un utilisateur qui clique sur une pièce jointe, un développeur qui laisse un mot de passe dans son code, un administrateur qui oublie une mise à jour : chacun est un maillon de la chaîne. Une chaîne est aussi solide que son maillon le plus faible.

:::definition Système d'information (SI)
L'ensemble des ressources qui collectent, stockent, traitent et diffusent l'information d'une organisation : matériels, logiciels, réseaux, données, mais aussi les personnes et les procédures.
:::

## Le vocabulaire de base

Cinq mots reviennent partout. Il est important de ne pas les confondre, car ils décrivent des choses différentes.

| Terme | Question à laquelle il répond | Exemple |
| --- | --- | --- |
| **Actif** (*asset*) | Qu'est-ce qui a de la valeur à protéger ? | La base clients, un serveur, la réputation |
| **Menace** | Qu'est-ce qui pourrait causer un dommage ? | Un groupe de rançongiciel, une erreur humaine, un incendie |
| **Vulnérabilité** | Quelle faiblesse peut être exploitée ? | Un logiciel non mis à jour, un mot de passe faible |
| **Risque** | Quelle perte probable, et avec quel impact ? | Perdre 3 jours d'activité à cause d'un chiffrement des données |
| **Mesure de sécurité** | Que fait-on pour réduire le risque ? | Sauvegardes, mises à jour, formation |

Un lien utile : une **menace** exploite une **vulnérabilité** d'un **actif**, ce qui crée un **risque**. Sans vulnérabilité, la menace n'a pas de prise ; sans menace, la vulnérabilité reste théorique ; sans actif de valeur, il n'y a rien à perdre.

```mermaid
%% caption: Les liens entre actif, menace, vulnérabilité, risque et mesure
flowchart LR
  M[Menace] -->|exploite| V[Vulnérabilité]
  V -->|affaiblit| A[Actif]
  M -.->|crée| R[Risque]
  A -.->|valeur exposée| R
  S[Mesure de sécurité] -->|réduit| V
  S -->|réduit| R
```

:::definition Risque
Un risque combine la **vraisemblance** qu'un scénario se produise et son **impact** sur l'organisation. On l'écrit souvent sous la forme `risque = vraisemblance × impact`. Un événement très probable mais sans conséquence, ou très grave mais quasi impossible, peut représenter un risque modéré.
:::

:::example Retour à la menuiserie
L'**actif** : les fichiers de devis et de plans. La **menace** : un groupe criminel qui diffuse un rançongiciel par courriel. La **vulnérabilité** : un poste Windows non mis à jour, et des sauvegardes stockées sur un disque toujours branché. Le **risque** : perte de toutes les données et trois semaines d'arrêt. Les **mesures** qui auraient réduit le risque : mises à jour, sauvegarde hors ligne, sensibilisation des salariés.
:::

```fill
title: Compléter les définitions
instructions: Complétez chaque phrase avec le bon terme (actif, menace, vulnérabilité, risque).
text: |-
  Un serveur de paie est un {{actif}} de l'entreprise.
  Une faille logicielle connue mais non corrigée est une {{vulnérabilité|vulnerabilite}}.
  Un groupe criminel qui cherche à exploiter cette faille représente une {{menace}}.
  La perte financière probable qui en résulte est le {{risque}}.
```

## Sécurité de l'information, sécurité informatique, cybersécurité

Ces trois expressions se recoupent sans être identiques.

- La **sécurité de l'information** protège l'information sous toutes ses formes, y compris le papier et la parole.
- La **sécurité des systèmes d'information** (SSI, ou sécurité informatique) protège les systèmes qui traitent cette information.
- La **cybersécurité** désigne la protection de ce qui est connecté et exposé via les réseaux : elle insiste sur les menaces venant du « cyberespace ».

Dans la pratique, les métiers et les référentiels utilisent ces termes presque indifféremment. Retenez surtout qu'il ne s'agit pas seulement de technique : la sécurité repose sur trois piliers qui se complètent.

1. **Les personnes** : sensibilisation, formation, culture de la sécurité.
2. **Les processus** : politiques, procédures, gestion des accès, gestion des incidents.
3. **La technique** : pare-feu, chiffrement, sauvegardes, supervision.

:::warning La sécurité à 100 % n'existe pas
On ne cherche pas à supprimer tous les risques, ce qui est impossible et ruineux. On cherche à les **réduire à un niveau acceptable** au regard de la valeur de ce qu'on protège. Dépenser 100 000 € pour protéger un actif qui en vaut 5 000 n'a aucun sens.
:::

## Qui attaque, qui défend ?

Les motivations des attaquants varient, et la défense dépend de ce qu'ils cherchent.

- **Criminels financiers** : rançongiciels, fraude, vol de données revendues. C'est la majorité des attaques.
- **Acteurs étatiques** : espionnage, sabotage, influence. Ils disposent de moyens importants et visent des cibles stratégiques.
- **Activistes** : défacement de sites, fuite de données pour des raisons idéologiques.
- **Menace interne** : un salarié malveillant, mais surtout, bien plus souvent, une **erreur involontaire**.
- **Curieux et amateurs** : outils trouvés en ligne, sans grande maîtrise.

Côté défense, plusieurs acteurs interviennent. En entreprise : le **RSSI** (responsable de la sécurité des systèmes d'information), les administrateurs système et réseau, les équipes d'exploitation de la sécurité (SOC), sans oublier chaque utilisateur. En France, l'**ANSSI** (Agence nationale de la sécurité des systèmes d'information) conseille et accompagne les organisations, et la **CNIL** veille à la protection des données personnelles.

:::tip Un réflexe à adopter dès maintenant
Face à n'importe quel incident, posez-vous toujours les mêmes quatre questions : quel actif est touché ? Quelle menace est en jeu ? Quelle vulnérabilité a été exploitée ? Quelle mesure aurait réduit le risque ? Ce réflexe vous servira tout au long du cours.
:::

```match
title: Associer chaque terme à sa définition
pairs:
  - [Actif, Élément qui a de la valeur pour l'organisation]
  - [Menace, Cause potentielle d'un dommage]
  - [Vulnérabilité, Faiblesse pouvant être exploitée]
  - [Risque, Combinaison de la vraisemblance et de l'impact d'un scénario]
  - [Mesure de sécurité, Action qui réduit un risque]
```

```flashcards
title: Vocabulaire de la leçon
cards:
  - front: SI
    back: Système d'information, c'est-à-dire les ressources qui traitent l'information d'une organisation.
  - front: RSSI
    back: Responsable de la sécurité des systèmes d'information, qui pilote la politique de sécurité.
  - front: ANSSI
    back: Autorité nationale française en matière de cybersécurité, qui conseille et accompagne les organisations.
  - front: Menace interne
    back: Danger provenant de l'intérieur de l'organisation, le plus souvent par erreur plutôt que par malveillance.
  - front: Risque résiduel
    back: Risque qui subsiste après la mise en place des mesures de sécurité.
  - front: Surface d'attaque
    back: Ensemble des points par lesquels un attaquant pourrait tenter d'entrer (services exposés, comptes, applications).
```

## Quiz de fin de leçon

```quiz
title: Quiz — vocabulaire de la sécurité
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Un pare-feu mal configuré laisse un service d'administration ouvert sur Internet. De quoi s'agit-il ?
    choices:
      - text: D'une menace
      - text: D'une vulnérabilité
        correct: true
      - text: D'un actif
      - text: D'un risque résiduel
        feedback: Le risque résiduel est ce qui subsiste après les mesures ; ici, on décrit une faiblesse précise.
    explanation: Une configuration défaillante est une faiblesse exploitable, donc une vulnérabilité. La menace serait l'attaquant qui s'en sert.
    difficulty: facile
  - type: truefalse
    prompt: Une vulnérabilité présente sur un système signifie forcément qu'il y a un risque élevé.
    answer: false
    explanation: Le risque dépend aussi de la vraisemblance d'une exploitation et de l'impact. Une faille sur un système isolé ne contenant rien de sensible représente un risque faible.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque exemple à la notion correspondante.
    pairs:
      - left: Le fichier clients
        right: Actif
      - left: Un groupe de rançongiciel
        right: Menace
      - left: Un système jamais mis à jour
        right: Vulnérabilité
      - left: Les sauvegardes hors ligne
        right: Mesure de sécurité
    explanation: L'actif a de la valeur, la menace est la cause potentielle de dommage, la vulnérabilité est la faiblesse, la mesure réduit le risque.
    difficulty: facile
  - type: multiple
    prompt: Parmi ces propositions, lesquelles sont des mesures de sécurité ?
    choices:
      - text: Former les salariés à repérer les courriels frauduleux
        correct: true
      - text: Installer les correctifs de sécurité
        correct: true
      - text: Désactiver les journaux pour gagner de la place
        feedback: Sans journaux, on ne détecte ni n'analyse rien. C'est l'inverse d'une mesure de sécurité.
      - text: Mettre en place des sauvegardes hors ligne
        correct: true
    explanation: Formation, correctifs et sauvegardes réduisent des risques. Supprimer les journaux affaiblit la détection et l'enquête.
    difficulty: moyen
```

:::remember À retenir
- Une **menace** exploite une **vulnérabilité** d'un **actif** et crée un **risque**.
- Le risque combine vraisemblance et impact ; il ne disparaît jamais complètement.
- La sécurité repose sur les personnes, les processus et la technique.
- L'erreur humaine est la première cause d'incidents : la sensibilisation est une mesure à part entière.

Dans la leçon suivante, vous découvrirez les quatre critères qui permettent de dire ce qui est réellement menacé : la disponibilité, l'intégrité, la confidentialité et la preuve.
:::
