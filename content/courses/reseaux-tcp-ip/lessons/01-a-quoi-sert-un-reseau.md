---
title: À quoi sert un réseau ?
summary: Découvrir les types de réseaux, leurs équipements et les deux grandeurs qui les caractérisent, le débit et la latence.
duration: 30
kind: lesson
preview: true
---

Vous envoyez une photo à un ami : elle traverse votre Wi-Fi, votre box, plusieurs opérateurs, puis la box de votre ami, sans que vous ayez rien configuré. Comment des millions de machines très différentes arrivent-elles à se comprendre ? La réponse tient en un mot : des **règles communes**, que l'on appelle des protocoles. Ce cours les explore une par une.

**Objectifs de la leçon**

- Définir ce qu'est un réseau informatique et citer ses principaux équipements.
- Distinguer LAN, WAN et Internet, ainsi que le modèle client-serveur du modèle pair-à-pair.
- Calculer un temps de transfert à partir d'un débit.

## Un réseau, c'est quoi ?

Un **réseau informatique** est un ensemble de machines (ordinateurs, téléphones, imprimantes, serveurs, objets connectés) reliées entre elles pour **échanger des données** et **partager des ressources** : un fichier, une imprimante, une connexion à Internet, une application.

Pour que deux machines communiquent, il faut quatre ingrédients :

1. un **support** physique ou radio (câble cuivre, fibre optique, ondes Wi-Fi) ;
2. des **équipements** qui relaient les données (commutateurs, routeurs) ;
3. des **adresses** qui identifient chaque machine ;
4. des **protocoles** : les règles de dialogue (qui parle en premier, dans quel format, que faire en cas d'erreur).

:::definition Protocole
Un protocole est un ensemble de règles qui définissent le format des messages échangés et le comportement attendu de chaque machine. Exemples que vous rencontrerez : Ethernet, IP, TCP, DNS, HTTP.
:::

## LAN, WAN et Internet

On classe les réseaux selon leur étendue.

| Type | Nom complet | Étendue | Exemple |
| --- | --- | --- | --- |
| LAN | *Local Area Network* | une pièce, un bâtiment, un campus | le réseau de votre domicile ou d'une salle de TP |
| WAN | *Wide Area Network* | villes, pays, continents | la liaison entre deux sites d'une entreprise |
| Internet | « réseau de réseaux » | mondiale | des milliers de réseaux interconnectés |

Internet n'est pas un réseau unique : c'est l'**interconnexion** de très nombreux réseaux indépendants, tous capables de se parler parce qu'ils utilisent la même famille de protocoles, **TCP/IP**.

Voici un petit réseau d'entreprise typique. Lisez-le de gauche à droite : chaque trait est une liaison.

```mermaid
%% caption: Un LAN d'entreprise relié à Internet par un routeur
graph LR
  PC1[PC bureau] --- SW[Commutateur]
  PC2[PC portable] --- AP[Point d'accès Wi-Fi]
  AP --- SW
  IMP[Imprimante] --- SW
  SRV[Serveur de fichiers] --- SW
  SW --- R[Routeur / box]
  R --- NET((Internet))
```

Ce schéma est une **topologie** : la manière dont les équipements sont reliés. La topologie la plus courante en entreprise est l'**étoile** : chaque machine est reliée à un équipement central (le commutateur). Si un câble tombe, une seule machine est coupée.

## Les équipements à connaître

- **Commutateur** (*switch*) : relie les machines d'un même réseau local et achemine les trames vers le bon port.
- **Routeur** : relie des réseaux différents entre eux, par exemple votre LAN et Internet.
- **Point d'accès Wi-Fi** : fait le pont entre le sans-fil et le réseau câblé.
- **Box** : équipement tout-en-un qui joue le rôle de routeur, de commutateur, de point d'accès et plus encore.
- **Serveur** : machine qui fournit un service (pages web, fichiers, messagerie).

:::tip Une règle simple à garder
Le commutateur travaille **à l'intérieur** d'un réseau, le routeur travaille **entre** les réseaux. Vous verrez dans les modules suivants pourquoi.
:::

```match
title: Associer l'équipement à son rôle
instructions: Reliez chaque équipement au rôle qui lui correspond.
pairs:
  - [Commutateur, Relie les machines d'un même réseau local]
  - [Routeur, Relie des réseaux différents]
  - [Point d'accès, Fait le pont entre le Wi-Fi et le réseau câblé]
  - [Serveur, Fournit un service à d'autres machines]
```

## Client-serveur ou pair-à-pair ?

Dans le modèle **client-serveur**, une machine (le client) demande un service à une autre machine (le serveur) qui l'attend en permanence. Quand vous ouvrez un site web, votre navigateur est le client et le serveur web répond. C'est le modèle dominant.

Dans le modèle **pair-à-pair** (*peer-to-peer*), chaque machine est à la fois cliente et serveuse. Certains logiciels de partage de fichiers ou d'appels vidéo l'utilisent.

:::example Un exemple du quotidien
Vous consultez votre messagerie : votre application (client) interroge le serveur de messagerie, qui renvoie la liste des messages. Le serveur ne vous contacte pas de lui-même sans demande, il **répond**.
:::

## Débit et latence

Deux grandeurs décrivent la qualité d'une liaison, et on les confond souvent.

- Le **débit** est la quantité de données transmises par seconde, exprimée en **bits par seconde** (b/s, Mb/s, Gb/s). Pensez à la **largeur** d'un tuyau.
- La **latence** est le délai pour qu'un message aille d'un point à un autre, en millisecondes. Pensez à la **longueur** du tuyau.

:::warning Bits ou octets ?
Les débits se donnent en **bits** par seconde (Mb/s) ; les tailles de fichiers en **octets** (Mo). Un octet = 8 bits. Un fichier de 100 Mo représente donc 800 Mbits. Oublier ce facteur 8 est l'erreur classique.
:::

Le temps de transfert idéal se calcule ainsi :

$$ t = \frac{\text{taille en octets} \times 8}{\text{débit en bits par seconde}} $$

```python run
taille_mo = 500          # un fichier de 500 Mo
debit_mbps = 100         # une liaison à 100 Mb/s

duree_s = taille_mo * 8 / debit_mbps
print(f"Transfert de {taille_mo} Mo à {debit_mbps} Mb/s : {duree_s:.0f} s")
```

Modifiez les valeurs : que se passe-t-il à 1 000 Mb/s ? En pratique, le temps réel est un peu plus long, car les en-têtes des protocoles et les pertes consomment une partie du débit.

```exercise
title: Calculer un temps de transfert
language: python
instructions: |-
  Écrivez une fonction `temps_transfert(taille_mo, debit_mbps)` qui renvoie la durée **en secondes** nécessaire pour transférer un fichier de `taille_mo` mégaoctets sur une liaison de `debit_mbps` mégabits par seconde.

  Exemple : `temps_transfert(500, 100)` renvoie `40.0`.
starter: |-
  def temps_transfert(taille_mo, debit_mbps):
      # À compléter
      pass
solution: |-
  def temps_transfert(taille_mo, debit_mbps):
      return taille_mo * 8 / debit_mbps
tests: |-
  assert temps_transfert(500, 100) == 40.0
  assert temps_transfert(1, 8) == 1.0
  assert temps_transfert(125, 1000) == 1.0
  assert temps_transfert(0, 100) == 0
hints:
  - Un octet contient 8 bits.
  - Convertissez d'abord la taille en mégabits, puis divisez par le débit.
```

```flashcards
title: Vocabulaire de la leçon
cards:
  - front: LAN
    back: Réseau local, limité à un site (domicile, bâtiment, campus).
  - front: Routeur
    back: Équipement qui relie des réseaux différents et achemine les paquets entre eux.
  - front: Débit
    back: Quantité de données transmises par seconde (en bits par seconde).
  - front: Latence
    back: Délai d'acheminement d'un message d'un point à un autre (en millisecondes).
  - front: Protocole
    back: Ensemble de règles qui définissent le format des messages et le comportement des machines.
  - front: Topologie en étoile
    back: Toutes les machines sont reliées à un équipement central, souvent un commutateur.
```

## Quiz de fin de leçon

```quiz
title: Quiz — À quoi sert un réseau ?
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quel équipement relie votre réseau local à Internet ?
    choices:
      - text: Le commutateur
        feedback: Le commutateur relie des machines au sein d'un même réseau, il ne relie pas à d'autres réseaux.
      - text: L'imprimante réseau
      - text: Le routeur
        correct: true
      - text: Le câble Ethernet
    explanation: Le routeur relie des réseaux différents. Un commutateur reste interne à un réseau local.
    difficulty: facile
  - type: truefalse
    prompt: Un fichier de 100 Mo se transfère en 1 seconde sur une liaison de 100 Mb/s.
    answer: false
    explanation: 100 Mo représentent 800 Mbits ; à 100 Mb/s il faut donc 8 secondes au minimum. Il ne faut pas oublier le facteur 8 entre octets et bits.
    difficulty: moyen
  - type: numeric
    prompt: Combien de secondes faut-il au minimum pour transférer 250 Mo sur une liaison de 200 Mb/s ?
    answer: 10
    tolerance: 0
    unit: s
    explanation: 250 × 8 = 2 000 Mbits, divisés par 200 Mb/s, donne 10 secondes.
    difficulty: moyen
  - type: multiple
    prompt: Lesquelles de ces affirmations décrivent correctement Internet ?
    choices:
      - text: C'est l'interconnexion de très nombreux réseaux indépendants
        correct: true
      - text: C'est un réseau unique géré par une seule organisation
        feedback: Internet n'a pas de propriétaire unique, c'est un assemblage de réseaux.
      - text: Les machines y communiquent grâce à la famille de protocoles TCP/IP
        correct: true
    explanation: Internet est un réseau de réseaux, unifié par TCP/IP et non par une autorité centrale.
    difficulty: facile
  - type: short
    prompt: Comment appelle-t-on l'ensemble des règles qui définissent le format des messages et le comportement des machines qui dialoguent ?
    answers:
      - protocole
      - un protocole
    placeholder: Un seul mot
    explanation: Un protocole fixe le format des messages et les réactions attendues. Ethernet, IP ou HTTP en sont des exemples.
    difficulty: facile
```

:::remember À retenir
- Un réseau relie des machines pour échanger des données et partager des ressources, grâce à des **protocoles** communs.
- Le **commutateur** travaille dans un réseau local, le **routeur** relie des réseaux entre eux, et Internet est un réseau de réseaux.
- Le **débit** se mesure en bits par seconde ; la **latence** en millisecondes. Un octet vaut 8 bits.
- Le modèle dominant est **client-serveur**.

Dans la leçon suivante, vous découvrirez comment on découpe la communication en couches, avec les modèles OSI et TCP/IP.
:::
