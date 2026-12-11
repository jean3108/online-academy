---
title: Découper un réseau en sous-réseaux et VLSM
summary: Calculer des sous-réseaux de taille égale ou variable pour construire un plan d'adressage.
duration: 40
kind: lesson
---

Une entreprise reçoit le réseau `192.168.1.0/24` et doit l'organiser : un sous-réseau pour la comptabilité, un pour les développeurs, un pour les serveurs. Mettre tout le monde dans le même réseau serait simple, mais il serait aussi bruyant et peu sûr. Découper un réseau en sous-réseaux est l'un des gestes les plus courants du métier, et l'un des plus fréquents en examen.

**Objectifs de la leçon**

- Découper un réseau en N sous-réseaux de taille égale.
- Déterminer le plus petit préfixe qui accueille un nombre d'hôtes donné.
- Construire un plan d'adressage VLSM sans chevauchement.

## Pourquoi découper ?

Un réseau plus petit offre plusieurs avantages :

- **moins de diffusions** : chaque sous-réseau est un domaine de diffusion distinct ;
- **sécurité** : on filtre le trafic entre services avec un pare-feu ou des règles du routeur ;
- **organisation** : un sous-réseau par service, par étage ou par fonction ;
- **économie d'adresses** : on évite de gaspiller un /24 pour 5 machines.

## Découpage en sous-réseaux égaux

Pour obtenir plusieurs sous-réseaux, on **emprunte des bits** à la partie hôte, ce qui allonge le préfixe. Avec $n$ bits empruntés, on obtient $2^n$ sous-réseaux.

Découpons `192.168.1.0/24` en **4 sous-réseaux** : $2^2 = 4$, donc on emprunte 2 bits, le préfixe passe de /24 à /26. Chaque sous-réseau compte 64 adresses (62 hôtes).

| Sous-réseau | Adresse réseau | Hôtes utilisables | Diffusion |
| --- | --- | --- | --- |
| 1 | 192.168.1.0/26 | .1 à .62 | 192.168.1.63 |
| 2 | 192.168.1.64/26 | .65 à .126 | 192.168.1.127 |
| 3 | 192.168.1.128/26 | .129 à .190 | 192.168.1.191 |
| 4 | 192.168.1.192/26 | .193 à .254 | 192.168.1.255 |

```python run
import ipaddress

reseau = ipaddress.ip_network("192.168.1.0/24")
for i, sous_reseau in enumerate(reseau.subnets(new_prefix=26), start=1):
    hotes = list(sous_reseau.hosts())
    print(i, sous_reseau, hotes[0], "->", hotes[-1], "| diffusion", sous_reseau.broadcast_address)
```

:::tip Trois questions, dans cet ordre
1. **Combien de sous-réseaux** me faut-il ? Cela donne le nombre de bits à emprunter.
2. **Combien d'hôtes** par sous-réseau ? Il faut qu'il reste assez de bits d'hôte.
3. **Quel est le pas** (la taille du bloc) ? C'est 256 moins la valeur de l'octet du masque, ou 2 puissance le nombre de bits d'hôte.
:::

## Trouver le préfixe pour un besoin en hôtes

Si on vous dit « il faut 50 machines », cherchez la plus petite puissance de 2 qui, diminuée de 2, couvre le besoin.

- $2^5 - 2 = 30$ : trop petit ;
- $2^6 - 2 = 62$ : convient. Il faut **6 bits d'hôte**, donc un préfixe de $32 - 6 = 26$.

Quelques repères à connaître par cœur :

| Hôtes à loger | Bits d'hôte | Préfixe |
| --- | --- | --- |
| 2 (liaison entre deux routeurs) | 2 | /30 |
| jusqu'à 6 | 3 | /29 |
| jusqu'à 14 | 4 | /28 |
| jusqu'à 30 | 5 | /27 |
| jusqu'à 62 | 6 | /26 |
| jusqu'à 126 | 7 | /25 |
| jusqu'à 254 | 8 | /24 |
| jusqu'à 510 | 9 | /23 |

```exercise
title: Le plus petit préfixe pour N hôtes
language: python
instructions: |-
  Écrivez `prefixe_pour_hotes(n)` qui renvoie le **plus grand** préfixe (donc le plus petit réseau) capable d'accueillir `n` hôtes utilisables, en retirant l'adresse réseau et la diffusion. On ne testera que des valeurs de `n` entre 1 et 1 000 000.

  Exemples : `prefixe_pour_hotes(50)` renvoie `26` ; `prefixe_pour_hotes(2)` renvoie `30` ; `prefixe_pour_hotes(254)` renvoie `24`.
starter: |-
  def prefixe_pour_hotes(n):
      # À compléter
      pass
solution: |-
  def prefixe_pour_hotes(n):
      bits = 2
      while 2 ** bits - 2 < n:
          bits += 1
      return 32 - bits
tests: |-
  assert prefixe_pour_hotes(2) == 30
  assert prefixe_pour_hotes(50) == 26
  assert prefixe_pour_hotes(62) == 26
  assert prefixe_pour_hotes(63) == 25
  assert prefixe_pour_hotes(254) == 24
  assert prefixe_pour_hotes(255) == 23
  assert prefixe_pour_hotes(1) == 30
hints:
  - Il faut au minimum 2 bits d'hôte pour avoir au moins 2 adresses utilisables.
  - Augmentez le nombre de bits tant que 2 ** bits - 2 est inférieur à n.
  - Le préfixe vaut 32 moins le nombre de bits d'hôte.
```

## VLSM : des sous-réseaux de tailles différentes

Avec un découpage égal, un sous-réseau de 62 hôtes pour une liaison de 2 routeurs gaspille 60 adresses. Le **VLSM** (*Variable Length Subnet Masks*) autorise des masques différents au sein d'un même plan d'adressage.

**Méthode :**

1. Trier les besoins du **plus grand au plus petit**.
2. Pour chaque besoin, calculer le préfixe nécessaire.
3. Attribuer le premier bloc libre, **aligné** sur sa taille, en partant du début du réseau.
4. Vérifier qu'aucun bloc ne chevauche un autre et que tout tient dans le réseau d'origine.

:::example Plan d'adressage de 172.16.0.0/24
Besoins : service A, 100 postes ; service B, 50 postes ; service C, 20 postes ; liaison routeur à routeur, 2 adresses.

| Besoin | Préfixe | Taille du bloc | Réseau attribué | Plage d'hôtes |
| --- | --- | --- | --- | --- |
| 100 postes | /25 | 128 | 172.16.0.0/25 | .1 à .126 |
| 50 postes | /26 | 64 | 172.16.0.128/26 | .129 à .190 |
| 20 postes | /27 | 32 | 172.16.0.192/27 | .193 à .222 |
| 2 adresses | /30 | 4 | 172.16.0.224/30 | .225 à .226 |

Total utilisé : 128 + 64 + 32 + 4 = 228 adresses sur 256. Le reste, de `172.16.0.228` à `172.16.0.255`, est libre pour la croissance.
:::

```mermaid
%% caption: Topologie correspondant au plan VLSM
graph LR
  A[Service A<br/>172.16.0.0/25] --- R1[Routeur 1]
  B[Service B<br/>172.16.0.128/26] --- R1
  R1 --- L[Liaison<br/>172.16.0.224/30] --- R2[Routeur 2]
  C[Service C<br/>172.16.0.192/27] --- R2
  R2 --- NET((Internet))
```

:::warning Pourquoi trier du plus grand au plus petit ?
Un grand bloc doit commencer à une adresse multiple de sa taille. Si vous placez d'abord de petits blocs, vous risquez de « casser » l'alignement et de ne plus trouver de place pour un grand bloc, même s'il reste assez d'adresses au total.
:::

```exercise
title: Plan d'adressage VLSM
language: python
instructions: |-
  Écrivez `vlsm(reseau, besoins)` qui reçoit un réseau (chaîne CIDR, par exemple `"172.16.0.0/24"`) et une liste de besoins en hôtes. La fonction renvoie la **liste des sous-réseaux attribués** (chaînes CIDR), dans l'ordre des besoins **triés du plus grand au plus petit**.

  Chaque sous-réseau est le plus petit qui convient (pensez à `prefixe_pour_hotes`, fourni) et les blocs sont placés les uns après les autres depuis le début du réseau. Si tout ne tient pas, la fonction lève `ValueError`.

  Exemple : `vlsm("172.16.0.0/24", [20, 100, 2, 50])` renvoie `["172.16.0.0/25", "172.16.0.128/26", "172.16.0.192/27", "172.16.0.224/30"]`.
starter: |-
  import ipaddress

  def prefixe_pour_hotes(n):
      bits = 2
      while 2 ** bits - 2 < n:
          bits += 1
      return 32 - bits

  def vlsm(reseau, besoins):
      # À compléter
      pass
solution: |-
  import ipaddress

  def prefixe_pour_hotes(n):
      bits = 2
      while 2 ** bits - 2 < n:
          bits += 1
      return 32 - bits

  def vlsm(reseau, besoins):
      base = ipaddress.ip_network(reseau)
      courant = int(base.network_address)
      resultat = []
      for besoin in sorted(besoins, reverse=True):
          prefixe = prefixe_pour_hotes(besoin)
          taille = 2 ** (32 - prefixe)
          if courant % taille:
              courant += taille - courant % taille
          sous_reseau = ipaddress.ip_network((courant, prefixe))
          if not sous_reseau.subnet_of(base):
              raise ValueError("pas assez d'adresses")
          resultat.append(str(sous_reseau))
          courant += taille
      return resultat
tests: |-
  assert vlsm("172.16.0.0/24", [20, 100, 2, 50]) == ["172.16.0.0/25", "172.16.0.128/26", "172.16.0.192/27", "172.16.0.224/30"]
  assert vlsm("10.0.0.0/16", [1000, 500]) == ["10.0.0.0/22", "10.0.4.0/23"]
  assert vlsm("192.168.1.0/24", [60, 60, 60]) == ["192.168.1.0/26", "192.168.1.64/26", "192.168.1.128/26"]
  try:
      vlsm("192.168.1.0/24", [200, 100])
      assert False, "ValueError attendue"
  except ValueError:
      pass
hints:
  - "Triez avec `sorted(besoins, reverse=True)`."
  - "`ipaddress.ip_network((entier, prefixe))` crée un réseau à partir d'un entier et d'un préfixe."
  - Après chaque attribution, avancez l'adresse courante de la taille du bloc. Pensez à l'aligner sur un multiple de cette taille.
```

```parsons
title: Les étapes d'un plan VLSM
instructions: Remettez les étapes de la méthode dans l'ordre.
language: text
lines:
  - Recenser le nombre d'hôtes de chaque sous-réseau
  - Trier les besoins du plus grand au plus petit
  - Calculer pour chaque besoin le plus petit préfixe qui convient
  - Attribuer les blocs successifs à partir de l'adresse de début, alignés sur leur taille
  - Vérifier l'absence de chevauchement et le respect du réseau d'origine
```

## Quiz de fin de leçon

```quiz
title: Quiz — Sous-réseaux et VLSM
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: On découpe `192.168.5.0/24` en 8 sous-réseaux égaux. Quel est le nouveau préfixe ?
    choices:
      - text: /26
      - text: /27
        correct: true
      - text: /28
        feedback: Un /28 donnerait 16 sous-réseaux, non 8.
      - text: /25
    explanation: 8 = 2³, donc on emprunte 3 bits, ce qui fait 24 + 3 = /27 (32 adresses par sous-réseau).
    difficulty: facile
  - type: short
    prompt: On découpe `192.168.5.0/24` en 4 sous-réseaux égaux. Quelle est l'adresse de diffusion du troisième ?
    answers:
      - 192.168.5.191
    placeholder: Format a.b.c.d
    explanation: Le préfixe est /26 (blocs de 64). Le troisième sous-réseau est `192.168.5.128/26`, sa diffusion est `192.168.5.191`.
    difficulty: moyen
  - type: numeric
    prompt: Un service compte 500 postes. Quel est le plus petit préfixe (valeur numérique après le /) qui peut l'accueillir ?
    answer: 23
    tolerance: 0
    explanation: Un /24 n'offre que 254 hôtes. Un /23 donne 2⁹ − 2 = 510 hôtes, ce qui convient.
    difficulty: moyen
  - type: single
    prompt: Pourquoi un plan VLSM commence-t-il par le plus grand besoin ?
    choices:
      - text: Pour que les adresses soient plus faciles à retenir
      - text: Pour garantir que chaque bloc reste aligné sur sa taille et éviter les chevauchements
        correct: true
      - text: Parce que les routeurs l'exigent
        feedback: Aucune règle de protocole ne l'impose. C'est une méthode de conception qui évite de fragmenter l'espace.
      - text: Parce que les grands blocs consomment moins d'adresses
    explanation: Commencer par les grands blocs conserve l'alignement et évite la fragmentation, ce qui permet de loger tous les besoins.
    difficulty: difficile
  - type: multiple
    prompt: Lesquels de ces sous-réseaux se chevauchent-ils avec `10.0.1.0/24` ?
    choices:
      - text: 10.0.0.0/23
        correct: true
      - text: 10.0.1.128/25
        correct: true
      - text: 10.0.2.0/24
      - text: 10.0.0.0/24
        feedback: 10.0.0.0/24 couvre de 10.0.0.0 à 10.0.0.255 et ne touche pas 10.0.1.0.
    explanation: 10.0.0.0/23 couvre 10.0.0.0 à 10.0.1.255, il contient donc 10.0.1.0/24. 10.0.1.128/25 est inclus dans 10.0.1.0/24.
    difficulty: difficile
```

:::remember À retenir
- Pour découper en $2^n$ sous-réseaux, on **emprunte $n$ bits** : le préfixe augmente de $n$.
- Le plus petit préfixe pour $N$ hôtes : cherchez le plus petit $h$ tel que $2^h - 2 \ge N$, puis préfixe = 32 − $h$.
- **VLSM** : trier les besoins du plus grand au plus petit, aligner chaque bloc sur sa taille, vérifier l'absence de chevauchement.
- Une liaison entre deux routeurs utilise un **/30** (2 hôtes).

Dans la leçon suivante, vous découvrirez IPv6, dont l'espace d'adressage supprime ces calculs d'économie.
:::
