---
title: Quiz du module 4
summary: Vérifier votre maîtrise de DNS, DHCP, HTTP, TLS, NAT, des pare-feux, du Wi-Fi et du diagnostic.
duration: 20
kind: quiz
---

Ce quiz de synthèse couvre les services réseau, la sécurité et le diagnostic. Plusieurs questions sont des scénarios de panne : appuyez-vous sur la méthode « du bas vers le haut ».

```quiz
id: quiz-module-4
title: Quiz de synthèse — Module 4
kind: graded
description: Onze questions sur DNS, DHCP, HTTP, TLS, NAT, pare-feu, Wi-Fi et diagnostic.
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: matching
    prompt: Associez chaque protocole à son port par défaut.
    pairs:
      - left: DNS
        right: 53
      - left: HTTP
        right: 80
      - left: HTTPS
        right: 443
      - left: SSH
        right: 22
    explanation: Ce sont des ports « bien connus » à retenir. DHCP utilise 67 et 68 en UDP.
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre les messages DHCP.
    items:
      - Discover
      - Offer
      - Request
      - Acknowledge
    explanation: Le client diffuse sa recherche, le serveur propose, le client accepte et le serveur confirme.
    difficulty: facile
  - type: single
    prompt: Quel enregistrement DNS faut-il créer pour que `blog.exemple.fr` soit un alias de `www.exemple.fr` ?
    choices:
      - text: A
        feedback: Un enregistrement A associe un nom directement à une adresse IPv4, sans alias.
      - text: CNAME
        correct: true
      - text: MX
      - text: PTR
    explanation: Un CNAME renvoie vers un autre nom. Le client résout ensuite ce nom.
    difficulty: moyen
  - type: truefalse
    prompt: Un site en HTTPS avec un certificat valide est forcément un site honnête.
    answer: false
    explanation: Le certificat atteste du nom de domaine et protège les échanges, pas des intentions du propriétaire du site.
    difficulty: facile
  - type: single
    prompt: Dans un PAT, trois machines internes accèdent au même serveur web. Qu'est-ce qui permet à la box de distinguer les réponses ?
    choices:
      - text: L'adresse IP publique, différente pour chaque machine
      - text: Le port source externe attribué à chaque connexion
        correct: true
      - text: L'adresse MAC du serveur
      - text: Le numéro de VLAN
        feedback: Les VLAN séparent des réseaux locaux et n'interviennent pas dans la traduction d'adresses.
    explanation: La table de traduction associe chaque port externe à un couple (adresse privée, port privé).
    difficulty: moyen
  - type: short
    prompt: Quelle famille de codes HTTP désigne une erreur du serveur ? (Écrivez le motif, par exemple « 2xx ».)
    answers:
      - 5xx
      - 5XX
    placeholder: Un motif comme 2xx
    explanation: Les 5xx signalent une erreur côté serveur (500, 502, 503). Les 4xx sont des erreurs du client.
    difficulty: facile
  - type: single
    prompt: |-
      Un pare-feu a les règles suivantes dans l'ordre : 1) autoriser tout le trafic venant de `10.0.0.0/8`, 2) refuser tout TCP vers le port 22, 3) refuser tout le reste. Une machine `10.1.2.3` tente d'ouvrir une connexion SSH (TCP 22) vers le serveur. Quel est le résultat ?
    choices:
      - text: Refusé par la règle 2
        feedback: La règle 1 correspond avant la règle 2, et la lecture s'arrête à la première correspondance.
      - text: Autorisé par la règle 1
        correct: true
      - text: Refusé par la règle 3
      - text: Autorisé par défaut
    explanation: Les règles sont lues de haut en bas. La règle 1 correspond (source 10.1.2.3), donc le trafic est autorisé, l'interdiction de SSH n'est jamais évaluée.
    difficulty: difficile
  - type: multiple
    prompt: Lesquelles de ces mesures renforcent la sécurité d'un réseau d'entreprise ?
    choices:
      - text: Segmenter le réseau en VLAN et filtrer entre les zones
        correct: true
      - text: Placer les serveurs publics dans une DMZ
        correct: true
      - text: Autoriser tout le trafic sortant et entrant, puis bloquer au cas par cas
        feedback: "La bonne pratique est inverse : tout refuser et n'autoriser que le nécessaire."
      - text: Chiffrer les accès distants (SSH, VPN)
        correct: true
    explanation: Segmentation, DMZ et chiffrement sont des mesures éprouvées. La politique doit être « refuser par défaut ».
    difficulty: moyen
  - type: single
    prompt: Quel est aujourd'hui le choix recommandé pour sécuriser un réseau Wi-Fi ?
    choices:
      - text: WEP avec une clé de 128 bits
        feedback: WEP est cassé, quelle que soit la taille de la clé.
      - text: Réseau ouvert avec une page de connexion
      - text: WPA3 (ou WPA2) avec une phrase de passe longue
        correct: true
      - text: Masquer le SSID et filtrer les adresses MAC
    explanation: WPA3 ou WPA2 avec phrase de passe longue. Masquer le SSID ou filtrer les MAC n'offre qu'une protection illusoire.
    difficulty: facile
  - type: short
    prompt: Quelle commande Linux liste les ports TCP et UDP à l'écoute avec des valeurs numériques ?
    answers:
      - ss -tuln
      - ss -ltun
      - ss -lntu
      - ss -tunl
      - netstat -tuln
      - netstat -lntu
    placeholder: Une commande avec options
    explanation: "`ss -tuln` (ou son ancêtre `netstat -tuln`) affiche les sockets à l'écoute."
    difficulty: moyen
  - type: single
    prompt: |-
      Un client reçoit « Connection refused » en se connectant au port 443 d'un serveur joignable par ping. Quelle est l'explication la plus probable ?
    choices:
      - text: Un pare-feu jette silencieusement les paquets
        feedback: Avec un pare-feu qui jette les paquets, on observe plutôt un délai dépassé (timeout).
      - text: Aucun service n'écoute sur ce port, la machine répond par un RST
        correct: true
      - text: Le certificat TLS est expiré
      - text: Le DNS est défaillant
    explanation: Un refus immédiat indique que la machine répond mais qu'aucun programme n'écoute sur le port. Le DNS n'est pas en cause puisque la machine est joignable.
    difficulty: difficile
```

:::remember À retenir
Il ne reste que la mise en pratique : le **mini-projet** vous fait concevoir le réseau d'une petite entreprise avec tout ce que vous avez appris.
:::
