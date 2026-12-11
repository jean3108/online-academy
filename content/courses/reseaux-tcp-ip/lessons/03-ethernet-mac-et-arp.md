---
title: Ethernet, adresses MAC et ARP
summary: Comprendre comment deux machines d'un même réseau local se parlent, du câble au commutateur.
duration: 35
kind: lesson
---

Dans une salle de TP, vingt postes sont branchés sur le même commutateur. Quand le poste 3 envoie un message au poste 12, comment le commutateur sait-il vers quel câble l'envoyer ? Et comment le poste 3 découvre-t-il, à partir d'une adresse IP, l'adresse physique du poste 12 ? Ces deux mystères se résolvent dans la couche 2, celle d'Ethernet.

**Objectifs de la leçon**

- Décrire les champs d'une trame Ethernet et reconnaître une adresse MAC unicast, multicast ou de diffusion.
- Expliquer la différence entre un concentrateur (hub) et un commutateur (switch), et le rôle de la table d'adresses MAC.
- Décrire le dialogue ARP qui associe une adresse IP à une adresse MAC.

## Ethernet et les supports

**Ethernet** est la technologie dominante des réseaux locaux filaires. Elle définit à la fois des **supports** (couche 1) et un **format de trame** (couche 2).

| Support | Débit courant | Distance max. par segment | Usage |
| --- | --- | --- | --- |
| Paire torsadée cuivre (catégories 5e, 6, 6A) | 1 Gb/s à 10 Gb/s | 100 m | prises murales, postes de travail |
| Fibre multimode | 10 Gb/s et plus | quelques centaines de mètres | liaisons dans un bâtiment |
| Fibre monomode | 10 Gb/s et plus | plusieurs dizaines de kilomètres | liaisons entre sites, opérateurs |

Le connecteur des câbles en cuivre est le **RJ45**. La fibre transmet de la lumière : elle est insensible aux perturbations électromagnétiques et supporte de longues distances.

## La trame Ethernet et l'adresse MAC

Une **trame** Ethernet contient, dans cet ordre :

1. l'adresse MAC de **destination** (6 octets) ;
2. l'adresse MAC **source** (6 octets) ;
3. le **type** du contenu (2 octets) : `0x0800` pour IPv4, `0x0806` pour ARP, `0x86DD` pour IPv6 ;
4. les **données** (46 à 1 500 octets) ;
5. la séquence de contrôle **FCS** (4 octets) pour détecter les erreurs de transmission.

:::definition Adresse MAC
Une adresse MAC (*Media Access Control*) identifie une interface réseau sur 48 bits, écrits en 6 octets hexadécimaux : `3c:52:82:1a:b4:07`. Les 3 premiers octets désignent le constructeur (OUI), les 3 derniers sont attribués par lui. Elle n'a de sens que **dans le réseau local** : elle n'est jamais conservée au-delà d'un routeur.
:::

Trois familles d'adresses MAC existent :

- **unicast** : une seule machine destinataire ;
- **broadcast** (diffusion) : `ff:ff:ff:ff:ff:ff`, toutes les machines du réseau local ;
- **multicast** : un groupe de machines ; le **bit de poids faible du premier octet** vaut 1.

```python run
def type_mac(mac):
    octets = [int(x, 16) for x in mac.split(":")]
    if all(o == 0xFF for o in octets):
        return "broadcast"
    if octets[0] & 1:          # bit de poids faible du premier octet
        return "multicast"
    return "unicast"

for m in ["3c:52:82:1a:b4:07", "ff:ff:ff:ff:ff:ff", "01:00:5e:00:00:fb"]:
    print(m, "->", type_mac(m))
```

```exercise
title: Classer une adresse MAC
language: python
instructions: |-
  Écrivez `type_mac(mac)` qui reçoit une adresse MAC au format `aa:bb:cc:dd:ee:ff` (minuscules ou majuscules) et renvoie `"broadcast"`, `"multicast"` ou `"unicast"`.

  - `ff:ff:ff:ff:ff:ff` est la diffusion ;
  - si le bit de poids faible du premier octet vaut 1, l'adresse est multicast (la diffusion est un cas à part, testée avant) ;
  - sinon l'adresse est unicast.

  Exemple : `type_mac("33:33:00:00:00:01")` renvoie `"multicast"`.
starter: |-
  def type_mac(mac):
      # À compléter
      pass
solution: |-
  def type_mac(mac):
      octets = [int(x, 16) for x in mac.split(":")]
      if all(o == 0xFF for o in octets):
          return "broadcast"
      if octets[0] & 1:
          return "multicast"
      return "unicast"
tests: |-
  assert type_mac("ff:ff:ff:ff:ff:ff") == "broadcast"
  assert type_mac("FF:FF:FF:FF:FF:FF") == "broadcast"
  assert type_mac("01:00:5e:00:00:fb") == "multicast"
  assert type_mac("33:33:00:00:00:01") == "multicast"
  assert type_mac("3c:52:82:1a:b4:07") == "unicast"
  assert type_mac("02:00:00:00:00:01") == "unicast"
hints:
  - "`int(\"3c\", 16)` convertit un octet hexadécimal en entier."
  - "Pour tester le bit de poids faible d'un entier, utilisez `valeur & 1`."
  - Testez d'abord le cas de la diffusion, car `ff` a aussi son bit de poids faible à 1.
```

## Concentrateur et commutateur

Un **concentrateur** (*hub*, couche 1) répète chaque signal reçu sur **tous** ses ports. Tout le monde entend tout, les collisions sont fréquentes et la confidentialité est nulle. Il n'est plus utilisé.

Un **commutateur** (*switch*, couche 2) est plus malin : il construit une **table d'adresses MAC** (table CAM) en observant les trames qui passent.

1. Une trame arrive sur le port 3 avec l'adresse source `AA` : le commutateur note « `AA` est derrière le port 3 ».
2. Il cherche l'adresse de destination dans sa table.
3. Si elle y figure : il envoie la trame **uniquement** sur le port correspondant.
4. Sinon, ou si c'est une diffusion : il envoie la trame sur **tous les autres ports** (c'est l'**inondation**).

| Critère | Concentrateur | Commutateur |
| --- | --- | --- |
| Couche | 1 | 2 |
| Envoi des trames | vers tous les ports | vers le port du destinataire |
| Collisions | fréquentes | évitées (liaisons dédiées, full-duplex) |
| Table MAC | non | oui |

:::warning La diffusion franchit le commutateur, pas le routeur
Un commutateur laisse passer les diffusions : tous les ports d'un même réseau local reçoivent un message `ff:ff:ff:ff:ff:ff`. Un **routeur** les arrête. Un réseau local correspond donc à un **domaine de diffusion**.
:::

## ARP : de l'adresse IP à l'adresse MAC

Votre machine connaît l'adresse IP du destinataire (par exemple `192.168.1.20`), mais pour fabriquer la trame elle a besoin de sa **MAC**. Le protocole **ARP** (*Address Resolution Protocol*) fait la traduction, en deux messages.

```mermaid
%% caption: Résolution ARP de 192.168.1.20 par la machine A
sequenceDiagram
  participant A as Machine A (192.168.1.10)
  participant SW as Commutateur
  participant B as Machine B (192.168.1.20)
  A->>SW: Requête ARP en diffusion, qui a 192.168.1.20 ?
  SW->>B: Diffusion relayée sur tous les ports
  B->>A: Réponse ARP en unicast, 192.168.1.20 est à la MAC de B
  Note over A: A mémorise l'association dans son cache ARP
  A->>B: Trame IP envoyée à la MAC de B
```

Le résultat est stocké dans le **cache ARP** pendant quelques minutes. Sur une machine Linux, `ip neigh` l'affiche ; sous Windows, `arp -a`.

```text
$ ip neigh
192.168.1.1 dev eth0 lladdr 3c:52:82:1a:b4:07 REACHABLE
192.168.1.20 dev eth0 lladdr 02:42:ac:11:00:02 STALE
```

:::danger ARP ne vérifie rien
N'importe quelle machine peut répondre à une requête ARP, même pour une adresse qui n'est pas la sienne. Cette faiblesse permet l'**usurpation ARP** (*ARP spoofing*) : un attaquant se fait passer pour la passerelle et intercepte le trafic. Nous y reviendrons dans la leçon sur la sécurité.
:::

Et pour joindre une machine d'un **autre** réseau ? La machine ne cherche pas la MAC du lointain destinataire : elle fait une requête ARP pour l'adresse de sa **passerelle** (le routeur) et lui remet la trame. Le routeur s'occupe de la suite.

```parsons
title: Le dialogue ARP
instructions: Remettez dans l'ordre les étapes de la résolution d'une adresse MAC.
language: text
lines:
  - La machine A veut joindre 192.168.1.20 et ne connaît pas sa MAC
  - A diffuse une requête ARP à ff:ff:ff:ff:ff:ff
  - Toutes les machines du réseau local reçoivent la requête
  - Seule la machine B répond, en unicast, avec sa MAC
  - A enregistre l'association dans son cache ARP
  - A envoie la trame IP à la MAC de B
```

```match
title: Termes de la couche 2
pairs:
  - [Adresse MAC, Identifiant de 48 bits d'une interface réseau]
  - [FCS, Contrôle d'erreur placé à la fin de la trame]
  - [Cache ARP, Table temporaire des couples adresse IP et adresse MAC]
  - [Inondation, Envoi d'une trame sur tous les ports sauf celui de réception]
  - [Diffusion, Message destiné à toutes les machines du réseau local]
```

## Quiz de fin de leçon

```quiz
title: Quiz — Ethernet, MAC et ARP
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Un commutateur reçoit une trame dont l'adresse MAC de destination n'est pas dans sa table. Que fait-il ?
    choices:
      - text: Il la supprime
      - text: Il envoie une erreur à l'émetteur
      - text: Il l'envoie sur tous les ports sauf celui de réception
        correct: true
      - text: Il l'envoie uniquement vers le routeur
        feedback: Un commutateur ne sait pas ce qu'est un routeur, il ne raisonne qu'avec des adresses MAC.
    explanation: Une destination inconnue provoque une inondation sur tous les ports sauf celui d'arrivée. La réponse du destinataire permettra ensuite d'apprendre son emplacement.
    difficulty: moyen
  - type: truefalse
    prompt: L'adresse MAC de destination d'une requête ARP est `ff:ff:ff:ff:ff:ff`.
    answer: true
    explanation: La requête est diffusée, car l'émetteur ne connaît pas la MAC de la cible. Seule la réponse est envoyée en unicast.
    difficulty: facile
  - type: short
    prompt: Quelle commande Linux affiche le cache ARP (voisins) de la machine ?
    answers:
      - ip neigh
      - ip neighbour
      - ip n
      - arp -a
      - arp
    placeholder: Une commande
    explanation: "`ip neigh` est la commande moderne sous Linux ; `arp -a` fonctionne sous Windows et sur les anciens systèmes."
    difficulty: moyen
  - type: multiple
    prompt: Quels éléments figurent dans l'en-tête d'une trame Ethernet ?
    choices:
      - text: L'adresse MAC de destination
        correct: true
      - text: L'adresse MAC source
        correct: true
      - text: L'adresse IP de destination
        feedback: L'adresse IP est dans le paquet IP transporté, pas dans l'en-tête Ethernet.
      - text: Le type du protocole transporté
        correct: true
    explanation: L'en-tête contient MAC destination, MAC source et type. Les adresses IP appartiennent à la couche supérieure.
    difficulty: moyen
  - type: single
    prompt: Votre machine veut joindre `8.8.8.8`, hors de son réseau local. Pour quelle adresse envoie-t-elle une requête ARP ?
    choices:
      - text: L'adresse IP de la passerelle par défaut
        correct: true
      - text: 8.8.8.8
        feedback: L'adresse MAC ne traverse jamais un routeur, on ne peut donc pas la demander pour une machine distante.
      - text: L'adresse IP du serveur DNS
      - text: Aucune, ARP n'est pas utilisé
    explanation: La trame est remise au routeur local, donc on résout la MAC de la passerelle. Le routeur transmettra ensuite le paquet.
    difficulty: difficile
```

:::remember À retenir
- Une trame Ethernet contient MAC destination, MAC source, type, données et FCS.
- Une adresse MAC (48 bits) n'a de sens que dans le **réseau local** ; `ff:ff:ff:ff:ff:ff` est la diffusion.
- Un **commutateur** apprend les MAC sources et n'envoie la trame que vers le bon port ; un hub répète tout partout.
- **ARP** fait la liaison entre l'adresse IP et l'adresse MAC, par une requête en diffusion et une réponse en unicast.

Passez maintenant au quiz de module pour vérifier l'ensemble, avant d'attaquer l'adressage IP.
:::
