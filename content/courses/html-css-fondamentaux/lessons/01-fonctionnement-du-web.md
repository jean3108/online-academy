---
title: Comment fonctionne le web
summary: Client, serveur, URL et HTTP en bref, puis le rôle de HTML, CSS et du navigateur.
duration: 25
kind: lesson
preview: true
---

Vous tapez une adresse, vous appuyez sur Entrée, et une page apparaît en moins d'une seconde. Que s'est-il passé entre votre clavier et l'écran ? Comprendre ce trajet vous évitera bien des mystères quand une image ne s'affiche pas ou qu'une page reste blanche.

**Objectifs de la leçon**

- Décrire le dialogue entre un navigateur (client) et un serveur web.
- Découper une URL en ses parties et lire un code de statut HTTP.
- Distinguer les rôles de HTML, CSS et JavaScript.
- Modifier une page vivante et observer le résultat immédiatement.

## Client et serveur : un dialogue en deux temps

Le web repose sur un échange très simple. Votre navigateur (le **client**) *demande* une ressource ; un ordinateur distant (le **serveur**) *répond*. Rien de plus. Chaque page que vous visitez est le résultat de plusieurs de ces échanges : un pour le document, puis un pour chaque feuille de style, image ou script qu'il mentionne.

```mermaid
%% caption: Le trajet d'une page web
sequenceDiagram
  participant N as Navigateur (client)
  participant S as Serveur web
  N->>S: Requête GET /cours/html
  S-->>N: Réponse 200 OK + document HTML
  N->>S: Requête GET /style.css
  S-->>N: Réponse 200 OK + feuille de style
  N->>S: Requête GET /logo.png
  S-->>N: Réponse 200 OK + image
  Note over N: Le navigateur assemble et affiche la page
```

:::definition Client / serveur
Le **client** est le programme qui émet une demande (ici, votre navigateur). Le **serveur** est le programme qui attend les demandes et renvoie des ressources : documents, images, données.
:::

## L'URL : l'adresse d'une ressource

Une **URL** (*Uniform Resource Locator*) indique où se trouve une ressource et comment la demander. Prenons un exemple.

```text
https://www.exemple.fr:443/cours/html/intro.html?lang=fr#titres
```

| Partie | Valeur | Rôle |
| --- | --- | --- |
| Schéma | `https` | Le protocole utilisé (HTTP chiffré) |
| Hôte | `www.exemple.fr` | Le nom du serveur |
| Port | `443` | La porte d'entrée du serveur (implicite pour `https`) |
| Chemin | `/cours/html/intro.html` | La ressource demandée sur ce serveur |
| Paramètres | `?lang=fr` | Des informations complémentaires (la *query string*) |
| Fragment | `#titres` | Un point d'ancrage dans la page, géré par le navigateur seul |

Le fragment n'est jamais envoyé au serveur : il sert uniquement au navigateur pour faire défiler la page jusqu'à l'élément visé.

```fill
title: Décomposer une URL
instructions: Complétez la description de l'URL `https://blog.exemple.fr/articles/css.html?page=2`.
text: |-
  Le schéma est {{https}}, l'hôte est {{blog.exemple.fr}},
  le chemin est {{/articles/css.html}} et le paramètre commence après le caractère {{?}}.
```

## HTTP en bref

**HTTP** (*HyperText Transfer Protocol*) est le langage du dialogue. Une requête contient une **méthode** et un chemin ; la réponse contient un **code de statut** et, en général, un contenu.

| Méthode | Usage courant |
| --- | --- |
| `GET` | Lire une ressource (afficher une page) |
| `POST` | Envoyer des données (valider un formulaire) |

| Code | Signification |
| --- | --- |
| `200` | Tout s'est bien passé |
| `301` | La ressource a définitivement changé d'adresse |
| `404` | Ressource introuvable |
| `500` | Erreur interne du serveur |

:::tip HTTPS, toujours
Le **S** de HTTPS signifie que l'échange est chiffré. Un site qui collecte un mot de passe ou une adresse e-mail sans HTTPS expose ses visiteurs. Aujourd'hui, c'est la norme pour tous les sites.
:::

## Trois langages, trois rôles

Une page web moderne combine trois technologies, chacune avec une responsabilité claire.

```mermaid
%% caption: Trois couches complémentaires
flowchart TB
  H[HTML : la structure et le sens] --> C[CSS : la présentation]
  C --> J[JavaScript : le comportement]
```

- **HTML** décrit le *contenu* et sa signification : ceci est un titre, ceci est une liste, ceci est un lien.
- **CSS** décrit l'*apparence* : couleurs, tailles, positions.
- **JavaScript** ajoute l'*interaction* : réagir à un clic, charger des données. Il n'est pas au programme de ce cours.

Cette séparation est une grande force : on peut refaire entièrement le design d'un site sans toucher au contenu. Elle vous guidera dans tout le cours.

## Voir de vos yeux : une page vivante

Voici une page minuscule. Le bloc ci-dessous est **modifiable** : changez le texte du titre, la couleur, puis relancez. Vous venez d'écrire votre premier HTML et votre premier CSS.

```html run
<h1>Bonjour le web</h1>
<p>Cette page est décrite en HTML et mise en forme en CSS.</p>

<style>
  h1 { color: darkgreen; }
  p  { font-family: sans-serif; }
</style>
```

:::info Le navigateur est votre meilleur outil
Sur n'importe quelle page, un clic droit puis « Inspecter » (ou la touche F12) ouvre les outils de développement. Vous y voyez le HTML reçu, le CSS appliqué et les requêtes échangées. Nous y reviendrons en détail.
:::

```match
title: Qui fait quoi ?
instructions: Associez chaque technologie à son rôle.
pairs:
  - [HTML, Décrire la structure et le sens du contenu]
  - [CSS, "Définir l'apparence (couleurs, tailles, positions)"]
  - [JavaScript, Ajouter de l'interaction]
  - [HTTP, Régler le dialogue entre client et serveur]
```

```flashcards
title: Vocabulaire du web
cards:
  - front: Client
    back: Le programme qui émet une requête, typiquement le navigateur.
  - front: Serveur
    back: Le programme qui répond aux requêtes en renvoyant des ressources.
  - front: URL
    back: L'adresse complète d'une ressource (schéma, hôte, chemin…).
  - front: Code de statut 404
    back: Le serveur n'a pas trouvé la ressource demandée.
  - front: HTTPS
    back: HTTP chiffré, qui protège l'échange contre l'espionnage.
  - front: Fragment
    back: La partie après `#` ; le navigateur s'en sert pour se placer dans la page.
```

````quiz
title: Quiz — Comment fonctionne le web
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Dans l'URL `https://exemple.fr/contact.html#carte`, quelle partie n'est jamais envoyée au serveur ?
    choices:
      - text: "`/contact.html`"
        feedback: Le chemin est bien envoyé, c'est ce qui permet au serveur de savoir quoi renvoyer.
      - text: "`#carte`"
        correct: true
      - text: "`https`"
      - text: "`exemple.fr`"
    explanation: Le fragment (`#carte`) est traité par le navigateur seul, pour se placer dans la page. Le chemin, lui, identifie la ressource demandée.
    difficulty: facile
  - type: single
    prompt: Un navigateur reçoit le code `404`. Que signifie-t-il ?
    choices:
      - text: Le serveur a rencontré une erreur interne.
        feedback: Cela correspond au code 500.
      - text: La ressource demandée est introuvable.
        correct: true
      - text: La ressource a été déplacée définitivement.
      - text: La requête a réussi.
    explanation: "`404` signale une ressource introuvable. Une erreur interne serait un `500`, un déplacement définitif un `301`."
    difficulty: facile
  - type: truefalse
    prompt: Le CSS décide du sens des contenus (titre, liste, lien) tandis que le HTML décide de leur apparence.
    answer: false
    explanation: C'est l'inverse. HTML décrit le sens et la structure ; CSS décrit l'apparence.
    difficulty: facile
  - type: ordering
    prompt: Remettez dans l'ordre les étapes de l'affichage d'une page.
    items:
      - Le navigateur envoie une requête au serveur
      - Le serveur renvoie le document HTML
      - Le navigateur lit le HTML et demande le CSS et les images
      - Le navigateur assemble et affiche la page
    explanation: Le document HTML arrive en premier ; c'est en le lisant que le navigateur découvre les autres ressources à demander.
    difficulty: moyen
````

:::remember À retenir
- Le navigateur (client) envoie une **requête**, le serveur renvoie une **réponse** ; une page en demande plusieurs.
- Une URL se compose d'un schéma, d'un hôte, d'un chemin, de paramètres et d'un fragment.
- Les codes de statut disent le résultat : `200` réussi, `301` déplacé, `404` introuvable, `500` erreur serveur.
- HTML = structure et sens, CSS = apparence, JavaScript = comportement.

Dans la leçon suivante, vous écrivez la structure complète d'un document HTML5 et découvrez les balises sémantiques.
:::
