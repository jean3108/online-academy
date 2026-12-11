---
title: HTTP, HTTPS, TLS et NAT
summary: Suivre une requête web de bout en bout, comprendre ce que protège TLS et comment le NAT partage une adresse publique.
duration: 40
kind: lesson
---

Vous tapez une adresse dans votre navigateur et appuyez sur Entrée. En une fraction de seconde, une requête DNS part, une connexion TCP s'établit, un échange cryptographique sécurise le canal, une requête HTTP est envoyée, la réponse revient et votre box fait croire à Internet que tous vos appareils ne forment qu'une seule machine. Cette leçon rassemble toutes les pièces du puzzle.

**Objectifs de la leçon**

- Lire une requête et une réponse HTTP (méthode, en-têtes, code de statut).
- Expliquer ce qu'apporte TLS (chiffrement, authentification, intégrité) sans entrer dans les mathématiques.
- Décrire le fonctionnement du NAT et du PAT, et leurs conséquences.

## HTTP : le dialogue du web

**HTTP** (*HyperText Transfer Protocol*) est un protocole de la couche application, de type **requête-réponse** : le client demande, le serveur répond. Il est **sans état** : chaque requête est indépendante, et ce sont les **cookies** qui permettent de reconnaître un utilisateur d'une requête à l'autre.

Une requête est du texte, que le navigateur envoie sur une connexion TCP :

```text
GET /cours/reseaux HTTP/1.1
Host: www.exemple.fr
User-Agent: Mozilla/5.0
Accept: text/html
```

- la **ligne de requête** : méthode, chemin, version ;
- les **en-têtes** (`Host`, `User-Agent`, `Accept`…) ;
- une ligne vide, puis éventuellement un **corps** (pour `POST`, par exemple).

La réponse a la même structure :

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 1256

<!doctype html>
<html>...
```

| Méthode | Usage |
| --- | --- |
| GET | lire une ressource |
| POST | envoyer des données (formulaire, création) |
| PUT | remplacer une ressource |
| DELETE | supprimer une ressource |

| Famille de codes | Signification | Exemples |
| --- | --- | --- |
| 1xx | information | 101 |
| 2xx | succès | 200 OK, 201 Created |
| 3xx | redirection | 301 Moved Permanently, 304 Not Modified |
| 4xx | erreur du **client** | 400 Bad Request, 401, 403 Forbidden, 404 Not Found |
| 5xx | erreur du **serveur** | 500 Internal Server Error, 502, 503 |

:::tip 404 ou 500 : qui est responsable ?
Un 4xx dit « votre demande est incorrecte ou interdite ». Un 5xx dit « j'ai eu un problème de mon côté ». Cela oriente tout de suite le diagnostic.
:::

Les versions évoluent : **HTTP/1.1** (texte), **HTTP/2** (binaire, plusieurs requêtes sur une même connexion TCP), **HTTP/3** (fondé sur **QUIC**, au-dessus d'**UDP**, plus rapide en cas de pertes).

```exercise
title: Décortiquer une requête HTTP
language: python
instructions: |-
  1. Écrivez `analyser_requete(texte)` qui renvoie un tuple `(methode, chemin, version, hote)` à partir d'une requête HTTP sous forme de texte. La valeur `hote` provient de l'en-tête `Host` (ou `None` s'il est absent).
  2. Écrivez `famille(code)` qui renvoie `"succès"` pour 2xx, `"redirection"` pour 3xx, `"erreur client"` pour 4xx, `"erreur serveur"` pour 5xx, et `"autre"` sinon.
starter: |-
  def analyser_requete(texte):
      # À compléter
      pass

  def famille(code):
      # À compléter
      pass
solution: |-
  def analyser_requete(texte):
      lignes = texte.strip().splitlines()
      methode, chemin, version = lignes[0].split()
      hote = None
      for ligne in lignes[1:]:
          if ligne.lower().startswith("host:"):
              hote = ligne.split(":", 1)[1].strip()
      return (methode, chemin, version, hote)

  def famille(code):
      noms = {2: "succès", 3: "redirection", 4: "erreur client", 5: "erreur serveur"}
      return noms.get(code // 100, "autre")
tests: |-
  requete = "GET /cours/reseaux HTTP/1.1\nHost: www.exemple.fr\nAccept: text/html\n"
  assert analyser_requete(requete) == ("GET", "/cours/reseaux", "HTTP/1.1", "www.exemple.fr")
  assert analyser_requete("POST /login HTTP/1.1\nContent-Length: 12\n") == ("POST", "/login", "HTTP/1.1", None)
  assert analyser_requete("GET / HTTP/1.1\nhost: a.fr:8080\n")[3] == "a.fr:8080"
  assert famille(200) == "succès"
  assert famille(301) == "redirection"
  assert famille(404) == "erreur client"
  assert famille(503) == "erreur serveur"
  assert famille(101) == "autre"
hints:
  - "La première ligne se découpe avec `.split()` en trois morceaux."
  - "Pour chaque en-tête, `ligne.split(\":\", 1)` ne coupe qu'au premier deux-points (utile pour un hôte avec port)."
  - Le chiffre des centaines d'un code s'obtient avec `code // 100`.
```

## TLS : un canal sûr

En **HTTP** simple, tout circule en clair : un routeur intermédiaire, un Wi-Fi public ou un attaquant sur le trajet peut lire et modifier les échanges. **HTTPS** (HTTP au-dessus de **TLS**, port 443) règle ce problème. TLS apporte trois garanties :

- **confidentialité** : les données sont **chiffrées** ;
- **authenticité** : le serveur prouve son identité grâce à un **certificat** signé par une autorité de certification reconnue par votre navigateur ;
- **intégrité** : toute modification en route est détectée.

La poignée de main TLS 1.3, schématisée :

```mermaid
%% caption: Poignée de main TLS 1.3 simplifiée
sequenceDiagram
  participant C as Navigateur
  participant S as Serveur web
  C->>S: ClientHello, versions et algorithmes acceptés, part de clé
  S->>C: ServerHello, certificat, part de clé, Finished
  Note over C: Vérifie le certificat (autorité reconnue, nom du site, validité)
  C->>S: Finished
  Note over C,S: Clés de session communes, tout est désormais chiffré
  C->>S: Requête HTTP chiffrée
  S->>C: Réponse HTTP chiffrée
```

:::warning Cadenas n'est pas synonyme de site honnête
Le cadenas garantit que vous parlez bien au site **dont le nom est dans la barre d'adresse**, et que personne n'écoute en chemin. Il ne dit rien de l'honnêteté du site : un site de hameçonnage peut avoir un certificat valide, d'où l'importance de vérifier le nom de domaine.
:::

Au total, ouvrir une page en HTTPS fait intervenir presque tout ce que vous avez appris :

```mermaid
%% caption: Les étapes pour afficher une page HTTPS
flowchart LR
  A[DNS<br/>nom vers adresse IP] --> B[TCP<br/>SYN, SYN-ACK, ACK]
  B --> C[TLS<br/>certificat et clés]
  C --> D[HTTP<br/>requête et réponse]
```

## NAT : une adresse publique pour tout un réseau

Les adresses privées (`192.168.x.x`…) ne sont pas routées sur Internet. Comment votre téléphone, en `192.168.1.20`, peut-il alors consulter un site ? Grâce au **NAT** (*Network Address Translation*) : votre box **remplace** l'adresse privée source par son adresse **publique**.

Pour que plusieurs appareils partagent la même adresse publique, la box traduit aussi les **ports** (c'est le **PAT**, ou NAT avec surcharge) et conserve une **table de traduction**.

| Direction | Adresse:port interne | Adresse:port externe (vue d'Internet) |
| --- | --- | --- |
| Téléphone | 192.168.1.20:51514 | 203.0.113.5:40001 |
| Portable | 192.168.1.30:51514 | 203.0.113.5:40002 |
| PC | 192.168.1.40:49800 | 203.0.113.5:40003 |

```mermaid
%% caption: Le PAT remplace l'adresse et le port source à la sortie
sequenceDiagram
  participant T as Téléphone 192.168.1.20
  participant B as Box (203.0.113.5)
  participant W as Serveur web
  T->>B: src 192.168.1.20:51514 vers serveur:443
  Note over B: Table NAT, 203.0.113.5:40001 correspond à 192.168.1.20:51514
  B->>W: src 203.0.113.5:40001 vers serveur:443
  W->>B: réponse vers 203.0.113.5:40001
  B->>T: réponse retraduite vers 192.168.1.20:51514
```

Conséquences à connaître :

- les machines internes **ne sont pas joignables depuis Internet** sans règle spéciale (c'est un effet protecteur, mais pas un pare-feu) ;
- pour exposer un serveur interne, on configure une **redirection de port** (*port forwarding*) : tout ce qui arrive sur `203.0.113.5:443` est envoyé vers `192.168.1.50:443` ;
- le NAT consomme de la mémoire dans la table et complique certains protocoles (téléphonie, jeux) ;
- les opérateurs mutualisent parfois une adresse entre plusieurs abonnés (**CGNAT**), avec les mêmes limites.

```exercise
title: Simuler une table de traduction PAT
language: python
instructions: |-
  Écrivez `attribuer_ports(connexions, port_depart=40000)` qui reçoit une liste de connexions sortantes `(ip_privee, port_prive)` et renvoie un dictionnaire `{port_public: (ip_privee, port_prive)}`.

  - les ports publics sont attribués dans l'ordre d'arrivée, en partant de `port_depart` ;
  - si la **même** connexion `(ip_privee, port_prive)` apparaît plusieurs fois, elle conserve son premier port public (pas de nouvelle entrée).

  Exemple : `attribuer_ports([("192.168.1.20", 51514), ("192.168.1.30", 51514)])` renvoie `{40000: ("192.168.1.20", 51514), 40001: ("192.168.1.30", 51514)}`.
starter: |-
  def attribuer_ports(connexions, port_depart=40000):
      # À compléter
      pass
solution: |-
  def attribuer_ports(connexions, port_depart=40000):
      table = {}
      deja_vu = {}
      prochain = port_depart
      for connexion in connexions:
          if connexion in deja_vu:
              continue
          deja_vu[connexion] = prochain
          table[prochain] = connexion
          prochain += 1
      return table
tests: |-
  c = [("192.168.1.20", 51514), ("192.168.1.30", 51514)]
  assert attribuer_ports(c) == {40000: ("192.168.1.20", 51514), 40001: ("192.168.1.30", 51514)}
  assert attribuer_ports(c + [("192.168.1.20", 51514)]) == {40000: ("192.168.1.20", 51514), 40001: ("192.168.1.30", 51514)}
  assert attribuer_ports([("10.0.0.1", 1000)], 50000) == {50000: ("10.0.0.1", 1000)}
  assert attribuer_ports([]) == {}
hints:
  - Gardez un dictionnaire des connexions déjà vues pour éviter les doublons.
  - Incrémentez le port public seulement quand une nouvelle entrée est créée.
```

```match
title: Dans quel ordre, et avec quoi ?
instructions: Associez chaque outil de la page web à son rôle.
pairs:
  - [DNS, Trouver l'adresse IP du serveur]
  - [TCP, Établir une connexion fiable]
  - [TLS, Chiffrer et authentifier l'échange]
  - [HTTP, Demander et recevoir la page]
  - [NAT, Partager une adresse publique entre plusieurs machines]
```

```flashcards
title: HTTP, TLS et NAT
cards:
  - front: Code 404
    back: Ressource introuvable, erreur du client.
  - front: Code 503
    back: Service indisponible, erreur du serveur.
  - front: HTTPS
    back: HTTP au-dessus de TLS, port 443.
  - front: Certificat
    back: Document signé par une autorité, qui lie un nom de domaine à une clé publique.
  - front: PAT
    back: NAT avec traduction des ports, plusieurs machines partagent une adresse publique.
  - front: Port forwarding
    back: Redirection d'un port de l'adresse publique vers une machine interne.
```

## Quiz de fin de leçon

```quiz
title: Quiz — HTTP, TLS et NAT
kind: practice
settings:
  passingScore: 70
  feedback: immediate
questions:
  - type: single
    prompt: Une page renvoie le code `403`. Que cela signifie-t-il ?
    choices:
      - text: Le serveur a rencontré une erreur interne
        feedback: Ce serait un code 5xx, comme 500.
      - text: La ressource n'existe pas
        feedback: C'est le code 404.
      - text: L'accès est interdit au client malgré une requête valide
        correct: true
      - text: La ressource a été déplacée définitivement
    explanation: "403 Forbidden est une erreur de la famille 4xx : le serveur comprend la demande mais refuse de l'exécuter."
    difficulty: moyen
  - type: multiple
    prompt: Que garantit TLS ?
    choices:
      - text: La confidentialité des échanges
        correct: true
      - text: L'authenticité du serveur grâce au certificat
        correct: true
      - text: L'honnêteté du site visité
        feedback: TLS prouve l'identité du serveur, pas ses intentions.
      - text: L'intégrité des données échangées
        correct: true
    explanation: Chiffrement, authentification du serveur et intégrité. Le certificat ne garantit pas la bonne foi du propriétaire du site.
    difficulty: moyen
  - type: truefalse
    prompt: HTTP/3 s'appuie sur UDP (via QUIC) plutôt que sur TCP.
    answer: true
    explanation: QUIC fonctionne au-dessus d'UDP et réimplémente fiabilité et chiffrement, ce qui évite le blocage en tête de file de TCP.
    difficulty: moyen
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de l'ouverture d'une page HTTPS.
    items:
      - Résolution DNS du nom
      - Poignée de main TCP
      - Poignée de main TLS
      - Requête HTTP chiffrée
    explanation: On a besoin de l'adresse (DNS), puis d'une connexion (TCP), puis d'un canal sûr (TLS), et enfin on dialogue en HTTP.
    difficulty: moyen
  - type: single
    prompt: Dans un PAT, comment la box distingue-t-elle les réponses destinées à deux appareils internes ?
    choices:
      - text: Par l'adresse MAC de chaque appareil
      - text: Par le numéro de port externe attribué à chaque connexion
        correct: true
      - text: Par l'adresse IP publique, différente pour chaque appareil
        feedback: Tous les appareils partagent la même adresse publique, c'est justement l'intérêt du PAT.
      - text: Par le TTL
    explanation: La table NAT associe chaque port externe à une connexion interne (adresse privée et port).
    difficulty: difficile
```

:::remember À retenir
- **HTTP** est un protocole requête-réponse sans état : méthode + chemin + en-têtes, puis code de statut (2xx succès, 3xx redirection, 4xx erreur client, 5xx erreur serveur).
- **HTTPS = HTTP + TLS** (port 443) : confidentialité, authenticité (certificat) et intégrité, mais pas honnêteté du site.
- Une page web mobilise **DNS, TCP, TLS puis HTTP**.
- Le **NAT/PAT** remplace l'adresse privée par l'adresse publique et mémorise la correspondance par port ; il impose une redirection de port pour exposer un serveur.

Reste à protéger tout cela : pare-feu, bonnes pratiques de sécurité et Wi-Fi.
:::
