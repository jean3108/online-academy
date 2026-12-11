---
title: Les modèles OSI et TCP/IP
summary: Comprendre pourquoi on découpe la communication en couches et comment un message est encapsulé.
duration: 30
kind: lesson
---

Quand vous envoyez un courriel, vous ne vous préoccupez ni du câble, ni de la façon dont les bits sont codés, ni du chemin suivi. Cette simplicité existe parce que la communication est **découpée en couches** : chacune rend un service à la couche du dessus et s'appuie sur celle du dessous. Savoir dans quelle couche se situe une panne, c'est déjà la moitié du diagnostic.

**Objectifs de la leçon**

- Nommer les 7 couches du modèle OSI et les 4 couches du modèle TCP/IP, et les mettre en correspondance.
- Associer un protocole ou un équipement à sa couche.
- Décrire l'encapsulation et calculer la taille d'une trame.

## Pourquoi des couches ?

Imaginez l'envoi d'un colis : vous écrivez la lettre, vous la mettez dans une enveloppe avec l'adresse, la poste la place dans un sac, le transporteur charge le sac dans un camion. Chaque acteur ne s'occupe que de son étape et ignore le détail des autres. Les réseaux fonctionnent pareil.

Les avantages de cette organisation :

- **Indépendance** : on peut changer le Wi-Fi par de la fibre sans modifier le navigateur.
- **Simplicité** : chaque couche résout un problème précis.
- **Interopérabilité** : des constructeurs différents fabriquent des équipements compatibles.

## Le modèle OSI à 7 couches

Le modèle **OSI** (*Open Systems Interconnection*) est un modèle de référence à 7 couches. Le tableau les liste de la couche 7 (la plus proche de l'utilisateur) à la couche 1 (le support).

| N° | Couche | Rôle | Unité de données | Exemples |
| --- | --- | --- | --- | --- |
| 7 | Application | services offerts aux programmes | données | HTTP, DNS, SMTP |
| 6 | Présentation | format, chiffrement, compression | données | TLS (en partie), codage de caractères |
| 5 | Session | ouverture et suivi du dialogue | données | gestion de sessions |
| 4 | Transport | communication de bout en bout, ports | segment (TCP) / datagramme (UDP) | TCP, UDP |
| 3 | Réseau | adressage logique et routage | paquet | IP, ICMP, routeur |
| 2 | Liaison de données | communication sur un même réseau local | trame | Ethernet, Wi-Fi, ARP, commutateur |
| 1 | Physique | transmission des bits | bits | câble, fibre, ondes radio |

## Le modèle TCP/IP à 4 couches

Le modèle **TCP/IP** est celui qui a réellement été implémenté sur Internet. Il regroupe certaines couches d'OSI.

```mermaid
%% caption: Correspondance entre les modèles OSI et TCP/IP
graph TB
  subgraph OSI
    O7[7 Application]
    O6[6 Présentation]
    O5[5 Session]
    O4[4 Transport]
    O3[3 Réseau]
    O2[2 Liaison]
    O1[1 Physique]
  end
  subgraph TCPIP[TCP/IP]
    T4[Application]
    T3[Transport]
    T2[Internet]
    T1[Accès réseau]
  end
  O7 --- T4
  O6 --- T4
  O5 --- T4
  O4 --- T3
  O3 --- T2
  O2 --- T1
  O1 --- T1
```

Retenez : **application = couches 5 à 7**, **transport = 4**, **internet = 3**, **accès réseau = 1 et 2**.

:::tip Où situer un équipement ?
Un câble ou un répéteur : couche 1. Un commutateur : couche 2. Un routeur : couche 3. Un pare-feu applicatif, lui, peut aller jusqu'à la couche 7.
:::

```match
title: Chaque protocole à sa couche TCP/IP
instructions: Associez le protocole à la couche du modèle TCP/IP à laquelle il appartient.
pairs:
  - [HTTP, Application]
  - [TCP, Transport]
  - [IP, Internet]
  - [Ethernet, Accès réseau]
  - [DNS, Application]
```

## L'encapsulation

Quand une application envoie des données, chaque couche **ajoute son propre en-tête** (parfois aussi une fin) avant de passer le tout à la couche inférieure. C'est l'**encapsulation**. À la réception, chaque couche retire son en-tête : c'est la **désencapsulation**.

```mermaid
%% caption: Encapsulation d'une requête web
graph TD
  A["Données applicatives (requête HTTP)"] --> B["Segment TCP = en-tête TCP + données"]
  B --> C["Paquet IP = en-tête IP + segment"]
  C --> D["Trame Ethernet = en-tête + paquet + FCS"]
  D --> E["Bits sur le câble"]
```

Les tailles typiques des en-têtes sans option :

- en-tête **TCP** : 20 octets ;
- en-tête **IPv4** : 20 octets ;
- en-tête **Ethernet** : 14 octets, suivi d'une séquence de contrôle (**FCS**) de 4 octets.

Ainsi, une trame Ethernet transporte au maximum **1 500 octets** de charge utile (la **MTU**, *Maximum Transmission Unit*). Comme l'en-tête IP (20) et l'en-tête TCP (20) occupent 40 octets, il reste **1 460 octets** de données applicatives par segment : c'est le **MSS**.

:::definition MTU et MSS
La **MTU** est la taille maximale d'un paquet IP sur une liaison (1 500 octets en Ethernet). Le **MSS** est la taille maximale des données TCP dans un segment : MTU − 20 − 20 = 1 460 octets.
:::

```python run
donnees = 1000          # octets de données applicatives
tcp, ip, eth, fcs = 20, 20, 14, 4

segment = donnees + tcp
paquet = segment + ip
trame = paquet + eth + fcs
print("Segment TCP :", segment, "octets")
print("Paquet IP   :", paquet, "octets")
print("Trame       :", trame, "octets")
```

```exercise
title: Taille d'une trame et nombre de trames
language: python
instructions: |-
  On suppose des en-têtes sans option : TCP 20 octets, IPv4 20 octets, Ethernet 14 octets + FCS 4 octets.

  1. Écrivez `taille_trame(donnees)` qui renvoie la taille totale (en octets) de la trame qui transporte `donnees` octets de données applicatives.
  2. Écrivez `nb_trames(donnees)` qui renvoie le nombre de trames nécessaires pour envoyer `donnees` octets, sachant qu'un segment contient au plus 1 460 octets de données. Pour 0 octet, renvoyez 0.

  Exemple : `taille_trame(1000)` renvoie `1058` et `nb_trames(3000)` renvoie `3`.
starter: |-
  MSS = 1460

  def taille_trame(donnees):
      # À compléter
      pass

  def nb_trames(donnees):
      # À compléter
      pass
solution: |-
  MSS = 1460

  def taille_trame(donnees):
      return donnees + 20 + 20 + 14 + 4

  def nb_trames(donnees):
      return (donnees + MSS - 1) // MSS
tests: |-
  assert taille_trame(1000) == 1058
  assert taille_trame(1460) == 1518
  assert nb_trames(3000) == 3
  assert nb_trames(1460) == 1
  assert nb_trames(1461) == 2
  assert nb_trames(0) == 0
hints:
  - Additionnez les données et les quatre blocs d'en-tête ou de fin.
  - Il faut arrondir à l'entier supérieur le résultat de donnees / 1460.
  - Astuce sans module math, (donnees + 1459) // 1460 arrondit vers le haut.
```

```parsons
title: Le chemin d'un message à l'émission
instructions: Remettez les étapes d'envoi dans l'ordre, de l'application au câble.
language: text
lines:
  - L'application produit les données
  - La couche transport ajoute l'en-tête TCP et crée un segment
  - La couche internet ajoute l'en-tête IP et crée un paquet
  - La couche accès réseau ajoute l'en-tête Ethernet et crée une trame
  - La carte réseau envoie les bits sur le support
```

## Diagnostiquer avec les couches

Le modèle en couches est un excellent outil de diagnostic : on remonte ou on descend les couches jusqu'à trouver la panne.

:::example Le site ne s'affiche pas
1. **Couche 1** : le câble est-il branché, le voyant allumé ? 
2. **Couche 2** : la carte réseau est-elle active, la machine voit-elle le commutateur ?
3. **Couche 3** : avez-vous une adresse IP, arrivez-vous à joindre la passerelle ?
4. **Couche 4** : le port du service est-il ouvert ?
5. **Couche 7** : le service web répond-il correctement ?
:::

```fill
title: Compléter le vocabulaire
instructions: Complétez avec les termes de la leçon.
text: |-
  L'ajout successif d'en-têtes par chaque couche à l'émission s'appelle l'{{encapsulation}}.
  Une unité de données de la couche liaison s'appelle une {{trame}}, celle de la couche réseau un {{paquet}}.
  La taille maximale d'un paquet IP sur Ethernet est la {{MTU}}.
```

## Quiz de fin de leçon

```quiz
title: Quiz — Modèles OSI et TCP/IP
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Dans quelle couche du modèle OSI travaille un commutateur Ethernet classique ?
    choices:
      - text: Couche 1, physique
      - text: Couche 2, liaison de données
        correct: true
      - text: Couche 3, réseau
        feedback: C'est le routeur qui travaille en couche 3. Le commutateur lit les adresses MAC, qui sont de couche 2.
      - text: Couche 4, transport
    explanation: Le commutateur décide à partir des adresses MAC des trames, donc en couche 2.
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre les unités de données, de la plus « haute » à la plus « basse », lors de l'envoi d'une page web.
    items:
      - Données HTTP
      - Segment TCP
      - Paquet IP
      - Trame Ethernet
    explanation: Chaque couche encapsule la donnée reçue de la couche supérieure dans sa propre unité.
    difficulty: moyen
  - type: numeric
    prompt: Sans option, quelle est la taille maximale (en octets) des données applicatives dans un segment TCP sur Ethernet (MTU de 1 500) ?
    answer: 1460
    tolerance: 0
    unit: octets
    explanation: 1 500 moins 20 octets d'en-tête IP moins 20 octets d'en-tête TCP donne 1 460 octets (le MSS).
    difficulty: moyen
  - type: truefalse
    prompt: Dans le modèle TCP/IP, les couches session, présentation et application d'OSI forment une seule couche application.
    answer: true
    explanation: TCP/IP ne distingue pas ces trois couches, il les regroupe dans la couche application.
    difficulty: facile
  - type: short
    prompt: Comment appelle-t-on le processus par lequel chaque couche ajoute son en-tête à l'émission ?
    answers:
      - encapsulation
      - l'encapsulation
    placeholder: Un mot
    explanation: Encapsulation à l'émission, désencapsulation à la réception.
    difficulty: facile
```

:::remember À retenir
- OSI compte **7 couches**, TCP/IP **4** (application, transport, internet, accès réseau).
- Commutateur = couche 2, routeur = couche 3, TCP/UDP = couche 4, HTTP/DNS = couche 7.
- L'**encapsulation** ajoute un en-tête par couche ; MTU Ethernet = 1 500 octets, MSS TCP = 1 460.
- Pour diagnostiquer, on remonte les couches une à une.

La leçon suivante descend dans les couches basses : la trame Ethernet, l'adresse MAC et le protocole ARP.
:::
