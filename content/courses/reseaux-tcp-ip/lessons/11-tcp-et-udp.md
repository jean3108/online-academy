---
title: TCP et UDP, les protocoles de transport
summary: Comprendre les ports, la poignée de main TCP en trois temps et le choix entre fiabilité et rapidité.
duration: 35
kind: lesson
---

L'adresse IP permet d'arriver à la bonne **machine**. Mais cette machine exécute en même temps un navigateur, une messagerie, un jeu et une visioconférence : à quel **programme** remettre chaque paquet ? Et si un paquet se perd en chemin, qui le renvoie ? C'est le travail de la couche transport, avec deux protocoles aux philosophies opposées : TCP, le fiable, et UDP, le rapide.

**Objectifs de la leçon**

- Expliquer le rôle des ports et reconnaître les ports usuels.
- Comparer TCP et UDP et choisir le bon selon l'usage.
- Décrire la poignée de main TCP en trois temps et les numéros de séquence.

## Les ports : l'adresse d'un programme

Un **port** est un nombre de 16 bits (de 0 à 65 535) qui identifie un programme ou un service sur une machine. Le couple **adresse IP + port** s'appelle un **socket** : `93.184.216.34:443`.

| Plage | Nom | Utilisation |
| --- | --- | --- |
| 0 à 1 023 | ports bien connus | services standards (80, 443, 22…) |
| 1 024 à 49 151 | ports enregistrés | applications (3306 pour MySQL, 5432 pour PostgreSQL) |
| 49 152 à 65 535 | ports dynamiques (éphémères) | choisis par le client pour une connexion |

Quand votre navigateur ouvre `https://example.org`, il contacte le port **443** du serveur et choisit lui-même un **port source** éphémère, par exemple 53712. Chaque connexion est identifiée par les **quatre valeurs** : IP source, port source, IP destination, port destination.

| Port | Protocole | Service |
| --- | --- | --- |
| 22 | TCP | SSH, accès distant sécurisé |
| 25 | TCP | SMTP, envoi de courriel |
| 53 | UDP et TCP | DNS |
| 67 et 68 | UDP | DHCP (serveur et client) |
| 80 | TCP | HTTP |
| 123 | UDP | NTP, synchronisation d'horloge |
| 443 | TCP (et UDP pour HTTP/3) | HTTPS |

```exercise
title: Nommer le service d'un port
language: python
instructions: |-
  Écrivez `service(port)` qui renvoie le nom du service pour les ports suivants, ou `"inconnu"` pour tout autre port : 22 → `"SSH"`, 25 → `"SMTP"`, 53 → `"DNS"`, 80 → `"HTTP"`, 443 → `"HTTPS"`.

  Écrivez ensuite `plage(port)` qui renvoie `"bien connu"` (0 à 1023), `"enregistré"` (1024 à 49151) ou `"dynamique"` (49152 à 65535).
starter: |-
  def service(port):
      # À compléter
      pass

  def plage(port):
      # À compléter
      pass
solution: |-
  SERVICES = {22: "SSH", 25: "SMTP", 53: "DNS", 80: "HTTP", 443: "HTTPS"}

  def service(port):
      return SERVICES.get(port, "inconnu")

  def plage(port):
      if port <= 1023:
          return "bien connu"
      if port <= 49151:
          return "enregistré"
      return "dynamique"
tests: |-
  assert service(443) == "HTTPS"
  assert service(22) == "SSH"
  assert service(8080) == "inconnu"
  assert plage(80) == "bien connu"
  assert plage(1023) == "bien connu"
  assert plage(1024) == "enregistré"
  assert plage(49151) == "enregistré"
  assert plage(53712) == "dynamique"
hints:
  - Un dictionnaire Python associe chaque port à son nom, et `.get(clé, défaut)` gère le cas inconnu.
  - Pour `plage`, comparez le port aux bornes avec des `if` successifs.
```

## UDP : simple et rapide

**UDP** (*User Datagram Protocol*) est minimaliste. Son en-tête fait **8 octets** : ports source et destination, longueur, somme de contrôle. Il n'établit **aucune connexion**, ne garantit ni la livraison, ni l'ordre, ni l'absence de doublons.

Cela peut sembler un défaut, mais c'est un atout quand la **rapidité** compte plus que la perfection : une image perdue dans un appel vidéo ne vaut pas la peine d'être renvoyée, elle serait déjà périmée. UDP convient aussi aux petits échanges question-réponse comme le DNS.

## TCP : fiable et ordonné

**TCP** (*Transmission Control Protocol*) offre un service de connexion fiable. Son en-tête fait **20 octets** au minimum, et il garantit :

- l'**établissement** d'une connexion avant tout échange ;
- la **numérotation** des octets (numéros de séquence) pour remettre les données dans l'ordre ;
- les **accusés de réception** (ACK) et la **retransmission** des segments perdus ;
- le **contrôle de flux** : le récepteur annonce sa *fenêtre* (la quantité qu'il peut recevoir) ;
- le **contrôle de congestion** : l'émetteur ralentit si le réseau est saturé.

| Critère | TCP | UDP |
| --- | --- | --- |
| Connexion | oui | non |
| Fiabilité, ordre | oui | non |
| En-tête | 20 octets et plus | 8 octets |
| Vitesse, simplicité | plus lent, plus complexe | rapide, léger |
| Usages | web, courriel, transfert de fichiers, SSH | DNS, DHCP, voix, vidéo, jeux, QUIC |

```match
title: Choisir le protocole de transport
instructions: Associez chaque besoin au protocole le plus adapté.
pairs:
  - [Téléchargement d'un fichier sans erreur, TCP]
  - [Appel vidéo en direct, UDP]
  - [Requête DNS courte, UDP]
  - [Connexion SSH à un serveur, TCP]
```

## La poignée de main en trois temps

Avant d'échanger des données, TCP établit une connexion avec un dialogue en trois messages, le *three-way handshake*. Chaque côté choisit un **numéro de séquence initial** (ISN).

```mermaid
%% caption: Établissement d'une connexion TCP
sequenceDiagram
  participant C as Client
  participant S as Serveur
  C->>S: SYN, seq = 1000
  S->>C: SYN-ACK, seq = 5000, ack = 1001
  C->>S: ACK, seq = 1001, ack = 5001
  Note over C,S: Connexion établie
  C->>S: Données, seq = 1001, 100 octets
  S->>C: ACK, ack = 1101
```

Retenez la règle : le numéro d'accusé de réception (`ack`) est **le prochain octet attendu**. Un `SYN` consomme un numéro de séquence, d'où `ack = 1001` après `seq = 1000`. Après 100 octets de données à partir de `seq = 1001`, l'accusé vaut `1001 + 100 = 1101`.

La fermeture utilise les drapeaux **FIN** (je n'ai plus rien à envoyer), chaque sens étant fermé séparément, ou **RST** pour une coupure brutale (par exemple vers un port fermé).

:::definition Drapeaux TCP
**SYN** : synchroniser les numéros de séquence (ouverture). **ACK** : l'accusé de réception est valide. **FIN** : fermeture ordonnée. **RST** : réinitialisation immédiate de la connexion. **PSH** : livrer sans attendre les données à l'application.
:::

```parsons
title: Ouvrir une connexion TCP
instructions: Remettez les messages de la poignée de main dans l'ordre.
language: text
lines:
  - Le client envoie un segment SYN
  - Le serveur répond par un segment SYN-ACK
  - Le client envoie un segment ACK
  - La connexion est établie, les données peuvent circuler
```

```exercise
title: Calculer le numéro d'accusé de réception
language: python
instructions: |-
  Écrivez `ack_attendu(seq, longueur, syn_ou_fin=False)` :

  - si le segment reçu transporte des données, l'accusé de réception vaut `seq + longueur` ;
  - un segment `SYN` ou `FIN` (sans donnée) consomme **1** numéro : dans ce cas, `syn_ou_fin` vaut `True`, et l'accusé vaut `seq + 1`.

  Exemples : `ack_attendu(1001, 100)` renvoie `1101` ; `ack_attendu(1000, 0, True)` renvoie `1001`.
starter: |-
  def ack_attendu(seq, longueur, syn_ou_fin=False):
      # À compléter
      pass
solution: |-
  def ack_attendu(seq, longueur, syn_ou_fin=False):
      if syn_ou_fin:
          return seq + 1
      return seq + longueur
tests: |-
  assert ack_attendu(1001, 100) == 1101
  assert ack_attendu(1000, 0, True) == 1001
  assert ack_attendu(5000, 0, True) == 5001
  assert ack_attendu(1101, 1460) == 2561
hints:
  - L'accusé annonce le prochain octet attendu.
  - Un segment SYN ou FIN compte comme un seul octet virtuel.
```

## Quiz de fin de leçon

```quiz
title: Quiz — TCP et UDP
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quel protocole de transport est le plus adapté à une visioconférence en direct ?
    choices:
      - text: TCP, car il garantit la livraison
        feedback: La retransmission des paquets perdus provoquerait des à-coups, car les données seraient déjà périmées à l'arrivée.
      - text: UDP, car il est léger et sans retransmission
        correct: true
      - text: ICMP
      - text: ARP
    explanation: En temps réel, mieux vaut perdre un paquet que le retransmettre trop tard. UDP laisse l'application gérer ces pertes.
    difficulty: moyen
  - type: numeric
    prompt: Un client envoie un `SYN` avec `seq = 4200`. Quelle valeur de `ack` le serveur place-t-il dans son `SYN-ACK` ?
    answer: 4201
    tolerance: 0
    explanation: Un SYN consomme un numéro de séquence, donc l'accusé annonce le prochain numéro attendu, 4200 + 1.
    difficulty: moyen
  - type: ordering
    prompt: Remettez les trois messages de l'ouverture d'une connexion TCP dans l'ordre.
    items:
      - SYN du client
      - SYN-ACK du serveur
      - ACK du client
    explanation: Chaque côté annonce son numéro de séquence et accuse réception de celui de l'autre.
    difficulty: facile
  - type: short
    prompt: Quel numéro de port utilise par défaut le protocole HTTPS ?
    answers:
      - "443"
    placeholder: Un nombre
    explanation: HTTP utilise le port 80, HTTPS le port 443.
    difficulty: facile
  - type: truefalse
    prompt: Le port source choisi par votre navigateur pour une connexion est toujours le même que le port du serveur (80 ou 443).
    answer: false
    explanation: Le client choisit un port source éphémère différent pour chaque connexion. Seul le port de destination est standard.
    difficulty: moyen
```

:::remember À retenir
- Un **port** (16 bits) désigne un programme ; **IP + port** forment un socket. 0 à 1023 : bien connus ; 49152 et plus : éphémères.
- **TCP** : connexion, ordre, accusés, retransmission, contrôle de flux et de congestion. **UDP** : sans connexion, léger, sans garantie.
- Poignée de main : **SYN, SYN-ACK, ACK**. Le `ack` désigne le prochain octet attendu.
- Web, SSH, courriel : TCP. DNS, voix, vidéo : UDP.

Place au quiz de module pour consolider routage, ICMP, TCP et UDP.
:::
