---
title: Quiz du module 1
summary: Vérifier votre maîtrise des couches, de l'encapsulation, d'Ethernet et d'ARP.
duration: 15
kind: quiz
---

Ce quiz de synthèse couvre le rôle d'un réseau, les modèles en couches, Ethernet, les adresses MAC et ARP. Prenez votre temps : l'explication de chaque réponse vous aide à consolider les notions.

```quiz
id: quiz-module-1
title: Quiz de synthèse — Module 1
kind: graded
description: Dix questions sur les couches, l'encapsulation, Ethernet et ARP.
settings:
  passingScore: 70
  shuffleChoices: true
  feedback: immediate
questions:
  - type: single
    prompt: Quelle est la différence essentielle entre un commutateur et un routeur ?
    choices:
      - text: Le routeur travaille en couche 2, le commutateur en couche 3
        feedback: C'est l'inverse, un commutateur lit les MAC (couche 2) et un routeur lit les adresses IP (couche 3).
      - text: Le commutateur est sans fil, le routeur est filaire
      - text: Le commutateur relie des machines d'un même réseau, le routeur relie des réseaux différents
        correct: true
      - text: Il n'y en a aucune, ce sont des synonymes
    explanation: Le commutateur travaille avec les adresses MAC à l'intérieur d'un réseau, le routeur avec les adresses IP entre réseaux.
    difficulty: facile
  - type: numeric
    prompt: Combien de secondes au minimum pour transférer 1 200 Mo sur une liaison à 480 Mb/s ?
    answer: 20
    tolerance: 0
    unit: s
    explanation: 1 200 × 8 = 9 600 Mbits, divisés par 480 Mb/s donne 20 s.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque protocole à sa couche dans le modèle TCP/IP.
    pairs:
      - left: DNS
        right: Application
      - left: UDP
        right: Transport
      - left: ICMP
        right: Internet
      - left: Wi-Fi
        right: Accès réseau
    explanation: DNS est un protocole applicatif ; UDP est un protocole de transport ; ICMP accompagne IP dans la couche internet ; le Wi-Fi définit couches 1 et 2, c'est-à-dire l'accès réseau.
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de la désencapsulation à la réception d'une trame.
    items:
      - La carte réseau reçoit les bits
      - La couche liaison vérifie le FCS et retire l'en-tête Ethernet
      - La couche internet lit l'en-tête IP et le retire
      - La couche transport lit l'en-tête TCP et livre les données à l'application
    explanation: La désencapsulation suit le chemin inverse de l'encapsulation, du bas vers le haut.
    difficulty: moyen
  - type: truefalse
    prompt: Un concentrateur (hub) apprend les adresses MAC et envoie chaque trame seulement au bon port.
    answer: false
    explanation: C'est le commutateur qui construit une table d'adresses MAC. Le hub répète les signaux sur tous les ports.
    difficulty: facile
  - type: single
    prompt: Quelle est la taille de l'en-tête et de la fin d'une trame Ethernet (adresses, type et FCS, sans VLAN) ?
    choices:
      - text: 14 octets d'en-tête et 4 octets de FCS
        correct: true
      - text: 20 octets d'en-tête et 4 octets de FCS
        feedback: 20 octets est la taille de l'en-tête IPv4, pas celle de l'en-tête Ethernet.
      - text: 12 octets en tout
      - text: 6 octets d'en-tête seulement
    explanation: 6 + 6 + 2 = 14 octets d'en-tête, plus 4 octets de FCS à la fin.
    difficulty: moyen
  - type: multiple
    prompt: Lesquelles sont des adresses MAC de diffusion ou de groupe (non unicast) ?
    choices:
      - text: "`ff:ff:ff:ff:ff:ff`"
        correct: true
      - text: "`01:00:5e:7f:00:01`"
        correct: true
      - text: "`00:1a:2b:3c:4d:5e`"
      - text: "`02:00:00:00:00:01`"
        feedback: Le bit de poids faible du premier octet (02 en binaire 00000010) est à 0, c'est donc une adresse unicast.
    explanation: Une adresse est de groupe lorsque le bit de poids faible du premier octet vaut 1 (01 ou ff). 00 et 02 se terminent par un bit à 0.
    difficulty: difficile
  - type: short
    prompt: Quelle abréviation désigne la taille maximale d'un paquet IP sur une liaison Ethernet (1 500 octets) ?
    answers:
      - MTU
    placeholder: Trois lettres
    explanation: La MTU (*Maximum Transmission Unit*) vaut 1 500 octets en Ethernet. Ne la confondez pas avec le MSS, qui concerne les données TCP.
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre le dialogue qui permet à une machine d'obtenir la MAC d'un voisin.
    items:
      - Requête ARP diffusée sur le réseau local
      - Le voisin concerné reconnaît son adresse IP
      - Réponse ARP envoyée en unicast
      - Mise à jour du cache ARP de l'émetteur
    explanation: La requête est diffusée, seule la cible répond, et le résultat est mémorisé dans le cache.
    difficulty: moyen
  - type: single
    prompt: "Une panne : le voyant du port est éteint, rien ne répond. À quelle couche commencez-vous la recherche ?"
    choices:
      - text: Couche 7, vérifier l'application
      - text: Couche 4, vérifier les ports
      - text: Couche 3, vérifier la table de routage
        feedback: Sans lien physique, rien de ce qui est au-dessus ne peut fonctionner. On remonte les couches en partant du bas.
      - text: Couche 1, vérifier le câble et le branchement
        correct: true
    explanation: Un voyant éteint pointe d'abord vers un problème physique (câble, prise, carte). On remonte ensuite les couches.
    difficulty: facile
```

:::remember À retenir
Si vous avez moins de 70 %, relisez les leçons 2 et 3 : l'encapsulation et le rôle exact de ARP sont des classiques d'examen.

Le module suivant traite de l'**adressage IP** : vous allez enfin calculer.
:::
