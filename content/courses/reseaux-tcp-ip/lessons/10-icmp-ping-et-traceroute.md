---
title: ICMP, ping et traceroute
summary: Utiliser ICMP pour tester la connectivité et cartographier le chemin d'un paquet.
duration: 30
kind: lesson
---

« Ça ne marche pas. » La première réaction d'un technicien réseau est toujours la même : taper `ping`. Cette commande vieille de plus de quarante ans répond à une question simple : *l'autre machine est-elle joignable, et en combien de temps ?* Derrière elle se cache ICMP, le protocole de messagerie du réseau, et son cousin `traceroute` qui révèle chaque routeur traversé.

**Objectifs de la leçon**

- Expliquer le rôle d'ICMP et reconnaître ses principaux messages.
- Lire une sortie de `ping` : temps de réponse, TTL, perte de paquets.
- Expliquer le fonctionnement de `traceroute` grâce au TTL, et interpréter ses résultats.

## ICMP : le protocole des messages de contrôle

**ICMP** (*Internet Control Message Protocol*) est un protocole de la couche 3, transporté **directement dans les paquets IP**, sans passer par TCP ni UDP. Il n'échange pas de données utilisateur : il signale des **erreurs** et permet des **tests**.

| Type | Nom | Rôle |
| --- | --- | --- |
| 8 | Echo request | « Es-tu là ? » (envoyé par `ping`) |
| 0 | Echo reply | « Oui, je suis là » |
| 3 | Destination unreachable | réseau, machine ou port inaccessible |
| 11 | Time exceeded | le TTL est tombé à 0 en route |
| 5 | Redirect | « il existe un meilleur routeur pour cette destination » |

```mermaid
%% caption: Un ping, c'est une demande d'écho et une réponse
sequenceDiagram
  participant A as Machine A
  participant B as Machine B
  A->>B: ICMP Echo request (type 8) numéro 1
  B->>A: ICMP Echo reply (type 0) numéro 1
  Note over A: Le temps entre les deux est le RTT
  A->>B: ICMP Echo request (type 8) numéro 2
  B->>A: ICMP Echo reply (type 0) numéro 2
```

## Lire la sortie de ping

Observons une sortie typique sous Linux :

```text
$ ping -c 3 example.org
PING example.org (93.184.216.34) 56(84) bytes of data.
64 bytes from 93.184.216.34: icmp_seq=1 ttl=56 time=14.0 ms
64 bytes from 93.184.216.34: icmp_seq=2 ttl=56 time=13.0 ms
64 bytes from 93.184.216.34: icmp_seq=3 ttl=56 time=15.0 ms

--- example.org ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms
rtt min/avg/max/mdev = 13.000/14.000/15.000/0.816 ms
```

- `icmp_seq` : numéro d'ordre de la requête ;
- `time` : le **RTT** (*Round Trip Time*), délai aller-retour en millisecondes ;
- `ttl=56` : la valeur de TTL restante dans la réponse ;
- `packet loss` : pourcentage de requêtes sans réponse. Une perte de 0 % est le signe d'un lien sain ;
- `-c 3` : envoyer 3 requêtes (sous Windows : `ping -n 3`).

:::tip Deviner la distance grâce au TTL
Les systèmes démarrent avec un TTL initial classique : **64** (Linux, macOS), **128** (Windows), **255** (beaucoup d'équipements réseau). Si vous recevez `ttl=56`, le TTL initial était probablement 64, et la réponse a traversé 64 − 56 = **8 routeurs**.
:::

:::warning Pas de réponse ne veut pas dire « en panne »
De nombreux serveurs et pare-feux **bloquent ICMP** par prudence. Un `ping` sans réponse peut signifier une panne, un blocage, ou les deux. Testez aussi le service réel (port web, par exemple).
:::

```exercise
title: Deviner le TTL initial et le nombre de sauts
language: python
instructions: |-
  Écrivez `analyser_ttl(ttl_recu)` qui renvoie un tuple `(ttl_initial, sauts)`.

  On suppose que le TTL initial est la plus petite valeur parmi `64`, `128` et `255` qui est **supérieure ou égale** au TTL reçu. Le nombre de sauts est la différence.

  Exemples : `analyser_ttl(56)` renvoie `(64, 8)` ; `analyser_ttl(120)` renvoie `(128, 8)` ; `analyser_ttl(250)` renvoie `(255, 5)`.
starter: |-
  def analyser_ttl(ttl_recu):
      # À compléter
      pass
solution: |-
  def analyser_ttl(ttl_recu):
      for initial in (64, 128, 255):
          if initial >= ttl_recu:
              return (initial, initial - ttl_recu)
tests: |-
  assert analyser_ttl(56) == (64, 8)
  assert analyser_ttl(64) == (64, 0)
  assert analyser_ttl(120) == (128, 8)
  assert analyser_ttl(250) == (255, 5)
  assert analyser_ttl(65) == (128, 63)
hints:
  - Parcourez les valeurs possibles dans l'ordre croissant.
  - Retournez la première valeur qui est supérieure ou égale au TTL reçu.
```

```exercise
title: Extraire les statistiques d'un ping
language: python
instructions: |-
  Écrivez `statistiques_ping(sortie)` qui reçoit la sortie texte d'un `ping` Linux et renvoie un tuple `(emis, recus, perte)` d'entiers, extrait de la ligne du type :

  `4 packets transmitted, 3 received, 25% packet loss, time 3004ms`

  Utilisez le module `re`.
starter: |-
  import re

  def statistiques_ping(sortie):
      # À compléter
      pass
solution: |-
  import re

  def statistiques_ping(sortie):
      m = re.search(r"(\d+) packets transmitted, (\d+) received, (\d+)% packet loss", sortie)
      return (int(m.group(1)), int(m.group(2)), int(m.group(3)))
tests: |-
  sortie = """PING example.org (93.184.216.34) 56(84) bytes of data.
  64 bytes from 93.184.216.34: icmp_seq=1 ttl=56 time=14.0 ms
  64 bytes from 93.184.216.34: icmp_seq=2 ttl=56 time=13.0 ms
  64 bytes from 93.184.216.34: icmp_seq=4 ttl=56 time=15.0 ms

  --- example.org ping statistics ---
  4 packets transmitted, 3 received, 25% packet loss, time 3004ms
  rtt min/avg/max/mdev = 13.000/14.000/15.000/0.816 ms
  """
  assert statistiques_ping(sortie) == (4, 3, 25)
  assert statistiques_ping("5 packets transmitted, 5 received, 0% packet loss, time 4005ms") == (5, 5, 0)
  assert statistiques_ping("3 packets transmitted, 0 received, 100% packet loss, time 2050ms") == (3, 0, 100)
hints:
  - "Une expression régulière avec trois groupes `(\\d+)` suffit."
  - "`re.search` renvoie un objet dont `group(1)` donne le premier groupe capturé."
```

## Interpréter les résultats d'un ping

La valeur d'un `ping` tient moins à un chiffre isolé qu'à son **profil** sur plusieurs requêtes. Quelques situations types :

| Observation | Interprétation probable |
| --- | --- |
| 0 % de perte, RTT stable (quelques millisecondes en local) | liaison saine |
| RTT très variable (de 5 à 300 ms) | congestion ou Wi-Fi perturbé : on parle de **gigue** |
| Perte de 5 à 30 % | lien dégradé : câble défectueux, Wi-Fi saturé, interface surchargée |
| 100 % de perte, « Destination Host Unreachable » | le routeur local sait qu'il ne peut pas joindre la cible (ARP sans réponse, pas de route) |
| 100 % de perte, silence total (*timeout*) | filtrage, cible éteinte ou route retour absente |

Deux options sont très utiles : `-c n` (Linux) limite le nombre de requêtes, sinon `ping` tourne jusqu'à `Ctrl+C` ; `-s taille` change la taille des données, ce qui permet de tester si de gros paquets passent. Sous Windows, `ping -t` joue le rôle de l'envoi continu.

:::example Ordre de grandeur des temps
Entre deux machines d'un même réseau local, un RTT dépasse rarement 1 ms. Vers un serveur situé dans le même pays, on observe typiquement 10 à 30 ms ; vers un autre continent, 80 à 250 ms. Au-delà, la **vitesse de la lumière dans la fibre** (environ 200 000 km/s) impose une limite physique que nul réglage ne contourne.
:::

Une règle de diagnostic en découle : on teste **de proche en proche**. On commence par `ping 127.0.0.1` (la pile réseau de la machine), puis la passerelle, puis une adresse publique, puis un nom. Le premier maillon qui ne répond pas désigne la zone à examiner.

## traceroute : le chemin pas à pas

`traceroute` (sous Windows : `tracert`) liste **tous les routeurs traversés** jusqu'à la destination. Il exploite le TTL.

1. Il envoie un paquet avec un **TTL de 1**. Le premier routeur le décrémente à 0, le jette et renvoie un message ICMP *Time exceeded* : on connaît le saut 1.
2. Il envoie un paquet avec un **TTL de 2** : il passe le premier routeur, meurt au deuxième, qui se signale à son tour.
3. Et ainsi de suite, en augmentant le TTL, jusqu'à ce que la destination elle-même réponde.

```mermaid
%% caption: traceroute fait grandir le TTL pour faire parler chaque routeur
sequenceDiagram
  participant A as Machine A
  participant R1 as Routeur 1
  participant R2 as Routeur 2
  participant B as Destination B
  A->>R1: Paquet TTL=1
  R1-->>A: ICMP Time exceeded
  A->>R1: Paquet TTL=2
  R1->>R2: TTL=1 après décrémentation
  R2-->>A: ICMP Time exceeded
  A->>R1: Paquet TTL=3
  R1->>R2: TTL=2
  R2->>B: TTL=1
  B-->>A: Réponse de la destination
```

Voici une sortie commentée :

```text
$ traceroute example.org
traceroute to example.org (93.184.216.34), 30 hops max, 60 byte packets
 1  192.168.1.1 (192.168.1.1)  1.2 ms  1.0 ms  0.9 ms
 2  10.20.0.1 (10.20.0.1)  8.5 ms  8.1 ms  8.3 ms
 3  * * *
 4  93.184.216.34 (93.184.216.34)  14.0 ms  14.2 ms  13.9 ms
```

- saut 1 : votre box ; saut 2 : le réseau de l'opérateur ;
- saut 3 : `* * *` signifie **aucune réponse** : ce routeur ne renvoie pas d'ICMP (filtré). Ce n'est pas forcément une panne, car la suite du chemin répond au saut 4 ;
- une augmentation brutale du temps entre deux sauts localise souvent une liaison lente.

```fill
title: Lire un ping
instructions: Complétez le texte à partir de la sortie vue plus haut.
text: |-
  Le délai aller-retour d'un paquet s'appelle le {{RTT}}. Avec un TTL reçu de 56 et un TTL initial de 64, la réponse a traversé {{8}} routeurs.
  Un `ping` envoie des messages ICMP de type {{8}} (Echo request) et reçoit des messages de type {{0}} (Echo reply).
```

```match
title: Messages ICMP
pairs:
  - [Echo request, "Type 8, envoyé par ping"]
  - [Echo reply, "Type 0, réponse au ping"]
  - [Time exceeded, "Type 11, le TTL est tombé à zéro"]
  - [Destination unreachable, "Type 3, cible inaccessible"]
```

## Quiz de fin de leçon

```quiz
title: Quiz — ICMP, ping et traceroute
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quel message ICMP les routeurs renvoient-ils à `traceroute` quand le TTL tombe à 0 ?
    choices:
      - text: Echo reply
      - text: Destination unreachable
        feedback: Ce message signale un réseau, une machine ou un port inaccessible, non l'expiration du TTL.
      - text: Time exceeded
        correct: true
      - text: Redirect
    explanation: Le message Time exceeded (type 11) est la clé du fonctionnement de traceroute.
    difficulty: moyen
  - type: numeric
    prompt: Vous recevez une réponse de ping avec `ttl=117`. En supposant un TTL initial de 128, combien de routeurs ont été traversés ?
    answer: 11
    tolerance: 0
    explanation: 128 − 117 = 11 routeurs.
    difficulty: moyen
  - type: truefalse
    prompt: Un ping sans réponse prouve que la machine cible est éteinte.
    answer: false
    explanation: La cible peut filtrer ICMP, un pare-feu peut bloquer le trafic, ou une route retour peut manquer. Il faut tester d'autres éléments.
    difficulty: facile
  - type: short
    prompt: Quelle est la commande équivalente à `traceroute` sous Windows ?
    answers:
      - tracert
    placeholder: Une commande
    explanation: "`tracert` fonctionne selon le même principe, mais utilise ICMP par défaut, alors que `traceroute` sous Linux emploie UDP."
    difficulty: facile
  - type: multiple
    prompt: Une ligne de traceroute affiche `* * *`. Que peut-on en conclure ?
    choices:
      - text: Ce routeur n'a pas renvoyé de message ICMP Time exceeded
        correct: true
      - text: Le chemin est forcément coupé à ce niveau
        feedback: Si la suite du chemin répond, le paquet est bien passé, ce routeur filtre simplement ICMP.
      - text: Le routeur ou un pare-feu filtre peut-être ICMP
        correct: true
      - text: La destination est inaccessible
    explanation: Un saut muet n'est pas forcément un problème. Ce qui compte, c'est que les sauts suivants répondent ou non.
    difficulty: difficile
```

:::remember À retenir
- **ICMP** transporte des messages de contrôle (couche 3) : Echo request (8) / reply (0), Destination unreachable (3), Time exceeded (11).
- `ping` mesure le **RTT** et la **perte** ; le TTL reçu donne une idée du nombre de routeurs traversés.
- `traceroute` augmente le TTL de 1 en 1 et exploite les messages *Time exceeded* ; `* * *` signale un saut muet.
- L'absence de réponse n'est pas une preuve de panne, car ICMP est souvent filtré.

Il reste à voir comment les données sont **transportées** de bout en bout : TCP et UDP.
:::
