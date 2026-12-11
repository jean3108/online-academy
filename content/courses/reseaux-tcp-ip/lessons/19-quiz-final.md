---
title: Quiz final du cours
summary: Valider l'ensemble des compétences du cours en 15 questions.
duration: 30
kind: quiz
---

Ce quiz final porte sur tout le cours : couches et encapsulation, Ethernet et ARP, adressage et sous-réseaux, routage, ICMP, TCP et UDP, DNS et DHCP, HTTP, TLS, NAT, sécurité et diagnostic. Le seuil de réussite est de 70 %. Prenez un brouillon pour les calculs, et vérifiez-les ensuite avec le module `ipaddress` si vous le souhaitez.

```quiz
id: quiz-final
title: Quiz final — Réseaux informatiques et TCP/IP
kind: final
description: Quinze questions couvrant l'ensemble du cours.
settings:
  passingScore: 70
  shuffleChoices: true
  feedback: end
questions:
  - type: single
    prompt: À quelle couche du modèle OSI travaille un routeur ?
    choices:
      - text: Couche 2, liaison de données
        feedback: C'est la couche d'un commutateur, qui raisonne sur les adresses MAC.
      - text: Couche 3, réseau
        correct: true
      - text: Couche 4, transport
      - text: Couche 7, application
    explanation: Un routeur décide à partir des adresses IP, qui appartiennent à la couche réseau.
    difficulty: facile
  - type: truefalse
    prompt: Un commutateur apprend l'emplacement des machines en observant les adresses MAC sources des trames qu'il reçoit.
    answer: true
    explanation: Il enregistre « telle adresse MAC se trouve derrière tel port » dans sa table d'adresses MAC, puis n'envoie plus les trames qu'au bon port.
    difficulty: facile
  - type: numeric
    prompt: Combien de trames Ethernet faut-il au minimum pour envoyer 4 000 octets de données applicatives par TCP, sachant que le MSS est de 1 460 octets ?
    answer: 3
    tolerance: 0
    explanation: 4 000 ÷ 1 460 vaut environ 2,74, il faut donc arrondir à 3 segments, donc 3 trames.
    difficulty: moyen
  - type: short
    prompt: Quelle est l'adresse réseau de `192.168.20.150/26` ?
    answers:
      - 192.168.20.128
      - 192.168.20.128/26
    placeholder: Format a.b.c.d
    explanation: Un /26 découpe le dernier octet en blocs de 64 (0, 64, 128, 192). 150 appartient au bloc qui commence à 128.
    difficulty: facile
  - type: numeric
    prompt: Combien d'hôtes utilisables comporte un réseau /22 ?
    answer: 1022
    tolerance: 0
    explanation: 32 − 22 = 10 bits d'hôte, soit 1 024 adresses, moins l'adresse réseau et la diffusion.
    difficulty: moyen
  - type: single
    prompt: Quel est le masque d'un préfixe /29 ?
    choices:
      - text: 255.255.255.240
        feedback: C'est le masque d'un /28.
      - text: 255.255.255.248
        correct: true
      - text: 255.255.255.252
      - text: 255.255.255.224
    explanation: 29 = 8 + 8 + 8 + 5. Le dernier octet contient 5 bits à 1 (11111000), soit 248.
    difficulty: moyen
  - type: short
    prompt: |-
      Dans `10.1.0.0/24`, on attribue en VLSM, du plus grand au plus petit, des blocs pour 120, 50 puis 12 hôtes. Quelle est l'adresse (avec préfixe) du bloc pour 12 hôtes ?
    answers:
      - 10.1.0.192/28
    placeholder: Format a.b.c.d/p
    explanation: 120 hôtes tiennent dans un /25 (10.1.0.0/25), 50 hôtes dans un /26 (10.1.0.128/26), 12 hôtes dans un /28 placé juste après, à `10.1.0.192/28`.
    difficulty: difficile
  - type: single
    prompt: Laquelle de ces adresses est une adresse privée ?
    choices:
      - text: 172.32.10.5
        feedback: La plage privée 172.16.0.0/12 s'arrête à 172.31.255.255.
      - text: 11.0.0.9
      - text: 172.31.255.1
        correct: true
      - text: 192.169.1.1
    explanation: 172.31.255.1 est dans 172.16.0.0/12. Les autres adresses sont publiques.
    difficulty: facile
  - type: single
    prompt: Quel préfixe utilise-t-on en pratique pour un réseau local IPv6 ?
    choices:
      - text: /48
      - text: /56
      - text: /64
        correct: true
      - text: /128
        feedback: Un /128 désigne une seule adresse.
    explanation: Les 64 premiers bits identifient le réseau, les 64 derniers l'interface, ce qui permet notamment l'autoconfiguration SLAAC.
    difficulty: moyen
  - type: single
    prompt: |-
      Un routeur a les routes suivantes : `0.0.0.0/0 via A`, `172.16.0.0/12 via B`, `172.16.8.0/21 via C`. Où part un paquet pour `172.16.12.5` ?
    choices:
      - text: Vers A
      - text: Vers B
      - text: Vers C
        correct: true
        feedback: 172.16.8.0/21 couvre 172.16.8.0 à 172.16.15.255, le 12 est bien dedans.
      - text: Il est rejeté
    explanation: "Les trois routes correspondent. La plus précise (/21) l'emporte. Remarque : 172.16.8.0/21 couvre de 172.16.8.0 à 172.16.15.255, et 12 y est inclus. C'est donc C."
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de l'ouverture d'une page HTTPS.
    items:
      - Résolution DNS du nom
      - Poignée de main TCP
      - Poignée de main TLS
      - Requête HTTP
    explanation: DNS donne l'adresse, TCP établit la connexion, TLS sécurise le canal, puis HTTP transporte la requête.
    difficulty: moyen
  - type: numeric
    prompt: Une réponse de ping arrive avec `ttl=118`. En supposant un TTL initial de 128, combien de routeurs ont été traversés ?
    answer: 10
    tolerance: 0
    explanation: 128 − 118 = 10 routeurs.
    difficulty: facile
  - type: matching
    prompt: Associez chaque protocole à son numéro de port par défaut.
    pairs:
      - left: SSH
        right: TCP 22
      - left: DNS
        right: UDP 53
      - left: HTTPS
        right: TCP 443
      - left: DHCP (serveur)
        right: UDP 67
    explanation: Ce sont des ports bien connus. Le DNS utilise aussi TCP 53 pour les réponses volumineuses.
    difficulty: facile
  - type: single
    prompt: |-
      Un pare-feu contient dans l'ordre : 1) autoriser tout le trafic venant du réseau `192.168.0.0/16`, 2) refuser le port TCP 23, 3) refuser tout. Un poste `192.168.4.8` tente une connexion Telnet (TCP 23). Quel est le résultat ?
    choices:
      - text: Refusé par la règle 2
        feedback: La règle 1 correspond d'abord, la lecture s'arrête à la première correspondance.
      - text: Autorisé par la règle 1
        correct: true
      - text: Refusé par la règle 3
      - text: Autorisé par défaut, faute de règle précise
    explanation: Les règles sont évaluées dans l'ordre. La règle 1 correspond, la connexion est donc autorisée. Pour bloquer Telnet, il faudrait placer la règle 2 avant la règle 1.
    difficulty: difficile
  - type: single
    prompt: |-
      Depuis un poste, `ping 203.0.113.10` répond, la résolution du nom du site donne bien `203.0.113.10`, mais `curl https://site` aboutit à « Connection timed out » après un long délai. Quelle est la cause la plus probable ?
    choices:
      - text: Le serveur DNS est défaillant
        feedback: Le nom est résolu correctement, ce n'est pas le DNS.
      - text: La passerelle par défaut est absente
        feedback: Le ping vers l'adresse réussit, la passerelle fonctionne.
      - text: Un pare-feu laisse passer ICMP mais jette les paquets vers le port 443
        correct: true
      - text: Le câble est débranché
    explanation: Le chemin IP fonctionne et le nom est résolu, il reste le port. Un délai dépassé évoque un filtrage silencieux, alors qu'un refus immédiat (`Connection refused`) évoquerait un service arrêté.
    difficulty: difficile
```

:::remember Félicitations
Si vous avez dépassé 70 %, vous maîtrisez les fondamentaux de TCP/IP : couches, adressage, routage, transport, services et sécurité. Pour continuer, essayez de **capturer vos propres paquets** avec Wireshark, de configurer un petit réseau virtuel, et de passer au routage et à la commutation avancés (VLAN, OSPF).
:::
