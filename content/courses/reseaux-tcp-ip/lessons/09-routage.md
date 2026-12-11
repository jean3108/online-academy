---
title: Le routage IP
summary: Comprendre comment un paquet trouve son chemin, lire une table de routage et configurer une route statique.
duration: 35
kind: lesson
---

Votre paquet doit aller de votre salon à un serveur situé à l'autre bout du monde. Aucun routeur ne connaît le chemin complet : chacun ne sait que **le prochain saut**. Et pourtant, le paquet arrive. Le secret tient dans un tableau très simple, la table de routage, que vous allez apprendre à lire.

**Objectifs de la leçon**

- Expliquer la décision d'envoi d'une machine : remise directe ou passage par la passerelle.
- Lire une table de routage et appliquer la règle de la route la plus spécifique.
- Écrire une route statique et distinguer routage statique et dynamique (RIP, OSPF).

## Remise directe ou passerelle

Quand une machine veut envoyer un paquet, elle se pose une seule question : **le destinataire est-il dans mon réseau ?** Elle compare l'adresse de destination à sa propre adresse en appliquant le masque.

- **Oui** : elle trouve sa MAC par ARP et envoie directement la trame (remise **directe**).
- **Non** : elle envoie le paquet à sa **passerelle par défaut** (le routeur), dont elle obtient la MAC par ARP.

```mermaid
%% caption: Décision d'envoi d'une machine
flowchart TD
  A[Paquet à envoyer] --> B{Destination dans mon réseau ?}
  B -- oui --> C[ARP sur l'adresse de destination, envoi direct]
  B -- non --> D[ARP sur l'adresse de la passerelle, envoi au routeur]
```

:::definition Passerelle par défaut
La passerelle par défaut (*default gateway*) est l'adresse IP du routeur local par lequel passe tout le trafic à destination d'autres réseaux. Sans elle (ou avec une adresse erronée), la machine ne joint que son propre réseau.
:::

```python run
import ipaddress

def meme_reseau(ip1, ip2, prefixe):
    reseau = ipaddress.ip_network(f"{ip1}/{prefixe}", strict=False)
    return ipaddress.ip_address(ip2) in reseau

print(meme_reseau("192.168.1.37", "192.168.1.200", 24))   # True : remise directe
print(meme_reseau("192.168.1.37", "192.168.2.200", 24))   # False : passerelle
print(meme_reseau("192.168.1.37", "192.168.2.200", 22))   # True : /22 couvre 192.168.0.x à 192.168.3.x
```

## La table de routage

Chaque routeur (et chaque machine) possède une **table de routage** : une liste de lignes « pour atteindre ce réseau, passer par tel voisin ou telle interface ».

Sous Linux, la commande `ip route` l'affiche :

```text
$ ip route
default via 192.168.1.1 dev eth0 proto dhcp metric 100
10.2.0.0/16 via 192.168.1.254 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.37
```

Lecture ligne par ligne :

1. `192.168.1.0/24 dev eth0` : le réseau local est directement relié à l'interface `eth0` (remise directe) ;
2. `10.2.0.0/16 via 192.168.1.254` : pour atteindre `10.2.x.x`, il faut passer par le routeur `192.168.1.254` ;
3. `default via 192.168.1.1` : pour **tout le reste**, on passe par `192.168.1.1`. La route par défaut s'écrit `0.0.0.0/0`.

### La règle de la route la plus spécifique

Plusieurs lignes peuvent correspondre à une même destination. Le routeur applique alors le **plus long préfixe** : la route dont le masque est le plus précis l'emporte.

Pour la destination `10.2.5.9` avec la table ci-dessus :

- `10.2.0.0/16` correspond (préfixe 16) ;
- `0.0.0.0/0` correspond aussi (préfixe 0) ;
- c'est `10.2.0.0/16` qui est retenue.

```exercise
title: Choisir la bonne route
language: python
instructions: |-
  Écrivez `choisir_route(table, destination)`. La `table` est une liste de tuples `(reseau_cidr, prochain_saut)`. La fonction renvoie le prochain saut de la route qui correspond à `destination` avec le **plus long préfixe**, ou `None` si aucune route ne correspond.

  Exemple avec `table = [("0.0.0.0/0", "192.168.1.1"), ("10.2.0.0/16", "192.168.1.254")]` :
  `choisir_route(table, "10.2.5.9")` renvoie `"192.168.1.254"` ; `choisir_route(table, "8.8.8.8")` renvoie `"192.168.1.1"`.
starter: |-
  import ipaddress

  def choisir_route(table, destination):
      # À compléter
      pass
solution: |-
  import ipaddress

  def choisir_route(table, destination):
      dest = ipaddress.ip_address(destination)
      meilleure = None
      meilleur_prefixe = -1
      for cidr, saut in table:
          reseau = ipaddress.ip_network(cidr)
          if dest in reseau and reseau.prefixlen > meilleur_prefixe:
              meilleure = saut
              meilleur_prefixe = reseau.prefixlen
      return meilleure
tests: |-
  table = [("0.0.0.0/0", "192.168.1.1"), ("10.2.0.0/16", "192.168.1.254"), ("10.2.5.0/24", "192.168.1.253")]
  assert choisir_route(table, "8.8.8.8") == "192.168.1.1"
  assert choisir_route(table, "10.2.9.1") == "192.168.1.254"
  assert choisir_route(table, "10.2.5.9") == "192.168.1.253"
  assert choisir_route([("10.0.0.0/8", "A")], "172.16.0.1") is None
  assert choisir_route(table[1:], "8.8.8.8") is None
hints:
  - "`reseau.prefixlen` donne la longueur du préfixe."
  - Gardez en mémoire la meilleure route trouvée et son préfixe, et remplacez-la quand une route plus précise correspond.
  - L'opérateur `in` teste si une adresse appartient à un réseau.
```

## Ce qui change à chaque saut

Suivons un paquet de `192.168.1.37` vers `8.8.8.8`. À chaque routeur traversé, trois choses se produisent.

1. Le routeur reçoit la trame, **retire l'en-tête Ethernet**, lit l'adresse IP de destination et consulte sa table de routage.
2. Il **décrémente le TTL** de 1 et recalcule la somme de contrôle de l'en-tête IP.
3. Il **fabrique une nouvelle trame** pour le saut suivant : les adresses MAC source et destination changent à chaque lien, alors que les **adresses IP source et destination restent identiques** de bout en bout (hors NAT, que nous verrons plus loin).

Retenez cette phrase : *les adresses IP désignent les extrémités du voyage, les adresses MAC seulement le prochain pas*. C'est la raison pour laquelle la MAC d'un serveur lointain n'apparaît jamais dans votre cache ARP.

Quand une destination ne correspond à aucune route et qu'il n'existe pas de route par défaut, le routeur **jette** le paquet et renvoie à l'émetteur un message ICMP *Destination unreachable*. La table de routage d'un poste de travail est en général minuscule (réseau local et route par défaut) ; celle d'un routeur de cœur de réseau d'opérateur contient des centaines de milliers de lignes.

:::info La métrique
Lorsque deux routes de même préfixe mènent à la même destination, le routeur départage avec la **métrique** (le coût) : la plus faible gagne. Le plus long préfixe passe toujours avant la métrique.
:::

## Routage statique

Le **routage statique** consiste à saisir les routes à la main. Il est simple, prévisible, léger, mais ne s'adapte pas aux pannes : si le lien tombe, la route reste.

Ajouter une route sous Linux :

```bash
sudo ip route add 10.2.0.0/16 via 192.168.1.254
```

L'équivalent sur un routeur d'entreprise (syntaxe de type Cisco) :

```text
ip route 10.2.0.0 255.255.0.0 192.168.1.254
```

:::warning Aller ne suffit pas, il faut revenir
Le routeur de destination doit lui aussi savoir **comment répondre**. Une route aller sans route retour est la cause la plus fréquente de « le ping part mais ne revient pas ».
:::

Voici un exemple de petit réseau d'entreprise à trois routeurs.

```mermaid
%% caption: Trois routeurs reliés par des liens point à point
graph LR
  LAN1[LAN 192.168.1.0/24] --- R1[R1]
  R1 ---|10.0.12.0/30| R2[R2]
  R2 ---|10.0.23.0/30| R3[R3]
  R3 --- LAN3[LAN 192.168.3.0/24]
  R2 --- LAN2[LAN 192.168.2.0/24]
```

Pour que `LAN1` joigne `LAN3`, R1 doit avoir une route vers `192.168.3.0/24` via R2, R2 une route vers ce même réseau via R3, et le chemin inverse doit exister aussi.

## Routage dynamique : un aperçu

Dans un grand réseau, saisir toutes les routes est impraticable. Les routeurs échangent alors leurs informations grâce à des **protocoles de routage dynamique**.

| Protocole | Famille | Principe | Particularité |
| --- | --- | --- | --- |
| RIP | vecteur de distance | chaque routeur annonce sa table à ses voisins | métrique = nombre de sauts, maximum 15 : adapté aux petits réseaux |
| OSPF | état de liens | chaque routeur connaît la carte complète et calcule le plus court chemin | convergence rapide, découpage en aires, standard en entreprise |
| BGP | vecteur de chemins | échange de routes **entre opérateurs** | colonne vertébrale d'Internet |

:::info TTL : le garde-fou
Chaque paquet IP porte un compteur **TTL** (*Time To Live*). Chaque routeur le diminue de 1 et le jette à 0, ce qui évite qu'un paquet tourne indéfiniment en cas de boucle de routage. Nous l'exploitons dans la leçon sur `traceroute`.
:::

```match
title: Routage, vocabulaire
pairs:
  - [Passerelle par défaut, Routeur utilisé pour tout ce qui sort du réseau local]
  - [Route par défaut, "0.0.0.0/0"]
  - [OSPF, Protocole à état de liens utilisé en entreprise]
  - [RIP, Protocole à vecteur de distance limité à 15 sauts]
  - [Prochain saut, Routeur voisin à qui l'on remet le paquet]
```

```parsons
title: La machine envoie un paquet vers un autre réseau
instructions: Remettez les étapes dans l'ordre.
language: text
lines:
  - La machine compare l'adresse de destination à son réseau avec son masque
  - Elle constate que la destination est hors du réseau local
  - Elle fait une requête ARP pour l'adresse de la passerelle par défaut
  - Elle envoie la trame à la MAC du routeur, avec l'adresse IP de destination finale
  - Le routeur consulte sa table et transmet le paquet au prochain saut
```

## Quiz de fin de leçon

```quiz
title: Quiz — Le routage IP
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: |-
      Un routeur possède ces routes : `0.0.0.0/0 via A`, `10.0.0.0/8 via B`, `10.1.0.0/16 via C`. Où envoie-t-il un paquet pour `10.1.4.4` ?
    choices:
      - text: Vers A
      - text: Vers B
        feedback: 10.0.0.0/8 correspond bien, mais une route plus précise existe.
      - text: Vers C
        correct: true
      - text: Il hésite entre B et C et jette le paquet
    explanation: Les trois routes correspondent. Le plus long préfixe (/16) l'emporte, donc C.
    difficulty: moyen
  - type: truefalse
    prompt: Une machine qui veut joindre une adresse hors de son réseau fait une requête ARP pour l'adresse IP de destination finale.
    answer: false
    explanation: Elle fait une requête ARP pour l'adresse de sa passerelle, puisque la trame doit être remise au routeur.
    difficulty: moyen
  - type: short
    prompt: Quelle est la notation CIDR de la route par défaut IPv4 ?
    answers:
      - 0.0.0.0/0
    placeholder: Une notation CIDR
    explanation: Un préfixe de longueur 0 correspond à toute adresse, c'est donc la route la moins spécifique.
    difficulty: facile
  - type: single
    prompt: Quel protocole de routage utilise le nombre de sauts comme métrique, avec une limite à 15 ?
    choices:
      - text: RIP
        correct: true
      - text: OSPF
      - text: BGP
      - text: ARP
    explanation: RIP compte les sauts et considère 16 comme « inaccessible ». OSPF utilise un coût, et BGP des attributs de chemin.
    difficulty: facile
  - type: multiple
    prompt: Une machine en `192.168.1.37/24` n'arrive pas à joindre Internet mais joint les machines de son réseau. Quelles causes sont plausibles ?
    choices:
      - text: Passerelle par défaut absente ou erronée
        correct: true
      - text: Câble débranché
        feedback: Si le câble était débranché, elle ne joindrait pas non plus son propre réseau.
      - text: Le routeur local n'a pas de route par défaut vers l'opérateur
        correct: true
      - text: Le masque est faux et place Internet dans le même réseau
        correct: true
    explanation: Les symptômes indiquent une couche IP incomplète. Passerelle, route par défaut du routeur et masque erroné sont les suspects classiques.
    difficulty: difficile
```

:::remember À retenir
- Une machine envoie **en direct** dans son réseau, sinon à sa **passerelle par défaut**.
- Une table de routage associe un réseau à un prochain saut ; le **plus long préfixe** gagne ; `0.0.0.0/0` est la route par défaut.
- Routage **statique** : simple mais figé. **Dynamique** : RIP (sauts), OSPF (état de liens), BGP (entre opérateurs).
- Le **TTL** limite la vie d'un paquet.

Comment savoir si le chemin fonctionne ? C'est le rôle d'ICMP, `ping` et `traceroute`, dans la leçon suivante.
:::
