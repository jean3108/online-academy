---
title: Diagnostiquer une panne et lire une capture Wireshark
summary: Appliquer une méthode de diagnostic couche par couche avec les commandes réseau, puis analyser une capture de trames.
duration: 40
kind: lesson
---

« Internet ne marche plus ! » Face à cette phrase, deux attitudes : redémarrer tout au hasard, ou mener une enquête méthodique. Un bon technicien pose des questions précises, une couche après l'autre, et chaque commande répond à l'une d'elles. Quand les commandes ne suffisent plus, on regarde ce qui passe réellement sur le fil, avec un analyseur de paquets comme Wireshark.

**Objectifs de la leçon**

- Appliquer une méthode de diagnostic de la couche 1 à la couche 7.
- Utiliser `ip`, `ping`, `traceroute`, `dig`/`nslookup` et `ss` (ou leurs équivalents) et lire leurs résultats.
- Lire une capture Wireshark et utiliser des filtres d'affichage.

## La méthode : du bas vers le haut

```mermaid
%% caption: Un diagnostic méthodique, étape par étape
flowchart TD
  A[Lien physique actif ?] -->|oui| B[Adresse IP valide ?]
  A -->|non| A1[Câble, prise, carte réseau, Wi-Fi]
  B -->|oui| C[Passerelle joignable ?]
  B -->|non| B1[DHCP, configuration IP]
  C -->|oui| D[Internet joignable par adresse IP ?]
  C -->|non| C1[Passerelle, VLAN, pare-feu local]
  D -->|oui| E[Résolution de noms OK ?]
  D -->|non| D1[Route, routeur, opérateur]
  E -->|oui| F[Service joignable sur son port ?]
  E -->|non| E1[Serveur DNS]
  F -->|non| F1[Pare-feu, service arrêté, mauvais port]
```

Chaque question correspond à une commande :

| Question | Linux / macOS | Windows |
| --- | --- | --- |
| Le lien est-il actif ? Quelle est mon adresse ? | `ip addr` (ou `ip -br addr`) | `ipconfig` |
| Quelle est ma passerelle ? | `ip route` | `ipconfig`, `route print` |
| Qui sont mes voisins (ARP) ? | `ip neigh` | `arp -a` |
| La cible répond-elle ? | `ping -c 4 cible` | `ping -n 4 cible` |
| Par où passe-t-on ? | `traceroute cible` (ou `tracepath`) | `tracert cible` |
| Quel est le DNS de ce nom ? | `dig nom` | `nslookup nom` |
| Quels ports sont à l'écoute ? | `ss -tuln` | `netstat -an` |
| Le service web répond-il ? | `curl -I https://site` | `curl.exe -I https://site` |

## Lire les sorties

### `ip -br addr`

```text
$ ip -br addr
lo      UNKNOWN  127.0.0.1/8 ::1/128
eth0    UP       192.168.1.37/24 fe80::a00:27ff:fe4e:66a1/64
```

L'interface `eth0` est active (`UP`) et possède l'adresse `192.168.1.37/24` : couches 1, 2 et 3 sont en place. L'adresse `169.254.x.x` à cet endroit signalerait un échec de DHCP.

### `ss -tuln` : qui écoute ?

Les options : `-t` TCP, `-u` UDP, `-l` ports à l'**écoute**, `-n` ports numériques.

```text
$ ss -tuln
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port
udp   UNCONN 0      0      127.0.0.53%lo:53    0.0.0.0:*
tcp   LISTEN 0      4096   0.0.0.0:22          0.0.0.0:*
tcp   LISTEN 0      511    0.0.0.0:80          0.0.0.0:*
tcp   LISTEN 0      128    [::]:22             [::]:*
```

Ce serveur accepte les connexions TCP sur les ports 22 (SSH) et 80 (HTTP). L'adresse `0.0.0.0` signifie « sur toutes les interfaces », tandis que `127.0.0.53` n'est joignable que depuis la machine elle-même. Un service qui écoute uniquement sur `127.0.0.1` ne peut pas être contacté depuis un autre poste, une confusion fréquente.

:::tip Test rapide d'un port distant
`curl -v telnet://serveur:443` ou `nc -zv serveur 443` indiquent si un port TCP accepte la connexion. Un `Connection refused` signifie « machine joignable mais personne n'écoute » (réponse RST), tandis qu'un délai dépassé évoque un pare-feu qui jette les paquets.
:::

```exercise
title: Extraire les ports TCP à l'écoute
language: python
instructions: |-
  Écrivez `ports_en_ecoute(sortie)` qui reçoit la sortie texte de `ss -tuln` et renvoie la **liste triée, sans doublon**, des ports **TCP** à l'écoute (lignes dont la première colonne est `tcp` et l'état `LISTEN`).

  Le port est le nombre situé après le dernier `:` de la colonne « Local Address:Port ». Pour la sortie ci-dessus, le résultat est `[22, 80]`.
starter: |-
  def ports_en_ecoute(sortie):
      # À compléter
      pass
solution: |-
  def ports_en_ecoute(sortie):
      ports = set()
      for ligne in sortie.splitlines():
          colonnes = ligne.split()
          if len(colonnes) >= 5 and colonnes[0] == "tcp" and colonnes[1] == "LISTEN":
              ports.add(int(colonnes[4].rsplit(":", 1)[1]))
      return sorted(ports)
tests: |-
  sortie = """Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port
  udp   UNCONN 0      0      127.0.0.53%lo:53    0.0.0.0:*
  tcp   LISTEN 0      4096   0.0.0.0:22          0.0.0.0:*
  tcp   LISTEN 0      511    0.0.0.0:80          0.0.0.0:*
  tcp   LISTEN 0      128    [::]:22             [::]:*
  tcp   ESTAB  0      0      192.168.1.37:22     192.168.1.10:51514
  """
  assert ports_en_ecoute(sortie) == [22, 80]
  assert ports_en_ecoute("") == []
  assert ports_en_ecoute("tcp   LISTEN 0      128    [::]:8443           [::]:*") == [8443]
  assert ports_en_ecoute("udp   UNCONN 0      0      0.0.0.0:68          0.0.0.0:*") == []
hints:
  - "`ligne.split()` découpe une ligne sur les espaces : la colonne 4 est l'adresse locale avec son port."
  - "`rsplit(\":\", 1)` coupe au dernier deux-points, ce qui gère aussi les adresses IPv6 comme `[::]:22`."
  - Un ensemble (`set`) évite les doublons, `sorted()` trie le résultat.
```

## Wireshark : voir passer les paquets

**Wireshark** (gratuit) capture le trafic d'une interface et l'affiche trame par trame. Son interface comprend trois panneaux : la **liste des paquets**, le **détail** d'un paquet couche par couche (Ethernet, IP, TCP…), et les **octets bruts**.

:::warning Capturer, oui ; espionner, non
Ne capturez que sur votre propre machine ou un réseau que vous administrez, et avec autorisation. Une capture peut contenir des mots de passe en clair ou des informations personnelles.
:::

Voici une capture simplifiée, au format texte, de l'ouverture d'une page HTTPS :

```text
No. Time     Source         Destination    Protocol Info
1   0.000000 192.168.1.37   192.168.1.1    DNS      Standard query 0x1a2b A www.exemple.fr
2   0.012000 192.168.1.1    192.168.1.37   DNS      Standard query response 0x1a2b A 203.0.113.10
3   0.013000 192.168.1.37   203.0.113.10   TCP      51514 → 443 [SYN] Seq=0
4   0.027000 203.0.113.10   192.168.1.37   TCP      443 → 51514 [SYN, ACK] Seq=0 Ack=1
5   0.027100 192.168.1.37   203.0.113.10   TCP      51514 → 443 [ACK] Seq=1 Ack=1
6   0.028000 192.168.1.37   203.0.113.10   TLSv1.3  Client Hello
7   0.042000 203.0.113.10   192.168.1.37   TLSv1.3  Server Hello, Change Cipher Spec
```

Lecture de cette capture :

1. paquets 1 et 2 : la résolution **DNS** de `www.exemple.fr`, réponse `203.0.113.10` ;
2. paquets 3 à 5 : la **poignée de main TCP** (SYN, SYN-ACK, ACK), du port éphémère 51514 vers le port 443 ;
3. paquets 6 et 7 : le début de la poignée de main **TLS** ; le contenu est chiffré ensuite.

On retrouve, dans l'ordre, tout ce que vous avez étudié dans ce cours.

### Les filtres d'affichage

Un **filtre d'affichage** masque les paquets sans intérêt (il se saisit dans la barre au-dessus de la liste). À ne pas confondre avec le **filtre de capture**, qui limite ce qui est enregistré.

| Filtre | Effet |
| --- | --- |
| `ip.addr == 192.168.1.37` | tout paquet dont la source ou la destination est cette adresse |
| `tcp.port == 443` | tout le trafic TCP du port 443 |
| `dns` | uniquement les paquets DNS |
| `icmp` | uniquement ICMP (ping, traceroute) |
| `arp` | uniquement ARP |
| `tcp.flags.syn == 1 && tcp.flags.ack == 0` | seulement les premiers SYN d'une connexion |
| `http.request.method == "GET"` | requêtes HTTP GET (en clair) |

Dans une capture de plusieurs milliers de paquets, un clic droit sur un paquet puis **Suivre, flux TCP** reconstitue toute la conversation.

```exercise
title: Compter les protocoles d'une capture
language: python
instructions: |-
  Écrivez `compter_protocoles(capture)`. La `capture` est un texte de la forme ci-dessus (une ligne d'en-tête, puis une ligne par paquet). La colonne `Protocol` est la 5e colonne (index 4) de chaque ligne de paquet. La fonction renvoie un dictionnaire `{protocole: nombre_de_paquets}` en ignorant la ligne d'en-tête et les lignes vides.
starter: |-
  def compter_protocoles(capture):
      # À compléter
      pass
solution: |-
  def compter_protocoles(capture):
      compte = {}
      for ligne in capture.splitlines():
          colonnes = ligne.split()
          if not colonnes or not colonnes[0].isdigit():
              continue
          protocole = colonnes[4]
          compte[protocole] = compte.get(protocole, 0) + 1
      return compte
tests: |-
  capture = """No. Time     Source         Destination    Protocol Info
  1   0.000000 192.168.1.37   192.168.1.1    DNS      Standard query 0x1a2b A www.exemple.fr
  2   0.012000 192.168.1.1    192.168.1.37   DNS      Standard query response 0x1a2b A 203.0.113.10
  3   0.013000 192.168.1.37   203.0.113.10   TCP      51514 -> 443 [SYN] Seq=0
  4   0.027000 203.0.113.10   192.168.1.37   TCP      443 -> 51514 [SYN, ACK] Seq=0 Ack=1
  5   0.027100 192.168.1.37   203.0.113.10   TCP      51514 -> 443 [ACK] Seq=1 Ack=1
  6   0.028000 192.168.1.37   203.0.113.10   TLSv1.3  Client Hello
  """
  assert compter_protocoles(capture) == {"DNS": 2, "TCP": 3, "TLSv1.3": 1}
  assert compter_protocoles("") == {}
  assert compter_protocoles("No. Time Source Destination Protocol Info\n") == {}
hints:
  - "Ignorez les lignes dont le premier mot n'est pas un nombre (`mot.isdigit()`)."
  - "Utilisez un dictionnaire avec `compte.get(cle, 0) + 1`."
```

```parsons
title: Lire une ouverture de page HTTPS dans une capture
instructions: Remettez dans l'ordre les événements qui apparaissent dans la capture.
language: text
lines:
  - Requête DNS pour le nom du site
  - Réponse DNS avec l'adresse IP
  - SYN du client vers le port 443
  - SYN-ACK du serveur
  - ACK du client, connexion TCP établie
  - Client Hello TLS
```

```match
title: Quelle commande pour quelle question ?
pairs:
  - [ip route, Quelle est ma passerelle par défaut ?]
  - [ss -tuln, Quels ports sont à l'écoute sur cette machine ?]
  - [dig nom, Quel est l'enregistrement DNS d'un nom ?]
  - [traceroute, Par quels routeurs passe-t-on pour atteindre la cible ?]
  - [ip neigh, Quelle est la table ARP ?]
```

## Quiz de fin de leçon

```quiz
title: Quiz — Diagnostic et Wireshark
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      `ping 8.8.8.8` fonctionne, `ping www.exemple.fr` échoue avec « nom ou service inconnu ». Quelle est la prochaine vérification la plus utile ?
    choices:
      - text: Vérifier le câble réseau
        feedback: Le câble fonctionne, puisque `ping 8.8.8.8` réussit.
      - text: Interroger le DNS avec `dig` ou `nslookup`
        correct: true
      - text: Remplacer le commutateur
      - text: Redémarrer le serveur web
    explanation: La connectivité IP fonctionne, il reste la résolution de noms. `dig` indique si le serveur DNS répond et ce qu'il renvoie.
    difficulty: moyen
  - type: short
    prompt: Quelle option de `ss` affiche seulement les sockets à l'écoute, avec des numéros de ports numériques, en TCP et UDP ? (Donnez la commande complète avec ses options, sans le sudo.)
    answers:
      - ss -tuln
      - ss -ltun
      - ss -lntu
      - ss -tunl
      - ss -ntlu
      - ss -lunt
    placeholder: ss -...
    explanation: "`-t` TCP, `-u` UDP, `-l` à l'écoute, `-n` numérique, dans n'importe quel ordre."
    difficulty: moyen
  - type: single
    prompt: Un service web écoute sur `127.0.0.1:8080`. Pourquoi un autre poste du réseau ne peut-il pas s'y connecter ?
    choices:
      - text: Le port 8080 est interdit sur les réseaux
      - text: L'adresse 127.0.0.1 est l'adresse de bouclage, joignable seulement depuis la machine elle-même
        correct: true
      - text: HTTP ne fonctionne pas en dehors de la machine
        feedback: HTTP fonctionne sur le réseau, c'est l'adresse d'écoute qui limite l'accès.
      - text: Le service utilise forcément UDP
    explanation: Un service lié à 127.0.0.1 n'accepte que les connexions locales. Pour l'ouvrir au réseau, il doit écouter sur `0.0.0.0` ou sur l'adresse de l'interface.
    difficulty: difficile
  - type: short
    prompt: Écrivez le filtre d'affichage Wireshark qui ne montre que le trafic DNS.
    answers:
      - dns
    placeholder: Un seul mot
    explanation: Wireshark reconnaît le nom du protocole comme filtre. `dns` n'affiche que les requêtes et réponses DNS.
    difficulty: facile
  - type: multiple
    prompt: "Dans la capture vue dans la leçon, que peut-on affirmer ?"
    choices:
      - text: Le client a résolu le nom avant d'ouvrir la connexion TCP
        correct: true
      - text: La connexion TCP est établie à partir du paquet 5
        correct: true
      - text: Le serveur écoute sur le port 51514
        feedback: 51514 est le port éphémère du client. Le serveur écoute sur 443.
      - text: Une poignée de main TLS commence après l'établissement TCP
        correct: true
    explanation: DNS, puis les trois paquets de la poignée de main TCP, puis TLS. Le port 51514 est celui du client.
    difficulty: moyen
```

:::remember À retenir
- Diagnostiquez **de bas en haut** : lien, adresse IP, passerelle, Internet par adresse, DNS, service.
- Commandes : `ip addr`, `ip route`, `ip neigh`, `ping`, `traceroute`, `dig`/`nslookup`, `ss -tuln`, `curl -I`.
- Un service à l'écoute sur `127.0.0.1` n'est pas joignable depuis l'extérieur ; `Connection refused` et délai dépassé n'ont pas la même cause.
- Wireshark : liste, détail couche par couche, octets ; **filtres d'affichage** (`dns`, `tcp.port == 443`, `ip.addr == …`) et **Suivre le flux TCP**.

Vous avez vu toutes les notions : passez au quiz du module 4, puis au mini-projet.
:::
