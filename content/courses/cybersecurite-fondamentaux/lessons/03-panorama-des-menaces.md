---
title: Panorama des menaces
summary: Hameçonnage, rançongiciel, ingénierie sociale, déni de service — comment ils fonctionnent et comment s'en protéger.
duration: 30
kind: lesson
---

Vous recevez un courriel de votre « service informatique » : votre mot de passe expire dans deux heures, cliquez ici pour le renouveler. Le logo est correct, la mise en page aussi. Pourtant, c'est un piège. Les attaques les plus fréquentes ne reposent pas sur des prouesses techniques, mais sur la **psychologie** : urgence, peur, curiosité, confiance.

Dans cette leçon, vous saurez :

- expliquer le principe des quatre grandes familles d'attaques actuelles ;
- repérer les signes d'un message frauduleux ;
- associer chaque menace à des parades adaptées ;
- vérifier par programme si un lien appartient bien à un domaine attendu.

:::info Une approche défensive
Nous décrivons ici le **principe** des attaques pour apprendre à les reconnaître et à s'en protéger. Aucun outil ni procédé opérationnel n'est fourni.
:::

## L'ingénierie sociale : attaquer l'humain

L'**ingénierie sociale** consiste à manipuler une personne pour qu'elle réalise une action (donner un mot de passe, ouvrir un fichier, virer de l'argent) ou divulgue une information. Elle exploite des ressorts émotionnels : l'**urgence** (« avant 17 h »), l'**autorité** (« le directeur général vous demande »), la **peur** (« votre compte sera bloqué »), la **curiosité** ou l'**appât du gain**.

Formes courantes : appel d'un faux technicien, **fraude au président** (faux ordre de virement présenté comme émanant d'un dirigeant), faux fournisseur qui change son IBAN, intrus qui suit un salarié dans les locaux (*tailgating*).

La parade principale est organisationnelle : une **procédure de vérification** par un second canal. Un changement d'IBAN se confirme par un appel à un numéro connu, jamais à celui indiqué dans le message.

## L'hameçonnage (phishing)

L'**hameçonnage** est une forme d'ingénierie sociale par message (courriel, SMS, messagerie) qui incite à cliquer sur un lien vers un faux site, ou à ouvrir une pièce jointe piégée. Le faux site imite un service connu pour **voler des identifiants**. Quand le message est ciblé sur une personne précise, on parle d'**hameçonnage ciblé** (*spear phishing*).

Signes d'alerte :

- une urgence ou une menace, et un ton inhabituel ;
- une adresse d'expéditeur qui ressemble à l'originale sans l'être (`support@banque-secure.example` au lieu du domaine officiel) ;
- un lien dont le **domaine réel** diffère du texte affiché ;
- une pièce jointe inattendue (archive, document avec macros) ;
- une demande d'informations sensibles par courriel.

```mermaid
%% caption: Déroulé d'une campagne d'hameçonnage et points où l'on peut l'arrêter
flowchart LR
  A[Message reçu] --> B{Lien ou pièce jointe ?}
  B -->|Vérification du domaine| C[Signalement]
  B -->|Clic| D[Faux site]
  D --> E{Authentification forte ?}
  E -->|Oui, MFA| F[Identifiants seuls inutilisables]
  E -->|Non| G[Compte compromis]
```

Le point clé : un mot de passe volé ne suffit plus si le compte est protégé par une **authentification multifacteur** (nous y reviendrons). C'est pourquoi on combine sensibilisation, filtrage des messages et authentification forte.

Voici une vérification simple et très utile : le lien pointe-t-il vraiment vers le domaine attendu ? Complétez la fonction.

```exercise
title: Ce lien est-il légitime ?
language: python
instructions: |-
  Écrivez `hote_legitime(url, domaine)` qui renvoie `True` si le **nom d'hôte** de l'URL est exactement `domaine` ou l'un de ses sous-domaines, sinon `False`.

  Exemples : `hote_legitime("https://www.exemple.fr/accueil", "exemple.fr")` renvoie `True`, mais `hote_legitime("https://exemple.fr.pirate.example/", "exemple.fr")` renvoie `False`.

  Utilisez `urllib.parse.urlparse(url).hostname`, qui ignore la partie `utilisateur@` d'une URL.
starter: |-
  from urllib.parse import urlparse

  def hote_legitime(url, domaine):
      # À compléter : comparer le nom d'hôte au domaine attendu
      pass
solution: |-
  from urllib.parse import urlparse

  def hote_legitime(url, domaine):
      hote = urlparse(url).hostname or ""
      return hote == domaine or hote.endswith("." + domaine)
tests: |-
  assert hote_legitime("https://exemple.fr/login", "exemple.fr") is True
  assert hote_legitime("https://www.exemple.fr/accueil", "exemple.fr") is True
  assert hote_legitime("https://exemple.fr.pirate.example/", "exemple.fr") is False
  assert hote_legitime("https://exemple.fr@pirate.example/", "exemple.fr") is False
  assert hote_legitime("https://monexemple.fr/", "exemple.fr") is False
hints:
  - Le nom d'hôte est la partie entre `//` et le premier `/`, sans l'éventuel `utilisateur@`.
  - Un sous-domaine légitime se termine par un point suivi du domaine.
  - Attention à `monexemple.fr` qui se termine par `exemple.fr` sans être un sous-domaine.
```

## Le rançongiciel

Un **rançongiciel** (*ransomware*) chiffre les fichiers de la victime et réclame une rançon contre la clé de déchiffrement. Aujourd'hui, la plupart des groupes pratiquent la **double extorsion** : ils volent aussi les données et menacent de les publier. Payer ne garantit ni la restitution des données ni leur non-divulgation, et finance la criminalité.

Les portes d'entrée habituelles : un courriel piégé, un service exposé sur Internet non mis à jour (accès distant, VPN), des identifiants volés réutilisés. Une fois dedans, l'attaquant se déplace dans le réseau, élève ses privilèges, détruit ou chiffre les sauvegardes accessibles, puis déclenche le chiffrement, souvent un week-end.

Parades essentielles :

- **sauvegardes hors ligne, testées** (règle 3-2-1 vue plus loin) ;
- mises à jour rapides, en particulier des équipements exposés ;
- MFA sur tous les accès distants ;
- **segmentation** du réseau et comptes à privilèges limités ;
- supervision et **plan de réponse** connu à l'avance.

:::warning Ne payez pas dans la précipitation
En cas d'attaque, déconnectez les machines du réseau (sans les éteindre si possible, pour conserver des traces), prévenez votre responsable sécurité, déposez plainte et contactez les dispositifs d'aide. Nous détaillerons la réponse à incident plus loin.
:::

## Le déni de service (DoS / DDoS)

Un **déni de service** vise la disponibilité : il submerge un service de requêtes, ou épuise une de ses ressources, jusqu'à le rendre inutilisable. Lorsque les requêtes proviennent de milliers de machines compromises, on parle de **déni de service distribué** (DDoS).

Il ne vole rien, mais coûte cher : une boutique indisponible un jour de soldes perd du chiffre d'affaires. Il sert aussi parfois de diversion pendant qu'une autre attaque a lieu.

Parades : services de **filtrage anti-DDoS** chez l'hébergeur ou un réseau de diffusion de contenu, limitation du débit (*rate limiting*), dimensionnement élastique, architecture redondante, plan de communication de crise.

## Autres menaces à connaître

| Menace | Principe | Idée de parade |
| --- | --- | --- |
| Logiciel malveillant (*malware*) | Programme hostile : virus, cheval de Troie, espiogiciel | Mises à jour, EDR, moindre privilège |
| Exploitation de vulnérabilité | Faille d'un logiciel exposée | Correctifs rapides, réduction de la surface d'attaque |
| Attaque de la chaîne d'approvisionnement | Compromission d'un fournisseur ou d'une dépendance | Contrôle des fournisseurs, vérification des composants |
| Vol d'identifiants (*credential stuffing*) | Essai de mots de passe volés sur d'autres services | Mot de passe unique par service, MFA |
| Menace interne | Erreur ou malveillance d'un utilisateur autorisé | Moindre privilège, journalisation |

```match
title: Menace et parade principale
pairs:
  - [Fraude au faux virement, Vérification par un second canal]
  - [Rançongiciel, Sauvegardes hors ligne testées]
  - [Hameçonnage d'identifiants, Authentification multifacteur]
  - [Déni de service distribué, Filtrage anti-DDoS et limitation de débit]
```

```flashcards
title: Vocabulaire des menaces
cards:
  - front: Ingénierie sociale
    back: Manipulation d'une personne pour obtenir une action ou une information.
  - front: Hameçonnage
    back: Message frauduleux qui incite à cliquer ou à fournir des informations, souvent pour voler des identifiants.
  - front: Double extorsion
    back: Rançongiciel qui chiffre les données et menace en plus de publier celles qui ont été volées.
  - front: DDoS
    back: Déni de service distribué, saturation d'un service par de nombreuses machines à la fois.
  - front: Fraude au président
    back: Faux ordre de virement présenté comme venant d'un dirigeant.
  - front: Chaîne d'approvisionnement
    back: Ensemble des fournisseurs et composants dont dépend un système, qui peut être compromis.
```

## Quiz de fin de leçon

```quiz
title: Quiz — panorama des menaces
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Un comptable reçoit un courriel de la « direction » demandant un virement urgent et confidentiel. Quelle est la meilleure réaction ?
    choices:
      - text: Exécuter le virement, car l'adresse affichée ressemble à celle du dirigeant
      - text: Répondre au courriel pour demander confirmation
        feedback: Répondre au même canal revient à interroger l'attaquant s'il contrôle l'adresse.
      - text: Vérifier par un autre canal (appel à un numéro connu) avant toute action
        correct: true
      - text: Transférer le message à ses collègues pour avis
    explanation: Une vérification par un second canal est la parade standard contre la fraude au président. Répondre au même message ne prouve rien.
    difficulty: facile
  - type: multiple
    prompt: Quelles mesures réduisent l'impact d'un rançongiciel ?
    choices:
      - text: Des sauvegardes hors ligne et testées
        correct: true
      - text: La segmentation du réseau
        correct: true
      - text: Payer rapidement pour récupérer les données
        feedback: Le paiement ne garantit rien et encourage les attaquants.
      - text: Des mises à jour rapides des services exposés
        correct: true
    explanation: Sauvegardes, segmentation et correctifs limitent l'entrée et l'étendue de l'attaque. Le paiement n'est jamais une mesure de sécurité.
    difficulty: moyen
  - type: truefalse
    prompt: Un déni de service distribué vise principalement à voler des données confidentielles.
    answer: false
    explanation: Il vise la disponibilité. Le vol de données relève d'autres attaques, même si un DDoS peut servir de diversion.
    difficulty: facile
  - type: single
    prompt: Dans le lien `https://banque.fr@compte-verif.example/login`, quel est le véritable domaine visité ?
    choices:
      - text: banque.fr
        feedback: Ce qui précède le `@` est un nom d'utilisateur, pas le serveur.
      - text: compte-verif.example
        correct: true
      - text: login
      - text: https
    explanation: Dans une URL, ce qui précède `@` est un identifiant ; l'hôte réel est ce qui suit. C'est une astuce classique d'hameçonnage.
    difficulty: moyen
```

:::remember À retenir
- Les attaques les plus fréquentes visent l'humain : **urgence, autorité, peur**.
- L'hameçonnage se combat par la vigilance, le filtrage **et** l'authentification multifacteur.
- Le rançongiciel se combat par les sauvegardes hors ligne, les correctifs et la segmentation.
- Le déni de service attaque la disponibilité ; on y répond par le filtrage et la redondance.

Comment décider quelles menaces traiter en premier ? C'est l'objet de la leçon suivante : l'analyse de risques.
:::
