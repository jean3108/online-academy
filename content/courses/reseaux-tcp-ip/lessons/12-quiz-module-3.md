---
title: Quiz du module 3
summary: Vérifier votre maîtrise du routage, d'ICMP, de TCP et d'UDP.
duration: 15
kind: quiz
---

Ce quiz de synthèse porte sur le chemin des paquets (routage, ICMP) et leur transport (TCP, UDP). Lisez bien les énoncés : plusieurs questions demandent d'appliquer une règle à un cas concret.

```quiz
id: quiz-module-3
title: Quiz de synthèse — Module 3
kind: graded
description: Dix questions sur le routage, ICMP, TCP et UDP.
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Table de routage d'un routeur : `0.0.0.0/0 via 10.0.0.1`, `192.168.0.0/16 via 10.0.0.2`, `192.168.5.0/24 via 10.0.0.3`. Vers quel prochain saut part un paquet destiné à `192.168.5.77` ?
    choices:
      - text: 10.0.0.1
      - text: 10.0.0.2
        feedback: Cette route correspond mais elle est moins précise (/16) que la route en /24.
      - text: 10.0.0.3
        correct: true
      - text: Le paquet est rejeté
    explanation: Les trois routes correspondent. Le plus long préfixe (/24) l'emporte.
    difficulty: moyen
  - type: truefalse
    prompt: Un routeur laisse passer une diffusion de niveau 2 (`ff:ff:ff:ff:ff:ff`) d'un réseau vers un autre.
    answer: false
    explanation: Le routeur sépare les domaines de diffusion. Les diffusions de niveau 2 s'arrêtent à ses interfaces.
    difficulty: facile
  - type: short
    prompt: Quelle commande Linux affiche la table de routage ?
    answers:
      - ip route
      - ip r
      - ip route show
      - route -n
      - netstat -rn
    placeholder: Une commande
    explanation: "`ip route` est la commande moderne ; `route -n` et `netstat -rn` sont des équivalents plus anciens."
    difficulty: facile
  - type: numeric
    prompt: Une réponse de ping arrive avec `ttl=61` depuis un serveur dont le TTL initial est 64. Combien de routeurs le paquet a-t-il traversés ?
    answer: 3
    tolerance: 0
    explanation: 64 − 61 = 3 routeurs, chacun ayant retranché 1 au TTL.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque outil ou message à son rôle.
    pairs:
      - left: ping
        right: Tester la joignabilité et mesurer le RTT
      - left: traceroute
        right: Lister les routeurs traversés
      - left: ICMP Time exceeded
        right: Signaler que le TTL est tombé à 0
      - left: ICMP type 3
        right: Signaler une destination inaccessible
    explanation: ping repose sur Echo request et reply ; traceroute exploite les messages Time exceeded ; le type 3 signale une cible inaccessible.
    difficulty: moyen
  - type: single
    prompt: Quel est le rôle principal d'un numéro de port ?
    choices:
      - text: Identifier le programme ou service destinataire sur une machine
        correct: true
      - text: Identifier la machine de destination
        feedback: C'est le rôle de l'adresse IP. Le port désigne un service sur cette machine.
      - text: Désigner le câble utilisé
      - text: Chiffrer la communication
    explanation: L'adresse IP désigne la machine, le port désigne le programme visé sur celle-ci.
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre l'ouverture, un échange de données puis la fermeture d'une connexion TCP.
    items:
      - SYN
      - SYN-ACK
      - ACK
      - Échange de données
      - FIN
    explanation: La poignée de main établit la connexion, les données circulent, puis chaque sens est fermé par FIN.
    difficulty: moyen
  - type: multiple
    prompt: Lesquels de ces protocoles utilisent habituellement UDP ?
    choices:
      - text: DNS (requêtes courtes)
        correct: true
      - text: HTTP/1.1
        feedback: HTTP/1.1 s'appuie sur TCP. Seul HTTP/3 utilise QUIC, donc UDP.
      - text: DHCP
        correct: true
      - text: SSH
    explanation: DNS et DHCP échangent de petits messages, ce qui convient bien à UDP. HTTP/1.1 et SSH ont besoin de la fiabilité de TCP.
    difficulty: moyen
  - type: numeric
    prompt: Un serveur reçoit un segment de données avec `seq = 3001` et 500 octets. Quelle valeur de `ack` renvoie-t-il ?
    answer: 3501
    tolerance: 0
    explanation: L'accusé annonce le prochain octet attendu, 3001 + 500 = 3501.
    difficulty: moyen
  - type: single
    prompt: Une machine joint son voisin du même réseau mais aucun site sur Internet. Quelle est la cause la plus probable ?
    choices:
      - text: La carte réseau est en panne
        feedback: Si la carte était en panne, la machine ne joindrait pas non plus son voisin.
      - text: Le port source est trop élevé
      - text: Le câble est trop long
      - text: La passerelle par défaut est absente ou incorrecte
        correct: true
    explanation: Le trafic local fonctionne, donc couches 1 et 2 sont saines. Ce qui sort du réseau dépend de la passerelle par défaut.
    difficulty: difficile
```

:::remember À retenir
Au prochain module, vous découvrirez les **services** qui rendent le réseau utilisable au quotidien : DNS, DHCP, HTTP, TLS, NAT, ainsi que la sécurité et le diagnostic.
:::
