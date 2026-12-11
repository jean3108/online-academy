---
title: Pare-feu, sécurité réseau et Wi-Fi
summary: Écrire des règles de filtrage, repérer les attaques courantes et sécuriser un réseau Wi-Fi.
duration: 35
kind: lesson
---

Dès qu'une machine est reliée à un réseau, elle peut être sondée, écoutée ou attaquée. Un serveur connecté à Internet reçoit des tentatives de connexion malveillantes en quelques minutes. La sécurité réseau n'est pas une option que l'on ajoute à la fin : c'est un état d'esprit qui commence par une question simple, *qui a le droit de parler à qui, et sur quel port ?*

**Objectifs de la leçon**

- Expliquer le rôle d'un pare-feu et écrire des règles de filtrage ordonnées.
- Citer les attaques réseau courantes et la parade associée.
- Choisir une configuration Wi-Fi sûre.

## Le pare-feu : un contrôle aux frontières

Un **pare-feu** (*firewall*) examine le trafic et décide de le **laisser passer** ou de le **bloquer** selon des règles. On en trouve dans les routeurs, sur chaque système d'exploitation (le pare-feu local) et sous forme d'appliances dédiées.

| Type | Examine | Exemple de règle |
| --- | --- | --- |
| Sans état (*stateless*) | chaque paquet isolément : adresses, ports, protocole | « refuser tout TCP vers le port 23 » |
| Avec état (*stateful*) | chaque paquet **et** l'état de la connexion | « autoriser les réponses aux connexions initiées de l'intérieur » |
| Applicatif / proxy | le contenu applicatif (URL, commandes) | « bloquer cette catégorie de sites » |

Un pare-feu **avec état** suit les connexions TCP : si votre machine ouvre une connexion vers un site web, les paquets de retour sont acceptés automatiquement, sans ouvrir de brèche aux connexions entrantes non sollicitées.

### Des règles évaluées dans l'ordre

Les règles sont lues **de haut en bas** ; la **première qui correspond** s'applique. Si aucune ne correspond, la **politique par défaut** s'applique. La bonne pratique est **« tout refuser, autoriser le nécessaire »** (*default deny*).

| N° | Action | Protocole | Source | Port de destination | Remarque |
| --- | --- | --- | --- | --- | --- |
| 1 | Autoriser | TCP | 192.168.10.0/24 | 22 | SSH depuis l'administration |
| 2 | Autoriser | TCP | n'importe laquelle | 443 | site web public |
| 3 | Autoriser | TCP | n'importe laquelle | 80 | site web public |
| 4 | Refuser | tous | n'importe laquelle | tous | politique par défaut |

:::warning L'ordre compte
Une règle « autoriser tout » placée trop haut rend les suivantes inutiles. Placez toujours les règles **les plus spécifiques en premier** et le refus général en dernier.
:::

Avec le pare-feu simplifié `ufw` d'Ubuntu, la même politique s'écrit :

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 192.168.10.0/24 to any port 22 proto tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

```exercise
title: Évaluer un paquet avec une liste de règles
language: python
instructions: |-
  Écrivez `decision(regles, paquet)`. Chaque règle est un dictionnaire avec les clés `action` (`"autoriser"` ou `"refuser"`), `proto` (`"tcp"`, `"udp"` ou `"*"`), `src` (réseau CIDR, ou `"*"`) et `port` (entier, ou `"*"`). Le `paquet` est un dictionnaire avec `proto`, `src` (adresse IP) et `port`.

  La fonction applique la **première règle qui correspond** et renvoie son `action`. Si aucune règle ne correspond, elle renvoie `"refuser"` (politique par défaut).
starter: |-
  import ipaddress

  def decision(regles, paquet):
      # À compléter
      pass
solution: |-
  import ipaddress

  def correspond(regle, paquet):
      if regle["proto"] != "*" and regle["proto"] != paquet["proto"]:
          return False
      if regle["port"] != "*" and regle["port"] != paquet["port"]:
          return False
      if regle["src"] != "*":
          if ipaddress.ip_address(paquet["src"]) not in ipaddress.ip_network(regle["src"]):
              return False
      return True

  def decision(regles, paquet):
      for regle in regles:
          if correspond(regle, paquet):
              return regle["action"]
      return "refuser"
tests: |-
  regles = [
      {"action": "autoriser", "proto": "tcp", "src": "192.168.10.0/24", "port": 22},
      {"action": "autoriser", "proto": "tcp", "src": "*", "port": 443},
      {"action": "refuser", "proto": "*", "src": "*", "port": "*"},
  ]
  assert decision(regles, {"proto": "tcp", "src": "192.168.10.5", "port": 22}) == "autoriser"
  assert decision(regles, {"proto": "tcp", "src": "203.0.113.9", "port": 22}) == "refuser"
  assert decision(regles, {"proto": "tcp", "src": "203.0.113.9", "port": 443}) == "autoriser"
  assert decision(regles, {"proto": "udp", "src": "203.0.113.9", "port": 443}) == "refuser"
  assert decision(regles[:2], {"proto": "tcp", "src": "10.0.0.1", "port": 80}) == "refuser"
  assert decision([{"action": "refuser", "proto": "*", "src": "*", "port": "*"}, regles[1]], {"proto": "tcp", "src": "1.2.3.4", "port": 443}) == "refuser"
hints:
  - Écrivez une fonction auxiliaire qui teste si une règle correspond à un paquet (protocole, port, source).
  - "`\"*\"` signifie « n'importe quelle valeur » : ne comparez le champ que s'il est différent de `\"*\"`."
  - Pour la source, testez l'appartenance avec `ipaddress.ip_address(...) in ipaddress.ip_network(...)`.
```

## Segmenter avec une DMZ

Un serveur accessible depuis Internet (web, messagerie) est une cible. Pour limiter les dégâts en cas de compromission, on le place dans une **DMZ** (zone démilitarisée), un réseau séparé du réseau interne par un pare-feu.

```mermaid
%% caption: Un pare-feu à trois interfaces : Internet, DMZ et réseau interne
graph TD
  NET((Internet)) --- FW{Pare-feu}
  FW --- DMZ[DMZ<br/>serveur web publié]
  FW --- LAN[Réseau interne<br/>postes et serveurs de fichiers]
```

Règles typiques : Internet peut joindre la DMZ en HTTPS ; la DMZ ne peut **pas** initier de connexion vers le réseau interne ; le réseau interne peut joindre la DMZ pour l'administration. Les **VLAN** permettent la même séparation logique sur des commutateurs partagés.

## Les attaques courantes et leurs parades

| Attaque | Principe | Parades |
| --- | --- | --- |
| Écoute (*sniffing*) | capturer le trafic en clair | chiffrer (HTTPS, SSH, VPN), commutateurs plutôt que concentrateurs |
| Usurpation ARP | faux messages ARP pour se faire passer pour la passerelle | ARP dynamique inspecté sur les commutateurs, chiffrement de bout en bout |
| Scan de ports | recenser les services ouverts | fermer les ports inutiles, pare-feu, détection d'intrusion |
| Déni de service (DoS, DDoS) | saturer un service de requêtes | limitation de débit, filtrage en amont, services de protection |
| Homme du milieu (MITM) | s'intercaler entre deux parties | TLS avec vérification de certificat |
| Faux serveur DHCP ou DNS | donner une fausse configuration | DHCP snooping, DNS validé (DNSSEC) |

:::tip Les bonnes pratiques de base
- **Moindre privilège** : n'ouvrir que ce qui est nécessaire.
- **Segmenter** : VLAN, DMZ, pare-feu entre zones.
- **Mettre à jour** systèmes et équipements.
- **Chiffrer** : HTTPS, SSH par clé plutôt que mot de passe, VPN pour les accès distants.
- **Surveiller** les journaux.
:::

## Wi-Fi en bref

Le **Wi-Fi** (norme IEEE 802.11) remplace le câble par des ondes radio. Il agit sur les couches 1 et 2, et se présente aux couches supérieures comme un Ethernet sans fil. Un **point d'accès** diffuse un **SSID** (nom du réseau) ; les clients s'y associent.

| Appellation | Norme | Bandes | Remarque |
| --- | --- | --- | --- |
| Wi-Fi 4 | 802.11n | 2,4 et 5 GHz | ancien |
| Wi-Fi 5 | 802.11ac | 5 GHz | répandu |
| Wi-Fi 6 / 6E | 802.11ax | 2,4, 5 et 6 GHz (6E) | meilleur en environnement dense |

- **2,4 GHz** : portée plus grande, traverse mieux les murs, mais débit plus faible et bande encombrée (les canaux 1, 6 et 11 sont les trois qui ne se recouvrent pas).
- **5 GHz** : débits supérieurs, portée plus courte, plus de canaux.

Pour la sécurité, ce qui compte est le **protocole de chiffrement** :

| Protocole | État |
| --- | --- |
| WEP | cassé en quelques minutes, **à proscrire** |
| WPA | obsolète |
| WPA2 (AES-CCMP) | acceptable, très répandu |
| WPA3 | recommandé, protège mieux contre les attaques par dictionnaire |

:::danger Réseaux Wi-Fi ouverts
Sur un Wi-Fi public sans chiffrement, n'importe qui à portée peut lire le trafic non chiffré. Privilégiez les sites en HTTPS et un VPN. À la maison ou en entreprise, choisissez **WPA3** (ou **WPA2**) avec une phrase de passe longue et **désactivez le WPS**, une fonction pratique mais vulnérable.
:::

```match
title: Attaque et parade
pairs:
  - [Usurpation ARP, Inspection ARP dynamique sur le commutateur]
  - [Écoute du trafic, Chiffrement HTTPS ou VPN]
  - [Déni de service, Limitation de débit et filtrage en amont]
  - [Faux serveur DHCP, DHCP snooping]
  - [Accès au Wi-Fi, WPA3 avec phrase de passe longue]
```

```flashcards
title: Sécurité, vocabulaire
cards:
  - front: Politique par défaut « deny »
    back: Tout est refusé sauf ce qui est explicitement autorisé.
  - front: Pare-feu avec état
    back: Suit les connexions pour accepter automatiquement les réponses légitimes.
  - front: DMZ
    back: Zone séparée où l'on place les serveurs exposés à Internet.
  - front: SSID
    back: Nom d'un réseau Wi-Fi.
  - front: WPA3
    back: Protocole de sécurité Wi-Fi actuel, recommandé.
  - front: VPN
    back: Tunnel chiffré qui protège le trafic sur un réseau non sûr.
```

## Quiz de fin de leçon

```quiz
title: Quiz — Pare-feu, sécurité et Wi-Fi
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Un pare-feu a ces règles dans l'ordre : 1) refuser tout, 2) autoriser TCP vers le port 443. Un client demande le port 443. Que se passe-t-il ?
    choices:
      - text: Autorisé, car la règle 2 est plus précise
        feedback: Les règles sont lues dans l'ordre, la règle 2 n'est jamais atteinte.
      - text: Autorisé par défaut
      - text: Refusé, car la règle 1 correspond en premier
        correct: true
      - text: La décision dépend du client
    explanation: "La première règle correspondante s'applique. Le refus général étant en tête, la règle 2 est inopérante : il faut inverser l'ordre."
    difficulty: moyen
  - type: truefalse
    prompt: Le NAT remplace un pare-feu, puisque les machines internes ne sont pas joignables depuis Internet.
    answer: false
    explanation: "Le NAT n'est pas conçu pour la sécurité : il ne filtre pas le trafic sortant ni les menaces autorisées, et une redirection de port suffit à exposer un service."
    difficulty: moyen
  - type: short
    prompt: Comment appelle-t-on la zone réseau séparée où l'on place les serveurs publics, entre Internet et le réseau interne ?
    answers:
      - DMZ
      - zone démilitarisée
      - zone demilitarisee
    placeholder: Un acronyme
    explanation: La DMZ limite l'impact d'une compromission d'un serveur exposé.
    difficulty: facile
  - type: multiple
    prompt: Quelles pratiques améliorent la sécurité d'un réseau Wi-Fi ?
    choices:
      - text: Utiliser WPA3 ou WPA2 avec une phrase de passe longue
        correct: true
      - text: Désactiver le WPS
        correct: true
      - text: Masquer le SSID, ce qui suffit à protéger le réseau
        feedback: Masquer le SSID n'empêche pas un attaquant de détecter le réseau, ce n'est pas une protection.
      - text: Utiliser WEP pour la compatibilité
        feedback: WEP est cassé, il ne protège plus rien.
    explanation: Chiffrement moderne, phrase de passe solide, WPS désactivé. Masquer le SSID est cosmétique, et WEP est obsolète.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque protocole au chiffrement ou à la protection qu'il fournit.
    pairs:
      - left: HTTPS
        right: Chiffre les échanges web
      - left: SSH
        right: Chiffre l'administration à distance
      - left: WPA3
        right: Protège l'accès Wi-Fi
      - left: VPN
        right: Chiffre le trafic dans un tunnel
    explanation: Chacun de ces protocoles apporte une protection pour un cas d'usage précis, aucun n'est universel.
    difficulty: facile
```

:::remember À retenir
- Un pare-feu applique **la première règle correspondante** ; adoptez **default deny** et placez les règles précises en premier.
- Un pare-feu **avec état** accepte automatiquement les réponses aux connexions autorisées ; la **DMZ** isole les serveurs exposés.
- Attaques courantes : sniffing, usurpation ARP, scan, DoS, MITM ; parades : chiffrement, segmentation, mises à jour, surveillance.
- Wi-Fi : **WPA3** (ou WPA2), phrase de passe longue, WPS désactivé ; WEP est à proscrire.

La dernière leçon technique vous apprend à **diagnostiquer** et à lire une capture Wireshark.
:::
