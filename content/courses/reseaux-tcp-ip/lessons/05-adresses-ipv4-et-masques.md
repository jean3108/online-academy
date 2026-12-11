---
title: Adresses IPv4, masques et notation CIDR
summary: Lire une adresse IPv4, en déduire son réseau, sa diffusion et sa plage d'hôtes.
duration: 35
kind: lesson
---

Votre ordinateur affiche `192.168.1.37/24`. Que signifie ce « /24 » ? Pourquoi `192.168.1.200` est joignable directement, alors que `192.168.2.200` demande de passer par le routeur ? Tout se joue dans un calcul binaire simple, qu'un technicien réseau doit pouvoir faire de tête. Cette leçon vous le fait maîtriser.

**Objectifs de la leçon**

- Convertir une adresse IPv4 entre notation décimale pointée et binaire.
- Interpréter un masque ou un préfixe CIDR (`/24`, `255.255.255.0`).
- Calculer l'adresse réseau, l'adresse de diffusion et la plage d'hôtes d'une adresse.
- Reconnaître les adresses privées et spéciales.

## Une adresse IPv4 : 32 bits

Une adresse **IPv4** est un nombre de **32 bits**, découpé en 4 octets de 8 bits et écrit en décimal, séparés par des points : c'est la **notation décimale pointée**. Chaque octet va de 0 à 255.

Pour convertir un octet, on utilise les poids des bits :

| Bit | 7 | 6 | 5 | 4 | 3 | 2 | 1 | 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Poids | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Exemple : 192 = 128 + 64, soit `11000000`. Et 168 = 128 + 32 + 8, soit `10101000`.

```python run
adresse = "192.168.10.77"
binaire = ".".join(f"{int(octet):08b}" for octet in adresse.split("."))
print(adresse)
print(binaire)
```

## Réseau et hôte : le rôle du masque

Une adresse IP se compose de deux parties : la **partie réseau** (commune à toutes les machines d'un même réseau) et la **partie hôte** (qui identifie la machine dans ce réseau). Le **masque de sous-réseau** indique où se situe la frontière : les bits à `1` désignent le réseau, les bits à `0` désignent l'hôte.

On l'écrit de deux manières équivalentes :

- en décimal : `255.255.255.0` ;
- en **notation CIDR** (*Classless Inter-Domain Routing*) : `/24`, le nombre de bits à 1.

| Préfixe | Masque | Bits d'hôte | Adresses | Hôtes utilisables |
| --- | --- | --- | --- | --- |
| /8 | 255.0.0.0 | 24 | 16 777 216 | 16 777 214 |
| /16 | 255.255.0.0 | 16 | 65 536 | 65 534 |
| /24 | 255.255.255.0 | 8 | 256 | 254 |
| /25 | 255.255.255.128 | 7 | 128 | 126 |
| /26 | 255.255.255.192 | 6 | 64 | 62 |
| /27 | 255.255.255.224 | 5 | 32 | 30 |
| /28 | 255.255.255.240 | 4 | 16 | 14 |
| /30 | 255.255.255.252 | 2 | 4 | 2 |

:::definition Adresse réseau et adresse de diffusion
Dans chaque réseau, deux adresses sont **réservées** : celle dont tous les bits d'hôte valent 0 (l'**adresse réseau**, qui désigne le réseau lui-même) et celle dont tous les bits d'hôte valent 1 (l'**adresse de diffusion**, ou *broadcast*, qui désigne toutes les machines). Le nombre d'hôtes utilisables est donc $2^h - 2$, où $h$ est le nombre de bits d'hôte.
:::

## Calculer le réseau d'une adresse

La méthode : l'**adresse réseau** s'obtient par un **ET logique** bit à bit entre l'adresse et le masque ; la **diffusion** met à 1 tous les bits d'hôte.

Prenons `192.168.10.77/26`. Le masque `/26` fait 26 bits : trois octets complets, plus 2 bits dans le dernier. Le dernier octet du masque est `11000000`, soit 192, et sa **taille de bloc** est 256 − 192 = **64**.

1. Les blocs du dernier octet commencent à 0, 64, 128, 192.
2. 77 est compris entre 64 et 127 : le réseau est `192.168.10.64`.
3. La diffusion est la dernière adresse du bloc : `192.168.10.127`.
4. Les hôtes vont de `192.168.10.65` à `192.168.10.126`, soit 62 machines.

:::tip La méthode du « bloc »
Pour un octet de masque partiel, calculez la taille du bloc (256 moins la valeur du masque). L'adresse réseau est le plus grand multiple du bloc inférieur ou égal à l'octet de l'adresse. C'est plus rapide que le binaire à l'écrit et à l'oral.
:::

Le module standard `ipaddress` de Python fait ce travail pour vous et permet de vérifier vos calculs à la main.

```python run
import ipaddress

interface = ipaddress.ip_interface("192.168.10.77/26")
reseau = interface.network
print("Réseau      :", reseau)
print("Masque      :", reseau.netmask)
print("Diffusion   :", reseau.broadcast_address)
hotes = list(reseau.hosts())
print("Hôtes       :", hotes[0], "->", hotes[-1], f"({len(hotes)} hôtes)")
```

```exercise
title: Construire un masque à partir d'un préfixe
language: python
instructions: |-
  Sans utiliser le module `ipaddress`, écrivez `masque(prefixe)` qui renvoie le masque en notation décimale pointée à partir d'un préfixe entre 0 et 32.

  Exemples : `masque(24)` renvoie `"255.255.255.0"` ; `masque(26)` renvoie `"255.255.255.192"`.

  Indice de méthode : construisez un entier de 32 bits dont les `prefixe` premiers bits valent 1, puis extrayez ses 4 octets.
starter: |-
  def masque(prefixe):
      # À compléter
      pass
solution: |-
  def masque(prefixe):
      valeur = (0xFFFFFFFF << (32 - prefixe)) & 0xFFFFFFFF
      octets = [(valeur >> decalage) & 0xFF for decalage in (24, 16, 8, 0)]
      return ".".join(str(o) for o in octets)
tests: |-
  assert masque(24) == "255.255.255.0"
  assert masque(26) == "255.255.255.192"
  assert masque(20) == "255.255.240.0"
  assert masque(8) == "255.0.0.0"
  assert masque(32) == "255.255.255.255"
  assert masque(0) == "0.0.0.0"
hints:
  - "`0xFFFFFFFF` est un entier de 32 bits tous à 1. Décalez-le vers la gauche de `32 - prefixe` positions."
  - Appliquez `& 0xFFFFFFFF` pour rester sur 32 bits.
  - "Pour extraire l'octet de poids fort, utilisez `(valeur >> 24) & 0xFF`."
```

```exercise
title: Analyser un réseau en notation CIDR
language: python
instructions: |-
  Écrivez `analyser(cidr)` qui reçoit une adresse avec préfixe (par exemple `"192.168.10.77/26"`, avec des bits d'hôte non nuls) et renvoie un tuple de 5 éléments, tous des **chaînes** sauf le dernier :

  `(adresse_reseau, adresse_diffusion, premiere_adresse, derniere_adresse, nombre_hotes)`

  Pour `"192.168.10.77/26"`, le résultat est `("192.168.10.64", "192.168.10.127", "192.168.10.65", "192.168.10.126", 62)`. Vous pouvez utiliser le module `ipaddress` (pensez à `strict=False`). On ne testera que des préfixes inférieurs ou égaux à /30.
starter: |-
  import ipaddress

  def analyser(cidr):
      # À compléter
      pass
solution: |-
  import ipaddress

  def analyser(cidr):
      reseau = ipaddress.ip_network(cidr, strict=False)
      hotes = list(reseau.hosts())
      return (str(reseau.network_address), str(reseau.broadcast_address),
              str(hotes[0]), str(hotes[-1]), len(hotes))
tests: |-
  assert analyser("192.168.10.77/26") == ("192.168.10.64", "192.168.10.127", "192.168.10.65", "192.168.10.126", 62)
  assert analyser("10.4.77.200/20") == ("10.4.64.0", "10.4.79.255", "10.4.64.1", "10.4.79.254", 4094)
  assert analyser("192.168.1.130/25")[0] == "192.168.1.128"
  assert analyser("172.16.5.9/30")[4] == 2
hints:
  - "`ipaddress.ip_network(cidr, strict=False)` accepte une adresse d'hôte avec son préfixe."
  - "Les attributs `network_address` et `broadcast_address` donnent les deux adresses réservées."
  - "`reseau.hosts()` énumère les hôtes utilisables."
```

## Classes historiques, adresses privées et spéciales

Avant 1993, on découpait l'espace IPv4 en **classes** selon les premiers bits de l'adresse. Cette organisation est abandonnée au profit du CIDR, mais le vocabulaire survit dans les cours et les certifications.

| Classe | Premier octet | Masque par défaut | Usage historique |
| --- | --- | --- | --- |
| A | 1 à 126 | /8 | très grands réseaux |
| B | 128 à 191 | /16 | grands réseaux |
| C | 192 à 223 | /24 | petits réseaux |
| D | 224 à 239 | — | multicast |
| E | 240 à 255 | — | réservé |

(`127.x.x.x` est réservé au bouclage.)

Certaines plages ne sont **jamais routées sur Internet** : ce sont les adresses **privées** (RFC 1918), utilisables librement dans un réseau d'entreprise ou domestique.

| Plage | Notation CIDR |
| --- | --- |
| 10.0.0.0 à 10.255.255.255 | 10.0.0.0/8 |
| 172.16.0.0 à 172.31.255.255 | 172.16.0.0/12 |
| 192.168.0.0 à 192.168.255.255 | 192.168.0.0/16 |

Quelques autres adresses spéciales :

- `127.0.0.1` (réseau `127.0.0.0/8`) : l'adresse de **bouclage** (*loopback*), la machine elle-même ;
- `169.254.0.0/16` : adresse **APIPA** attribuée automatiquement quand aucun serveur DHCP ne répond ;
- `0.0.0.0` : « n'importe quelle adresse » ou « adresse inconnue » ;
- `255.255.255.255` : diffusion limitée au réseau local.

:::warning Piège sur 172.16.0.0/12
Seules les adresses de `172.16.x.x` à `172.31.x.x` sont privées. `172.32.0.1` est une adresse **publique**. Retenez que /12 signifie un bloc de 16 valeurs dans le deuxième octet.
:::

```match
title: Classes historiques
instructions: Associez chaque premier octet à sa classe.
pairs:
  - [10, Classe A]
  - [150, Classe B]
  - [200, Classe C]
  - [230, Classe D (multicast)]
```

```fill
title: Compléter un calcul
instructions: Pour l'adresse 10.4.77.200/20, complétez les valeurs (réponses en décimal).
code: true
text: |-
  Masque /20 : 255.255.{{240}}.0
  Taille du bloc dans le 3e octet : {{16}}
  Adresse réseau : 10.4.{{64}}.0
  Diffusion : 10.4.{{79}}.255
```

## Quiz de fin de leçon

```quiz
title: Quiz — Adresses IPv4 et masques
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: numeric
    prompt: Combien d'hôtes utilisables contient un réseau /27 ?
    answer: 30
    tolerance: 0
    explanation: Un /27 laisse 5 bits d'hôte, soit 32 adresses ; on retire l'adresse réseau et la diffusion, il reste 30 hôtes.
    difficulty: facile
  - type: short
    prompt: Quelle est l'adresse réseau de la machine `192.168.1.130/25` ?
    answers:
      - 192.168.1.128
      - 192.168.1.128/25
    placeholder: Format a.b.c.d
    explanation: Un /25 découpe le dernier octet en blocs de 128 (0 et 128). 130 appartient au bloc qui commence à 128.
    difficulty: moyen
  - type: single
    prompt: Laquelle de ces adresses est publique ?
    choices:
      - text: 172.20.5.9
        feedback: 172.16.0.0/12 couvre 172.16 à 172.31, donc 172.20 est privée.
      - text: 192.168.200.1
      - text: 172.32.0.1
        correct: true
      - text: 10.200.0.1
    explanation: La plage privée 172.16.0.0/12 s'arrête à 172.31.255.255. L'adresse 172.32.0.1 est en dehors, donc publique.
    difficulty: difficile
  - type: single
    prompt: Quel est le masque d'un préfixe /19 ?
    choices:
      - text: 255.255.224.0
        correct: true
      - text: 255.255.192.0
      - text: 255.255.240.0
      - text: 255.255.255.224
        feedback: Cela correspond à un /27, il ne s'agit pas du bon octet.
    explanation: 19 = 8 + 8 + 3. Le troisième octet contient 3 bits à 1 (11100000), soit 224.
    difficulty: moyen
  - type: truefalse
    prompt: L'adresse `169.254.12.8` indique en général que la machine n'a pas obtenu d'adresse d'un serveur DHCP.
    answer: true
    explanation: C'est une adresse APIPA, attribuée automatiquement en l'absence de réponse DHCP. Elle ne permet de communiquer qu'au sein du réseau local.
    difficulty: moyen
```

:::remember À retenir
- Une adresse IPv4 fait **32 bits** ; le masque ou le préfixe CIDR sépare la partie réseau de la partie hôte.
- Hôtes utilisables = $2^h - 2$ ; l'adresse réseau et la diffusion sont réservées.
- Méthode du bloc : taille du bloc = 256 − octet du masque ; le réseau est le multiple de bloc le plus proche en dessous.
- Adresses privées : `10/8`, `172.16/12`, `192.168/16`. Bouclage : `127.0.0.1`.

Dans la leçon suivante, vous allez découper un réseau en plusieurs sous-réseaux, y compris de tailles différentes (VLSM).
:::
