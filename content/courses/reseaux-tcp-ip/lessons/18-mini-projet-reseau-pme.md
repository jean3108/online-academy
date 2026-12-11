---
title: Mini-projet, concevoir le réseau d'une petite entreprise
summary: Dimensionner un plan d'adressage VLSM, la table de routage, le DHCP et les règles du pare-feu d'une PME, puis vérifier votre travail par script.
duration: 75
kind: project
---

Vous êtes technicien réseau dans une petite société d'impression 3D, « Atelier Lumière ». Elle emménage dans de nouveaux locaux et vous confie la conception du réseau. L'opérateur lui a attribué un bloc d'adresses privées : `172.20.0.0/24`. À vous de le découper, d'attribuer les passerelles, de prévoir DHCP et DNS, puis de définir les règles du pare-feu. Ce projet réunit tout le cours.

**Objectifs du projet**

- Construire un plan d'adressage VLSM sans chevauchement ni gaspillage excessif.
- Choisir passerelles, plages DHCP et services (DNS) pour chaque sous-réseau.
- Écrire une table de routage et une politique de pare-feu cohérentes.
- Vérifier le tout avec un script Python utilisant `ipaddress`.

## Étape 0 : le cahier des charges

| Sous-réseau | Contenu | Besoin en adresses (hôtes) |
| --- | --- | --- |
| Invités | Wi-Fi pour les visiteurs et clients | 100 |
| Bureaux | postes de l'administration et des commerciaux | 60 |
| Atelier | imprimantes 3D, postes de production | 28 |
| Serveurs | fichiers, impression, intranet | 10 |
| Liaison | lien entre le routeur interne et le pare-feu de bordure | 2 |

Contraintes de l'entreprise :

- les invités doivent pouvoir accéder à Internet, **et à rien d'autre** ;
- les bureaux et l'atelier accèdent aux serveurs et à Internet ;
- seuls les bureaux (administration) peuvent administrer les serveurs en SSH ;
- tout trafic non prévu est refusé.

```mermaid
%% caption: Architecture cible de l'Atelier Lumière
graph TD
  NET((Internet)) --- FW{Pare-feu de bordure + NAT}
  FW ---|Liaison| R[Routeur interne]
  R --- INV[Invités]
  R --- BUR[Bureaux]
  R --- ATE[Atelier]
  R --- SRV[Serveurs<br/>DNS, fichiers, impression]
```

## Étape 1 : le plan d'adressage VLSM

Appliquez la méthode de la leçon 6 : trier les besoins du plus grand au plus petit, calculer le préfixe, attribuer les blocs consécutifs depuis `172.20.0.0`.

```parsons
title: Les étapes du plan d'adressage
instructions: Remettez dans l'ordre les étapes de la démarche.
language: text
lines:
  - Lister les besoins en hôtes de chaque sous-réseau
  - Trier les besoins du plus grand au plus petit
  - Calculer le plus petit préfixe de chaque besoin
  - Attribuer les blocs à la suite depuis 172.20.0.0
  - Noter pour chaque bloc la passerelle, la diffusion et la plage d'hôtes
  - Vérifier l'absence de chevauchement
```

Complétez votre propre tableau avant de regarder la solution. Puis testez votre plan avec le script suivant.

```exercise
title: Vérifier un plan d'adressage
language: python
instructions: |-
  Écrivez `verifier_plan(reseau, besoins, plan)` qui renvoie la **liste des problèmes** détectés (liste vide si le plan est correct).

  - `reseau` : chaîne CIDR du bloc d'origine, par exemple `"172.20.0.0/24"` ;
  - `besoins` : dictionnaire `{nom: nombre_d_hotes}` ;
  - `plan` : dictionnaire `{nom: sous_reseau_cidr}`.

  Les problèmes à détecter, sous forme de chaînes de caractères :

  1. un sous-réseau **en dehors** du bloc d'origine : la chaîne contient le mot `hors` ;
  2. un sous-réseau **trop petit** pour son besoin (hôtes utilisables insuffisants) : la chaîne contient `trop petit` ;
  3. deux sous-réseaux qui **se chevauchent** : la chaîne contient `chevauche`.

  Pour chaque paire qui se chevauche, signalez le problème **une seule fois**.
starter: |-
  import ipaddress

  def verifier_plan(reseau, besoins, plan):
      problemes = []
      # À compléter
      return problemes
solution: |-
  import ipaddress

  def verifier_plan(reseau, besoins, plan):
      base = ipaddress.ip_network(reseau)
      problemes = []
      reseaux = {nom: ipaddress.ip_network(cidr) for nom, cidr in plan.items()}
      for nom, net in reseaux.items():
          if not net.subnet_of(base):
              problemes.append(f"{nom} : {net} est hors de {base}")
          hotes = net.num_addresses - 2
          if hotes < besoins.get(nom, 0):
              problemes.append(f"{nom} : {net} est trop petit ({hotes} hôtes pour {besoins[nom]})")
      noms = list(reseaux)
      for i, a in enumerate(noms):
          for b in noms[i + 1:]:
              if reseaux[a].overlaps(reseaux[b]):
                  problemes.append(f"{a} chevauche {b}")
      return problemes
tests: |-
  besoins = {"Invités": 100, "Bureaux": 60, "Atelier": 28, "Serveurs": 10, "Liaison": 2}
  bon = {"Invités": "172.20.0.0/25", "Bureaux": "172.20.0.128/26", "Atelier": "172.20.0.192/27",
         "Serveurs": "172.20.0.224/28", "Liaison": "172.20.0.240/30"}
  assert verifier_plan("172.20.0.0/24", besoins, bon) == []
  petit = dict(bon, Bureaux="172.20.0.128/27")
  p = verifier_plan("172.20.0.0/24", besoins, petit)
  assert any("trop petit" in x for x in p)
  hors = dict(bon, Serveurs="172.21.0.0/28")
  assert any("hors" in x for x in verifier_plan("172.20.0.0/24", besoins, hors))
  chev = dict(bon, Atelier="172.20.0.128/26")
  p = verifier_plan("172.20.0.0/24", besoins, chev)
  assert sum("chevauche" in x for x in p) == 1
  assert verifier_plan("172.20.0.0/24", {"A": 5}, {"A": "172.20.0.0/29"}) == []
hints:
  - "`ipaddress.ip_network(...)` convertit un texte en réseau ; `net.num_addresses - 2` donne le nombre d'hôtes utilisables."
  - "Les méthodes `subnet_of(autre)` et `overlaps(autre)` répondent aux deux autres vérifications."
  - Pour parcourir chaque paire une seule fois, utilisez deux boucles imbriquées, la seconde commençant après l'indice de la première.
```

Utilisez cette fonction avec **votre** plan : elle doit renvoyer une liste vide.

```accordion
items:
  - title: Solution du plan d'adressage
    md: |-
      | Sous-réseau | Besoin | Préfixe | Réseau | Masque | Passerelle | Plage d'hôtes | Diffusion |
      | --- | --- | --- | --- | --- | --- | --- | --- |
      | Invités | 100 | /25 | 172.20.0.0/25 | 255.255.255.128 | 172.20.0.1 | .1 à .126 | 172.20.0.127 |
      | Bureaux | 60 | /26 | 172.20.0.128/26 | 255.255.255.192 | 172.20.0.129 | .129 à .190 | 172.20.0.191 |
      | Atelier | 28 | /27 | 172.20.0.192/27 | 255.255.255.224 | 172.20.0.193 | .193 à .222 | 172.20.0.223 |
      | Serveurs | 10 | /28 | 172.20.0.224/28 | 255.255.255.240 | 172.20.0.225 | .225 à .238 | 172.20.0.239 |
      | Liaison | 2 | /30 | 172.20.0.240/30 | 255.255.255.252 | 172.20.0.241 (routeur interne) | .241 à .242 | 172.20.0.243 |

      Les adresses `172.20.0.244` à `172.20.0.255` restent libres pour la croissance. La convention « la passerelle est la première adresse utilisable » est courante, mais d'autres conventions (dernière adresse) sont valables, pourvu qu'elle soit la même partout.
```

## Étape 2 : passerelles et plages DHCP

Dans chaque sous-réseau, la **première adresse utilisable** est celle de l'interface du routeur (la passerelle). Quelques adresses suivantes sont **réservées** à des équipements fixes (imprimantes, bornes Wi-Fi), et le reste est distribué par **DHCP**.

```fill
title: Passerelles et diffusion
instructions: Complétez les adresses du sous-réseau Atelier (172.20.0.192/27).
code: true
text: |-
  Passerelle : 172.20.0.{{193}}
  Dernier hôte utilisable : 172.20.0.{{222}}
  Diffusion : 172.20.0.{{223}}
  Nombre d'hôtes utilisables : {{30}}
```

```exercise
title: Calculer la plage DHCP d'un sous-réseau
language: python
instructions: |-
  Écrivez `plage_dhcp(cidr, reservees)` qui renvoie un tuple `(debut, fin)` de chaînes : la **première** et la **dernière** adresse distribuées par DHCP. Les `reservees` premières adresses utilisables (la passerelle et les équipements fixes) sont exclues ; la plage va jusqu'à la dernière adresse utilisable du sous-réseau.

  Exemple : `plage_dhcp("172.20.0.128/26", 10)` renvoie `("172.20.0.139", "172.20.0.190")`.

  Si les adresses réservées couvrent tout le réseau, la fonction lève `ValueError`.
starter: |-
  import ipaddress

  def plage_dhcp(cidr, reservees):
      # À compléter
      pass
solution: |-
  import ipaddress

  def plage_dhcp(cidr, reservees):
      hotes = list(ipaddress.ip_network(cidr).hosts())
      if reservees >= len(hotes):
          raise ValueError("aucune adresse disponible pour le DHCP")
      return (str(hotes[reservees]), str(hotes[-1]))
tests: |-
  assert plage_dhcp("172.20.0.128/26", 10) == ("172.20.0.139", "172.20.0.190")
  assert plage_dhcp("172.20.0.0/25", 5) == ("172.20.0.6", "172.20.0.126")
  assert plage_dhcp("172.20.0.192/27", 1) == ("172.20.0.194", "172.20.0.222")
  try:
      plage_dhcp("172.20.0.240/30", 2)
      assert False, "ValueError attendue"
  except ValueError:
      pass
hints:
  - "`list(reseau.hosts())` donne la liste des hôtes utilisables."
  - L'indice de la première adresse distribuée est égal au nombre d'adresses réservées.
```

:::info Le DNS de l'entreprise
Les serveurs de noms internes se trouvent dans le sous-réseau Serveurs (par exemple `172.20.0.226`). Le DHCP annonce cette adresse aux postes des Bureaux et de l'Atelier. Les invités reçoivent plutôt un DNS public, car ils n'ont pas à connaître les noms internes.
:::

## Étape 3 : la table de routage du routeur interne

Le routeur interne possède cinq interfaces : une dans chaque sous-réseau. Les réseaux directement connectés sont ajoutés automatiquement. Il lui faut une **route par défaut** vers le pare-feu de bordure, à l'autre bout de la liaison.

````accordion
items:
  - title: Table de routage attendue
    md: |-
      ```text
      172.20.0.0/25    dev inv0    scope link
      172.20.0.128/26  dev bur0    scope link
      172.20.0.192/27  dev ate0    scope link
      172.20.0.224/28  dev srv0    scope link
      172.20.0.240/30  dev lia0    scope link
      default via 172.20.0.242 dev lia0
      ```
      Les cinq premières lignes sont les réseaux connectés ; la dernière envoie tout le reste (Internet) vers `172.20.0.242`, l'interface du pare-feu de bordure. Le pare-feu, lui, doit connaître le chemin **retour** vers `172.20.0.0/24` : une route statique `172.20.0.0/24 via 172.20.0.241`.
````

## Étape 4 : la politique de pare-feu

Traduisez le cahier des charges en règles ordonnées sur le routeur interne. Rappel : la première règle qui correspond s'applique, et la politique finale est **refuser**.

```match
title: Règle et intention
instructions: Associez chaque règle à son objectif.
pairs:
  - [Autoriser Bureaux vers Serveurs en SSH, Administration des serveurs]
  - [Autoriser Atelier vers Serveurs sur les ports de fichiers et d'impression, Accès aux ressources de production]
  - [Refuser Invités vers tous les réseaux internes, Cloisonnement du Wi-Fi visiteurs]
  - [Autoriser tout vers Internet via NAT, Accès web]
  - [Refuser tout le reste, Politique par défaut]
```

```accordion
items:
  - title: Jeu de règles proposé
    md: |-
      | N° | Action | Source | Destination | Service |
      | --- | --- | --- | --- | --- |
      | 1 | Autoriser | Bureaux 172.20.0.128/26 | Serveurs 172.20.0.224/28 | TCP 22 (SSH) |
      | 2 | Autoriser | Bureaux et Atelier | Serveurs 172.20.0.224/28 | fichiers (TCP 445) et impression (TCP 631) |
      | 3 | Refuser | Invités 172.20.0.0/25 | 172.20.0.0/24 (tous les réseaux internes) | tous |
      | 4 | Autoriser | 172.20.0.0/24 | n'importe laquelle | TCP 80, TCP 443, UDP et TCP 53 |
      | 5 | Refuser | n'importe laquelle | n'importe laquelle | tous |

      La règle 3 est placée **avant** la règle 4 : la règle 4 autorise tout le bloc `172.20.0.0/24`, invités compris, à joindre n'importe quelle destination. Sans la règle 3 placée avant, les invités atteindraient donc les serveurs. Le pare-feu de bordure applique en plus le **NAT/PAT** pour les sorties vers Internet.
```

## Étape 5 : valider la conception

Avant de rendre votre dossier, parcourez cette liste :

- [ ] Le plan d'adressage passe `verifier_plan` sans problème.
- [ ] Chaque sous-réseau a sa passerelle, sa diffusion et sa plage DHCP documentées.
- [ ] La table de routage du routeur interne contient les réseaux connectés et une route par défaut.
- [ ] Le pare-feu applique « refuser par défaut » et les invités ne joignent pas les réseaux internes.
- [ ] Vous pouvez expliquer, avec Wireshark, ce que verrait un poste des Bureaux qui ouvre `https://exemple.org` : DNS, SYN vers le port 443, TLS puis HTTP.

:::success Pour aller plus loin
Que se passe-t-il si l'entreprise embauche 40 personnes de plus ? Quel sous-réseau doit grandir, et lequel peut absorber la croissance sans toucher aux autres ? Les adresses libres de `172.20.0.244` à `172.20.0.255` suffisent-elles ? (Indice : non, il faudrait réattribuer un bloc plus grand, d'où l'intérêt de prévoir une marge dès le départ.)
:::

:::remember À retenir
- Un projet réseau suit toujours la même démarche : **besoins**, **plan d'adressage**, **routage**, **services** (DHCP, DNS), **sécurité**.
- Un plan VLSM se **vérifie par un script** : tailles suffisantes, aucun chevauchement, tout dans le bloc d'origine.
- Les règles de pare-feu s'ordonnent du plus spécifique au plus général, avec un refus final.

Vous pouvez maintenant passer le quiz final pour valider l'ensemble du cours.
:::
