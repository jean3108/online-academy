---
title: Introduction à IPv6
summary: Lire et abréger une adresse IPv6, reconnaître ses types et comprendre comment elle cohabite avec IPv4.
duration: 30
kind: lesson
---

IPv4 offre environ 4,3 milliards d'adresses. Cela paraissait immense en 1981, mais avec des smartphones, des montres, des caméras et des capteurs, la réserve publique est épuisée depuis plus de dix ans. La solution durable s'appelle **IPv6** : des adresses de 128 bits, soit de quoi donner un réseau complet à chaque grain de sable. Voyons comment la lire sans paniquer.

**Objectifs de la leçon**

- Lire et abréger une adresse IPv6.
- Reconnaître les principaux types d'adresses : globale, lien-local, unique locale, multicast.
- Expliquer comment IPv4 et IPv6 cohabitent et ce qui change par rapport à IPv4.

## Une adresse de 128 bits

Une adresse IPv6 est écrite en **8 groupes de 16 bits** (4 chiffres hexadécimaux), séparés par `:`.

`2001:0db8:0000:0000:0000:ff00:0042:8329`

Deux règles permettent de l'abréger :

1. dans chaque groupe, on supprime les **zéros de tête** : `0db8` devient `db8`, `0042` devient `42` ;
2. **une seule fois** par adresse, on remplace la plus longue suite de groupes nuls consécutifs par `::`.

Cela donne `2001:db8::ff00:42:8329`.

:::warning Le « :: » ne peut apparaître qu'une fois
Sinon, il serait impossible de savoir combien de groupes nuls remplace chaque `::`. L'adresse `2001::db8::1` est donc invalide.
:::

```python run
import ipaddress

adresse = ipaddress.ip_address("2001:0db8:0000:0000:0000:ff00:0042:8329")
print("Abrégée   :", adresse.compressed)
print("Développée:", adresse.exploded)
print("Version   :", adresse.version)
print("Bouclage  :", ipaddress.ip_address("::1").is_loopback)
```

## Préfixes et types d'adresses

Comme en IPv4, on utilise un **préfixe** noté `/n`. La convention est simple : un réseau local utilise en pratique un **/64** : les 64 premiers bits identifient le sous-réseau, les 64 derniers l'interface.

Un fournisseur d'accès attribue souvent un **/56** ou un **/48** à un client, ce qui laisse 256 ou 65 536 sous-réseaux /64. On ne se demande plus si on a assez d'adresses, on organise les réseaux de manière claire.

| Type | Préfixe | Rôle |
| --- | --- | --- |
| Globale (unicast) | `2000::/3` | adresse routable sur Internet |
| Lien-local | `fe80::/10` | valable uniquement sur le lien, obligatoire sur chaque interface |
| Unique locale (ULA) | `fc00::/7` (en pratique `fd00::/8`) | équivalent des adresses privées IPv4 |
| Multicast | `ff00::/8` | groupes de machines |
| Bouclage | `::1/128` | la machine elle-même |
| Documentation | `2001:db8::/32` | exemples dans les cours et les documents |

:::definition Adresse lien-local
Chaque interface IPv6 se donne automatiquement une adresse commençant par `fe80::`. Elle sert aux échanges **sur le lien** (voisins, passerelle) et n'est jamais routée. Elle remplace avec bonheur l'`169.254.x.x` d'IPv4.
:::

## Ce qui change par rapport à IPv4

- **Plus de diffusion** : elle est remplacée par le multicast. Les messages ne dérangent que les machines concernées.
- **Plus d'ARP** : le protocole **NDP** (*Neighbor Discovery Protocol*, fondé sur ICMPv6) découvre les voisins et les routeurs.
- **Autoconfiguration** : avec **SLAAC**, une machine fabrique sa propre adresse à partir du préfixe annoncé par le routeur. Le DHCPv6 reste possible.
- **En-tête simplifié** de taille fixe (40 octets) : le routage est plus rapide.
- **Pas de NAT nécessaire** : chaque machine peut avoir une adresse globale. La protection repose alors sur le pare-feu, non sur la traduction d'adresses.

Pendant la transition, la plupart des réseaux utilisent la **double pile** (*dual stack*) : chaque machine a une adresse IPv4 et une adresse IPv6, et choisit selon la disponibilité.

```mermaid
%% caption: Une machine en double pile choisit IPv6 ou IPv4 selon le serveur
graph TD
  PC[Machine en double pile<br/>IPv4 + IPv6] --> Q{Le serveur a-t-il<br/>une adresse IPv6 ?}
  Q -- oui --> V6[Connexion en IPv6]
  Q -- non --> V4[Connexion en IPv4]
```

## Comment une machine obtient son adresse

Avec **SLAAC**, le déroulement est le suivant. La machine commence par se donner une adresse lien-local `fe80::…`. Elle envoie ensuite un message *Router Solicitation* en multicast, auquel le routeur répond par un *Router Advertisement* qui annonce le préfixe du réseau (par exemple `2001:db8:1:2::/64`) et la passerelle. La machine complète le préfixe par un identifiant d'interface de 64 bits, et vérifie par NDP qu'aucune autre machine n'utilise déjà cette adresse.

Autrefois, l'identifiant était calculé à partir de l'adresse MAC (méthode EUI-64), ce qui permettait de suivre un appareil d'un réseau à l'autre. Les systèmes actuels génèrent plutôt des identifiants **aléatoires et temporaires** (les « extensions de confidentialité »). Il est donc normal de voir **plusieurs adresses IPv6** sur une même interface : une lien-local, une globale stable et une ou plusieurs temporaires.

```text
$ ip -6 addr show dev eth0
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP qlen 1000
    inet6 2001:db8:1:2:a00:27ff:fe4e:66a1/64 scope global dynamic mngtmpaddr
    inet6 fe80::a00:27ff:fe4e:66a1/64 scope link
```

Lisez cette sortie : `scope global` indique une adresse routable, `scope link` une adresse valable uniquement sur le lien, et `/64` le préfixe du réseau local. Pour tester la connectivité, `ping -6 adresse` (ou `ping6` sur de vieux systèmes) joue le rôle du `ping` IPv4 ; pour joindre une adresse lien-local, il faut préciser l'interface, par exemple `ping fe80::1%eth0`, car la même adresse `fe80::1` peut exister sur chaque lien de la machine.

```exercise
title: Reconnaître le type d'une adresse IPv6
language: python
instructions: |-
  Écrivez `type_ipv6(adresse)` qui renvoie une chaîne parmi :

  - `"bouclage"` pour `::1` ;
  - `"lien-local"` pour `fe80::/10` ;
  - `"unique-locale"` pour `fc00::/7` ;
  - `"multicast"` pour `ff00::/8` ;
  - `"globale"` pour `2000::/3` ;
  - `"autre"` dans tous les autres cas.

  Utilisez le module `ipaddress` et testez dans cet ordre.
starter: |-
  import ipaddress

  def type_ipv6(adresse):
      # À compléter
      pass
solution: |-
  import ipaddress

  def type_ipv6(adresse):
      a = ipaddress.IPv6Address(adresse)
      if a == ipaddress.IPv6Address("::1"):
          return "bouclage"
      for nom, prefixe in [
          ("lien-local", "fe80::/10"),
          ("unique-locale", "fc00::/7"),
          ("multicast", "ff00::/8"),
          ("globale", "2000::/3"),
      ]:
          if a in ipaddress.IPv6Network(prefixe):
              return nom
      return "autre"
tests: |-
  assert type_ipv6("::1") == "bouclage"
  assert type_ipv6("fe80::1ff:fe23:4567:890a") == "lien-local"
  assert type_ipv6("fd12:3456:789a::1") == "unique-locale"
  assert type_ipv6("ff02::1") == "multicast"
  assert type_ipv6("2001:db8::10") == "globale"
  assert type_ipv6("2a01:e0a::5") == "globale"
  assert type_ipv6("::") == "autre"
hints:
  - "`ipaddress.IPv6Address(texte)` convertit un texte en adresse ; l'opérateur `in` teste l'appartenance à un `IPv6Network`."
  - "`fe80::/10` couvre de `fe80::` à `febf:ffff:...`."
```

```exercise
title: Combien de sous-réseaux /64 ?
language: python
instructions: |-
  Écrivez `nb_sous_reseaux_64(prefixe)` qui renvoie le nombre de sous-réseaux /64 contenus dans un bloc de préfixe donné (entre 0 et 64).

  Exemples : `nb_sous_reseaux_64(48)` renvoie `65536` ; `nb_sous_reseaux_64(56)` renvoie `256` ; `nb_sous_reseaux_64(64)` renvoie `1`.
starter: |-
  def nb_sous_reseaux_64(prefixe):
      # À compléter
      pass
solution: |-
  def nb_sous_reseaux_64(prefixe):
      return 2 ** (64 - prefixe)
tests: |-
  assert nb_sous_reseaux_64(48) == 65536
  assert nb_sous_reseaux_64(56) == 256
  assert nb_sous_reseaux_64(64) == 1
  assert nb_sous_reseaux_64(60) == 16
hints:
  - Chaque bit entre le préfixe et le /64 double le nombre de sous-réseaux.
```

```match
title: Adresses IPv6 et leur rôle
instructions: Associez chaque préfixe ou adresse à son usage.
pairs:
  - [fe80::/10, Adresse lien-local]
  - [2000::/3, Adresses globales routables]
  - [ff00::/8, Multicast]
  - [fd00::/8, "Adresses uniques locales, équivalent du privé"]
  - ["::1", Bouclage]
```

```flashcards
title: IPv6 en bref
cards:
  - front: Taille d'une adresse IPv6
    back: 128 bits, soit 8 groupes de 16 bits notés en hexadécimal.
  - front: NDP
    back: Neighbor Discovery Protocol, qui remplace ARP en IPv6 grâce à ICMPv6.
  - front: SLAAC
    back: Autoconfiguration sans état, l'adresse est fabriquée à partir du préfixe annoncé par le routeur.
  - front: Double pile
    back: Une machine utilise en parallèle IPv4 et IPv6.
  - front: Préfixe d'un réseau local
    back: /64 en pratique.
```

## Quiz de fin de leçon

```quiz
title: Quiz — Introduction à IPv6
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quelle est la forme abrégée correcte de `2001:0db8:0000:0000:0000:0000:0000:0001` ?
    choices:
      - text: "`2001::db8::1`"
        feedback: On ne peut utiliser `::` qu'une seule fois.
      - text: "`2001:db8:0:1`"
        feedback: Cette adresse n'a que 4 groupes, la compression doit conserver 8 groupes une fois développée.
      - text: "`2001:db8::1`"
        correct: true
      - text: "`2001:db8:1`"
    explanation: On supprime les zéros de tête et on remplace la suite de 5 groupes nuls par `::`.
    difficulty: moyen
  - type: truefalse
    prompt: IPv6 utilise toujours la diffusion (broadcast) pour joindre toutes les machines d'un réseau.
    answer: false
    explanation: IPv6 n'a plus de diffusion. On utilise le multicast, par exemple `ff02::1` pour toutes les machines du lien.
    difficulty: facile
  - type: numeric
    prompt: Un fournisseur vous attribue un préfixe `/56`. Combien de réseaux /64 pouvez-vous créer ?
    answer: 256
    tolerance: 0
    explanation: 64 − 56 = 8 bits disponibles pour numéroter les sous-réseaux, et 2⁸ = 256.
    difficulty: moyen
  - type: single
    prompt: Quel protocole remplace ARP en IPv6 ?
    choices:
      - text: NDP, fondé sur ICMPv6
        correct: true
      - text: DHCPv6
      - text: DNS
      - text: SLAAC
        feedback: SLAAC sert à configurer l'adresse d'une machine, non à découvrir l'adresse de niveau 2 d'un voisin.
    explanation: NDP gère la découverte des voisins et des routeurs par des messages ICMPv6.
    difficulty: moyen
  - type: multiple
    prompt: Quelles adresses ne sont **pas** routables sur Internet ?
    choices:
      - text: "`fe80::1`"
        correct: true
      - text: "`fd00:1234::1`"
        correct: true
      - text: "`2a01:e0a::5`"
      - text: "`::1`"
        correct: true
    explanation: Lien-local, unique locale et bouclage restent locales. Les adresses de `2000::/3` sont globales.
    difficulty: moyen
```

:::remember À retenir
- Une adresse IPv6 fait **128 bits** (8 groupes hexadécimaux) ; on abrège les zéros de tête et un seul `::`.
- Un réseau local utilise un **/64** ; types principaux : globale `2000::/3`, lien-local `fe80::/10`, unique locale `fc00::/7`, multicast `ff00::/8`.
- Plus de diffusion ni d'ARP : multicast et **NDP**. L'autoconfiguration se fait avec **SLAAC**.
- IPv4 et IPv6 cohabitent en **double pile**.

Le quiz de module vous attend : calculs de sous-réseaux, VLSM et IPv6.
:::
