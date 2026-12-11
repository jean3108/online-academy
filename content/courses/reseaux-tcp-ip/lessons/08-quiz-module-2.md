---
title: Quiz du module 2
summary: Vérifier votre maîtrise du calcul d'adresses, de sous-réseaux, du VLSM et d'IPv6.
duration: 20
kind: quiz
---

Ce quiz mélange des calculs et des questions de compréhension. Prenez un brouillon : les calculs de réseau se font en quelques lignes, avec la méthode du bloc.

```quiz
id: quiz-module-2
title: Quiz de synthèse — Module 2
kind: graded
description: Onze questions sur l'adressage IPv4, les sous-réseaux, le VLSM et IPv6.
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: numeric
    prompt: Combien d'hôtes utilisables comporte un réseau `/28` ?
    answer: 14
    tolerance: 0
    explanation: 32 − 28 = 4 bits d'hôte, soit 16 adresses, moins l'adresse réseau et la diffusion, donc 14 hôtes.
    difficulty: facile
  - type: short
    prompt: Quelle est l'adresse réseau de `172.16.37.200/21` ?
    answers:
      - 172.16.32.0
      - 172.16.32.0/21
    placeholder: Format a.b.c.d
    explanation: Un /21 laisse 3 bits d'hôte dans le troisième octet, d'où un bloc de 8. Le multiple de 8 inférieur ou égal à 37 est 32, d'où `172.16.32.0`.
    difficulty: difficile
  - type: single
    prompt: Quel est le masque correspondant à un préfixe `/21` ?
    choices:
      - text: 255.255.240.0
        feedback: C'est le masque d'un /20. Comptez 8 + 8 + 5 = 21 bits à 1.
      - text: 255.255.252.0
      - text: 255.255.248.0
        correct: true
      - text: 255.255.255.248
    explanation: 21 = 8 + 8 + 5. Le troisième octet contient 5 bits à 1 (11111000), soit 248.
    difficulty: moyen
  - type: short
    prompt: Quelle est l'adresse de diffusion de `10.4.77.200/20` ?
    answers:
      - 10.4.79.255
    placeholder: Format a.b.c.d
    explanation: Le /20 fait des blocs de 16 dans le troisième octet. 77 est dans le bloc 64 à 79, d'où la diffusion `10.4.79.255`.
    difficulty: moyen
  - type: matching
    prompt: Associez chaque préfixe au nombre d'hôtes utilisables.
    pairs:
      - left: /30
        right: 2 hôtes
      - left: /29
        right: 6 hôtes
      - left: /26
        right: 62 hôtes
      - left: /24
        right: 254 hôtes
    explanation: Hôtes = 2^(32 − préfixe) − 2. Par exemple, /29 laisse 3 bits d'hôte, soit 8 adresses et 6 hôtes.
    difficulty: facile
  - type: short
    prompt: |-
      Dans `192.168.0.0/24`, on attribue en VLSM des blocs pour 60, 30 et 10 hôtes, du plus grand au plus petit. Quelle est l'adresse réseau (avec son préfixe) du bloc pour 10 hôtes ?
    answers:
      - 192.168.0.96/28
    placeholder: Format a.b.c.d/p
    explanation: 60 hôtes tiennent dans un /26 (192.168.0.0/26), 30 hôtes dans un /27 (192.168.0.64/27) et 10 hôtes dans un /28, placé juste après, à `192.168.0.96/28`.
    difficulty: difficile
  - type: ordering
    prompt: Remettez dans l'ordre les étapes d'un plan d'adressage VLSM.
    items:
      - Trier les besoins du plus grand au plus petit
      - Calculer le préfixe de chaque besoin
      - Attribuer les blocs successifs depuis le début du réseau
      - Vérifier l'absence de chevauchement
    explanation: On commence par trier, puis on dimensionne, on place et enfin on contrôle.
    difficulty: moyen
  - type: truefalse
    prompt: L'adresse `172.32.5.1` est une adresse privée au sens de la RFC 1918.
    answer: false
    explanation: La plage privée 172.16.0.0/12 s'arrête à 172.31.255.255. Le 32 est en dehors, l'adresse est donc publique.
    difficulty: moyen
  - type: single
    prompt: Quelle est la forme abrégée de `fe80:0000:0000:0000:0202:b3ff:fe1e:8329` ?
    choices:
      - text: "`fe80::202:b3ff:fe1e:8329`"
        correct: true
      - text: "`fe80::0202::fe1e:8329`"
        feedback: Le `::` ne peut apparaître qu'une fois et l'adresse a perdu des groupes.
      - text: "`fe8::202:b3ff:fe1e:8329`"
        feedback: On supprime les zéros de tête d'un groupe, pas les zéros de queue (`fe80` reste `fe80`).
      - text: "`fe80:0:0:0:202:b3ff:fe1e:8329::`"
    explanation: Les trois groupes nuls consécutifs deviennent `::`, et les zéros de tête de `0202` sont supprimés.
    difficulty: moyen
  - type: multiple
    prompt: Lesquelles de ces affirmations sur IPv6 sont exactes ?
    choices:
      - text: Un réseau local utilise en pratique un préfixe /64
        correct: true
      - text: IPv6 utilise ARP pour découvrir les adresses MAC
        feedback: C'est NDP, fondé sur ICMPv6, qui remplace ARP.
      - text: Il n'y a plus de diffusion, elle est remplacée par le multicast
        correct: true
      - text: Une machine peut avoir à la fois une adresse lien-local et une adresse globale
        correct: true
    explanation: Chaque interface a au moins une adresse lien-local, souvent complétée d'une adresse globale. La diffusion n'existe plus et NDP remplace ARP.
    difficulty: moyen
  - type: numeric
    prompt: Combien de sous-réseaux `/26` contient un réseau `/22` ?
    answer: 16
    tolerance: 0
    explanation: 26 − 22 = 4 bits empruntés, et 2⁴ = 16 sous-réseaux.
    difficulty: moyen
```

:::remember À retenir
Les calculs d'adressage s'apprennent par répétition : refaites les exemples avec d'autres préfixes et vérifiez-les avec le module `ipaddress`.

Le module suivant s'intéresse à la manière dont les paquets **traversent** les réseaux : routage, ICMP, TCP et UDP.
:::
