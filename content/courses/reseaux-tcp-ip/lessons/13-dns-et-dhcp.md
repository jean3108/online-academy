---
title: DNS et DHCP, les services qui rendent le réseau pratique
summary: Comprendre comment un nom devient une adresse (DNS) et comment une machine obtient sa configuration (DHCP).
duration: 35
kind: lesson
---

Vous branchez un ordinateur neuf et, quelques secondes plus tard, vous tapez un nom de site dans le navigateur : la page s'affiche. Deux services invisibles ont travaillé : **DHCP** a fourni à la machine son adresse IP, son masque, sa passerelle et le serveur de noms ; **DNS** a transformé le nom du site en adresse IP. Sans eux, il faudrait tout saisir à la main et retenir des suites de chiffres.

**Objectifs de la leçon**

- Décrire la résolution d'un nom par DNS et distinguer les principaux types d'enregistrements.
- Lire le résultat d'une requête `dig` ou `nslookup`.
- Décrire les quatre étapes de DHCP (DORA) et la notion de bail.

## DNS : l'annuaire d'Internet

Les machines communiquent avec des adresses IP, les humains préfèrent les noms. Le **DNS** (*Domain Name System*) est un annuaire **distribué** et **hiérarchique** qui traduit un nom en adresse. Il utilise le port **53**, en UDP pour les requêtes courtes (et TCP pour les réponses volumineuses ou les transferts de zone).

Un nom se lit **de droite à gauche** :

```text
www . exemple . fr .
 │       │      │   └─ racine (le point final, souvent omis)
 │       │      └───── domaine de premier niveau (TLD)
 │       └──────────── domaine
 └──────────────────── nom d'hôte (sous-domaine)
```

L'ensemble `www.exemple.fr.` est un **FQDN** (*Fully Qualified Domain Name*), un nom complet.

```mermaid
%% caption: La hiérarchie DNS
graph TD
  ROOT[Racine .] --> FR[.fr]
  ROOT --> COM[.com]
  ROOT --> ORG[.org]
  FR --> EX[exemple.fr]
  EX --> WWW[www.exemple.fr]
  EX --> MAIL[mail.exemple.fr]
```

## La résolution pas à pas

Votre machine ne parcourt pas elle-même la hiérarchie. Elle interroge un **résolveur récursif** (celui de votre box, de votre entreprise ou d'un fournisseur public), qui fait tout le travail et mémorise le résultat dans son **cache**.

```mermaid
%% caption: Résolution de www.exemple.fr par un résolveur récursif
sequenceDiagram
  participant C as Client
  participant R as Résolveur récursif
  participant Rac as Serveur racine
  participant TLD as Serveur du .fr
  participant Aut as Serveur autoritaire exemple.fr
  C->>R: Quelle est l'adresse de www.exemple.fr ?
  R->>Rac: www.exemple.fr ?
  Rac-->>R: Demandez aux serveurs du .fr
  R->>TLD: www.exemple.fr ?
  TLD-->>R: Demandez au serveur de exemple.fr
  R->>Aut: www.exemple.fr ?
  Aut-->>R: www.exemple.fr = 203.0.113.10 (TTL 300)
  R-->>C: 203.0.113.10
  Note over R: Réponse conservée en cache pendant 300 secondes
```

Le **TTL** (durée de vie) de chaque réponse indique combien de temps on peut la conserver. Un TTL court facilite les changements, un TTL long réduit la charge.

### Les enregistrements courants

| Type | Rôle | Exemple |
| --- | --- | --- |
| A | nom vers adresse IPv4 | `www.exemple.fr. A 203.0.113.10` |
| AAAA | nom vers adresse IPv6 | `www.exemple.fr. AAAA 2001:db8::10` |
| CNAME | alias vers un autre nom | `blog.exemple.fr. CNAME www.exemple.fr.` |
| MX | serveur de messagerie du domaine | `exemple.fr. MX 10 mail.exemple.fr.` |
| NS | serveurs de noms faisant autorité | `exemple.fr. NS ns1.exemple.fr.` |
| TXT | texte libre (SPF, vérifications de propriété) | `exemple.fr. TXT "v=spf1 -all"` |
| PTR | résolution inverse (adresse vers nom) | `10.113.0.203.in-addr.arpa. PTR www.exemple.fr.` |

## Interroger le DNS

```text
$ dig www.exemple.fr A +noall +answer
www.exemple.fr.   300   IN   A   203.0.113.10

$ nslookup www.exemple.fr
Server:   192.168.1.1
Address:  192.168.1.1#53

Non-authoritative answer:
Name:     www.exemple.fr
Address:  203.0.113.10
```

Dans la réponse de `dig`, lisez de gauche à droite : le nom, le **TTL** (300 s), la classe `IN` (Internet), le **type** et la **valeur**. La mention « *Non-authoritative answer* » de `nslookup` signifie que la réponse vient du cache d'un résolveur et non du serveur autoritaire.

:::tip Isoler une panne DNS
Si `ping 8.8.8.8` répond mais que `ping www.exemple.fr` échoue en « nom inconnu », le réseau fonctionne : c'est la **résolution de noms** qui est en cause (serveur DNS mal configuré ou inaccessible).
:::

```exercise
title: Explorer la hiérarchie d'un nom et la résolution inverse
language: python
instructions: |-
  1. Écrivez `hierarchie(fqdn)` qui renvoie la liste des noms parents, du plus précis au plus général, sans le point final. Exemple : `hierarchie("www.exemple.fr")` renvoie `["www.exemple.fr", "exemple.fr", "fr"]`.
  2. Écrivez `nom_inverse(ip)` qui renvoie le nom utilisé pour la résolution inverse d'une adresse IPv4 : on **inverse les octets** et on ajoute `.in-addr.arpa`. Exemple : `nom_inverse("203.0.113.10")` renvoie `"10.113.0.203.in-addr.arpa"`.
starter: |-
  def hierarchie(fqdn):
      # À compléter
      pass

  def nom_inverse(ip):
      # À compléter
      pass
solution: |-
  def hierarchie(fqdn):
      parties = fqdn.rstrip(".").split(".")
      return [".".join(parties[i:]) for i in range(len(parties))]

  def nom_inverse(ip):
      return ".".join(reversed(ip.split("."))) + ".in-addr.arpa"
tests: |-
  assert hierarchie("www.exemple.fr") == ["www.exemple.fr", "exemple.fr", "fr"]
  assert hierarchie("fr") == ["fr"]
  assert hierarchie("a.b.c.org.") == ["a.b.c.org", "b.c.org", "c.org", "org"]
  assert nom_inverse("203.0.113.10") == "10.113.0.203.in-addr.arpa"
  assert nom_inverse("8.8.4.4") == "4.4.8.8.in-addr.arpa"
hints:
  - "Découpez le nom avec `split(\".\")`, puis recollez des tranches `parties[i:]`."
  - "`reversed()` renvoie les éléments en sens inverse ; recollez-les avec `\".\".join(...)`."
```

```match
title: Types d'enregistrements DNS
pairs:
  - [A, Nom vers adresse IPv4]
  - [AAAA, Nom vers adresse IPv6]
  - [CNAME, Alias vers un autre nom]
  - [MX, Serveur de messagerie]
  - [PTR, Adresse vers nom]
  - [NS, Serveur de noms du domaine]
```

### Qui interroge-t-on, et où est le cache ?

Votre machine ne connaît pas les serveurs racine : elle connaît seulement l'adresse de **son résolveur**, fournie par DHCP (souvent votre box) ou saisie à la main. Sous Linux, ce choix est visible avec `resolvectl status` ou dans `/etc/resolv.conf`. Le résultat d'une résolution est conservé à plusieurs niveaux : dans le **navigateur**, dans le **système d'exploitation**, puis dans le **résolveur**. Une modification récente d'un enregistrement peut donc mettre du temps à se voir, au plus la durée du TTL.

La résolution d'un nom inexistant renvoie le code **NXDOMAIN** (« ce nom n'existe pas »), à distinguer d'un **timeout** (« personne n'a répondu »). `dig` affiche le code dans la ligne `status:` de sa sortie complète, ce qui permet de séparer une faute de frappe d'une panne de serveur.

:::warning DNS et sécurité
Le DNS classique circule **en clair** et sans signature : un attaquant qui contrôle le réseau peut falsifier une réponse. DNSSEC authentifie les enregistrements, tandis que DNS sur HTTPS ou sur TLS chiffrent la requête entre vous et le résolveur. Ces protections se déploient progressivement.
:::

## DHCP : la configuration automatique

Quand une machine se connecte, elle n'a **aucune adresse**. Elle ne sait pas où est le serveur, alors elle appelle tout le monde : c'est le protocole **DHCP** (*Dynamic Host Configuration Protocol*), qui utilise UDP, le port **67** côté serveur et le port **68** côté client. La conversation se déroule en quatre messages, connus sous l'acronyme **DORA**.

```mermaid
%% caption: Obtention d'une adresse par DHCP (DORA)
sequenceDiagram
  participant C as Client (sans adresse)
  participant S as Serveur DHCP
  C->>S: DISCOVER, diffusion : y a-t-il un serveur DHCP ?
  S->>C: OFFER, je vous propose 192.168.1.37
  C->>S: REQUEST, j'accepte 192.168.1.37
  S->>C: ACK, adresse confirmée pour 24 heures
```

Le serveur ne fournit pas qu'une adresse : l'**offre** contient aussi le **masque**, la **passerelle par défaut**, les **serveurs DNS** et la durée du **bail** (*lease*). Le client **renouvelle** son bail avant son expiration, généralement à la moitié de la durée.

:::warning Un seul serveur DHCP par réseau
Deux serveurs DHCP qui répondent sur le même réseau (une box oubliée dans un coin, par exemple) distribuent des adresses incohérentes. C'est une panne classique en salle de TP, et une attaque possible (faux serveur DHCP).
:::

Si le client n'obtient pas de réponse, il s'attribue une adresse **APIPA** en `169.254.x.x`. Commandes utiles pour renouveler le bail : `sudo dhclient -r` puis `sudo dhclient` sous Linux, `ipconfig /release` puis `ipconfig /renew` sous Windows.

Un administrateur ne souhaite pas toujours une adresse « au hasard » pour une imprimante ou un serveur. Deux approches existent : fixer l'adresse sur l'équipement lui-même (configuration **statique**, en dehors de la plage DHCP pour éviter les conflits), ou créer une **réservation DHCP**, qui associe une adresse à la MAC de l'équipement. La seconde garde la gestion au même endroit. Enfin, comme les diffusions ne traversent pas les routeurs, un **relais DHCP** (*DHCP relay*) installé sur le routeur transmet les requêtes d'un sous-réseau vers un serveur central situé ailleurs.

```parsons
title: Obtenir une adresse par DHCP
instructions: Remettez les échanges dans l'ordre.
language: text
lines:
  - Le client diffuse un message DHCPDISCOVER
  - Le serveur répond par un message DHCPOFFER
  - Le client diffuse un message DHCPREQUEST pour accepter l'offre
  - Le serveur confirme par un message DHCPACK
  - Le client configure son interface avec l'adresse et la durée du bail
```

```fill
title: Compléter
instructions: Complétez avec les mots de la leçon.
text: |-
  Le DNS utilise le port {{53}}. Un enregistrement de type {{A}} associe un nom à une adresse IPv4, et un {{CNAME}} crée un alias.
  Le serveur DHCP écoute sur le port UDP {{67}}. La durée pendant laquelle l'adresse est prêtée s'appelle le {{bail}}.
```

## Quiz de fin de leçon

```quiz
title: Quiz — DNS et DHCP
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Quel type d'enregistrement DNS indique le serveur de messagerie d'un domaine ?
    choices:
      - text: A
      - text: CNAME
      - text: MX
        correct: true
      - text: PTR
        feedback: PTR sert à la résolution inverse, de l'adresse vers le nom.
    explanation: Un enregistrement MX désigne le ou les serveurs qui reçoivent le courriel du domaine, avec une priorité.
    difficulty: facile
  - type: ordering
    prompt: Remettez les messages DHCP dans l'ordre.
    items:
      - DISCOVER
      - OFFER
      - REQUEST
      - ACK
    explanation: Le client cherche (Discover), le serveur propose (Offer), le client accepte (Request), le serveur confirme (Ack).
    difficulty: facile
  - type: truefalse
    prompt: Le message DHCPDISCOVER est envoyé en unicast vers l'adresse du serveur DHCP.
    answer: false
    explanation: "Le client n'a ni adresse, ni connaissance du serveur : il diffuse son message (255.255.255.255) à tout le réseau local."
    difficulty: moyen
  - type: short
    prompt: Quelle commande interroge un serveur DNS et affiche les enregistrements d'un nom (outil détaillé, courant sous Linux) ?
    answers:
      - dig
      - nslookup
      - host
    placeholder: Une commande
    explanation: "`dig` est l'outil de référence ; `nslookup` (aussi présent sous Windows) et `host` donnent une version plus simple."
    difficulty: facile
  - type: single
    prompt: "`ping 8.8.8.8` fonctionne mais `ping www.exemple.fr` répond « nom inconnu ». Quelle est la cause la plus probable ?"
    choices:
      - text: Le service de résolution de noms est défaillant ou mal configuré
        correct: true
      - text: La passerelle par défaut est incorrecte
        feedback: Si la passerelle était en cause, `ping 8.8.8.8` échouerait aussi.
      - text: Le câble est débranché
      - text: Le serveur web est éteint
    explanation: Le réseau joint Internet par adresse, c'est donc la résolution des noms (DNS) qui échoue.
    difficulty: moyen
```

:::remember À retenir
- **DNS** traduit les noms en adresses (port 53) par une hiérarchie : racine, TLD, serveur autoritaire ; les réponses sont mises en **cache** selon leur **TTL**.
- Types à connaître : A, AAAA, CNAME, MX, NS, TXT, PTR.
- **DHCP** (UDP 67/68) fournit adresse, masque, passerelle et DNS en 4 messages **DORA** ; l'adresse est prêtée pour la durée du **bail**.
- Sans DHCP, la machine prend une adresse `169.254.x.x`.

Ensuite, nous suivons ce qui circule sur le web : HTTP, TLS, et la traduction d'adresses NAT.
:::
