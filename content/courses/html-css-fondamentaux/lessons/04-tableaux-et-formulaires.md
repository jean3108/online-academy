---
title: Tableaux et formulaires
summary: Présenter des données tabulaires accessibles et recueillir des saisies avec validation native.
duration: 35
kind: lesson
---

Un horaire de trains, c'est un tableau. Une inscription à une newsletter, c'est un formulaire. Ces deux éléments sont parmi les plus utilisés du web, et parmi les plus mal construits : tableaux détournés pour faire de la mise en page, champs sans étiquette, validation oubliée. Faisons-les bien dès le départ.

**Objectifs de la leçon**

- Construire un tableau avec en-têtes, légende et regroupements.
- Associer chaque champ à son étiquette `<label>`.
- Choisir le bon type de champ (`email`, `number`, `date`, `select`, `radio`, `checkbox`…).
- Utiliser la validation native (`required`, `pattern`, `min`, `max`, `minlength`).

## Les tableaux : pour des données, pas pour la mise en page

Un tableau présente des **données à deux dimensions**. Ne l'employez jamais pour positionner des blocs sur la page : CSS (leçons suivantes) est fait pour cela.

```html run
<table>
  <caption>Notes du semestre</caption>
  <thead>
    <tr>
      <th scope="col">Matière</th>
      <th scope="col">Coefficient</th>
      <th scope="col">Note</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Web</th>
      <td>3</td>
      <td>15</td>
    </tr>
    <tr>
      <th scope="row">Algorithmique</th>
      <td>2</td>
      <td>12</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row">Moyenne</th>
      <td></td>
      <td>13,8</td>
    </tr>
  </tfoot>
</table>

<style>
  table { border-collapse: collapse; font-family: sans-serif; }
  th, td { border: 1px solid #888; padding: 0.4rem 0.8rem; }
  caption { font-weight: bold; margin-bottom: 0.4rem; }
</style>
```

| Élément | Rôle |
| --- | --- |
| `<caption>` | Titre du tableau, lu par les lecteurs d'écran |
| `<thead>`, `<tbody>`, `<tfoot>` | En-tête, corps et pied du tableau |
| `<tr>` | Une ligne |
| `<th>` | Une cellule d'en-tête ; `scope="col"` ou `scope="row"` précise ce qu'elle décrit |
| `<td>` | Une cellule de données |

Pour fusionner des cellules, utilisez `colspan` (colonnes) et `rowspan` (lignes). Les attributs `scope` permettent à un lecteur d'écran d'annoncer « Web, coefficient, 3 » plutôt qu'un simple « 3 ».

## Un formulaire de base

Le formulaire envoie des données au serveur. L'élément `<form>` a deux attributs principaux : `action` (l'adresse qui recevra les données) et `method` (`get` ou `post`). Chaque champ porte un attribut `name` : c'est lui qui nomme la donnée envoyée.

```html run
<form action="https://example.com/inscription" method="post">
  <p>
    <label for="nom">Nom complet</label><br>
    <input type="text" id="nom" name="nom" required>
  </p>
  <p>
    <label for="mail">Adresse e-mail</label><br>
    <input type="email" id="mail" name="mail" required>
  </p>
  <p>
    <button type="submit">S'inscrire</button>
  </p>
</form>
```

:::warning Sans `<label>`, pas de champ
Un `<label for="nom">` relié à l'`id="nom"` du champ fait trois choses : il annonce le but du champ aux lecteurs d'écran, agrandit la zone cliquable (un clic sur le texte active le champ) et rend la saisie compréhensible hors contexte. Un `placeholder` **n'est pas** un label : il disparaît dès que l'on tape.
:::

## Choisir le bon type de champ

L'attribut `type` de `<input>` change tout. Il adapte le clavier affiché sur mobile, déclenche des contrôles automatiques et fournit des widgets (calendrier, sélecteur de couleur).

| Besoin | Élément |
| --- | --- |
| Texte court | `<input type="text">` |
| Adresse e-mail | `<input type="email">` |
| Mot de passe | `<input type="password">` |
| Nombre | `<input type="number" min="0" max="10">` |
| Date | `<input type="date">` |
| Texte long | `<textarea rows="4"></textarea>` |
| Un choix parmi une liste | `<select>` avec des `<option>` |
| Un choix parmi quelques options | `<input type="radio">` (même `name`) |
| Une case à cocher | `<input type="checkbox">` |

Les cases et boutons radio se regroupent dans un `<fieldset>` titré par une `<legend>`.

```html run
<form>
  <fieldset>
    <legend>Votre niveau</legend>
    <p><input type="radio" id="debutant" name="niveau" value="debutant" checked>
       <label for="debutant">Débutant</label></p>
    <p><input type="radio" id="inter" name="niveau" value="intermediaire">
       <label for="inter">Intermédiaire</label></p>
  </fieldset>

  <p>
    <label for="ville">Ville</label>
    <select id="ville" name="ville">
      <option value="">-- Choisir --</option>
      <option value="lyon">Lyon</option>
      <option value="nantes">Nantes</option>
    </select>
  </p>

  <p>
    <input type="checkbox" id="cgu" name="cgu" required>
    <label for="cgu">J'accepte les conditions d'utilisation</label>
  </p>
  <button type="submit">Envoyer</button>
</form>
```

## La validation native

Le navigateur sait contrôler les saisies **avant** l'envoi, sans une ligne de JavaScript. Quelques attributs suffisent.

| Attribut | Effet |
| --- | --- |
| `required` | Le champ ne peut pas rester vide |
| `minlength`, `maxlength` | Longueur minimale et maximale du texte |
| `min`, `max`, `step` | Bornes et pas d'un nombre ou d'une date |
| `pattern` | Expression régulière que la saisie doit respecter |
| `type="email"` | Vérifie la forme `quelquechose@domaine` |

Essayez d'envoyer ce formulaire avec des valeurs invalides : le navigateur affiche un message et bloque l'envoi.

```html run
<form onsubmit="event.preventDefault(); alert('Formulaire valide !')">
  <p>
    <label for="code">Code postal (5 chiffres)</label><br>
    <input id="code" name="code" required pattern="[0-9]{5}" inputmode="numeric"
           title="Cinq chiffres, par exemple 75011">
  </p>
  <p>
    <label for="age">Âge (18 à 99)</label><br>
    <input id="age" name="age" type="number" min="18" max="99" required>
  </p>
  <button type="submit">Valider</button>
</form>
```

:::danger La validation côté navigateur ne suffit jamais
Elle améliore l'expérience, mais un utilisateur malveillant peut la contourner. Le **serveur** doit toujours revalider toutes les données reçues.
:::

## Exercices

```exercise
title: Un formulaire de contact accessible
language: html
instructions: |-
  Réécrivez ce formulaire pour qu'il soit correct : chaque champ doit avoir un `label` relié par `for`/`id`, le champ e-mail doit être de type `email` et obligatoire, le message doit être un `textarea`, et le bouton doit être un bouton d'envoi.
starter: |-
  <form action="/contact" method="post">
    Nom : <input type="text" name="nom">
    E-mail : <input type="text" name="mail">
    Message : <input type="text" name="message">
    <input type="button" value="Envoyer">
  </form>
solution: |-
  <form action="/contact" method="post">
    <p>
      <label for="nom">Nom</label>
      <input type="text" id="nom" name="nom">
    </p>
    <p>
      <label for="mail">E-mail</label>
      <input type="email" id="mail" name="mail" required>
    </p>
    <p>
      <label for="message">Message</label>
      <textarea id="message" name="message" rows="4"></textarea>
    </p>
    <button type="submit">Envoyer</button>
  </form>
hints:
  - Chaque champ reçoit un `id` ; le `label` correspondant a `for` égal à cet `id`.
  - Le type `email` et l'attribut `required` font la validation.
  - Un `button type="submit"` envoie le formulaire ; `type="button"` ne fait rien.
```

```match
title: Le bon champ pour le bon besoin
pairs:
  - [Choisir une date, '<input type="date">']
  - [Saisir plusieurs lignes, "<textarea>"]
  - [Choisir une seule option parmi trois visibles, '<input type="radio">']
  - [Accepter des conditions, '<input type="checkbox">']
```

````quiz
title: Quiz — Tableaux et formulaires
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Quel est le rôle de l'attribut `for` d'un `<label>` ?
    choices:
      - text: Il indique l'adresse où envoyer les données.
      - text: Il contient l'`id` du champ auquel l'étiquette est associée.
        correct: true
      - text: Il rend le champ obligatoire.
        feedback: Le caractère obligatoire est géré par l'attribut `required` du champ.
    explanation: "`for` référence l'`id` du champ. Le clic sur le texte active alors le champ, et les lecteurs d'écran annoncent l'étiquette."
    difficulty: facile
  - type: truefalse
    prompt: Un attribut `placeholder` peut remplacer un `<label>`.
    answer: false
    explanation: Le texte indicatif disparaît à la saisie, a souvent un faible contraste et n'est pas toujours annoncé. Il complète un label, il ne le remplace pas.
    difficulty: moyen
  - type: single
    prompt: Quelle balise indique qu'une cellule décrit toute sa colonne ?
    choices:
      - text: "`<td scope=\"col\">`"
      - text: "`<th scope=\"col\">`"
        correct: true
      - text: "`<caption>`"
    explanation: "`<th>` est la cellule d'en-tête ; `scope=\"col\"` précise qu'elle s'applique à la colonne."
    difficulty: moyen
  - type: single
    prompt: Quel attribut permet de n'accepter qu'un code à cinq chiffres ?
    choices:
      - text: "`maxlength=\"5\"`"
        feedback: Cela limite la longueur mais accepterait des lettres.
      - text: "`pattern=\"[0-9]{5}\"`"
        correct: true
      - text: "`min=\"5\"`"
    explanation: "`pattern` applique une expression régulière : `[0-9]{5}` signifie exactement cinq chiffres."
    difficulty: moyen
  - type: short
    prompt: Quel attribut de `<input>` nomme la donnée envoyée au serveur ?
    answers:
      - name
      - "`name`"
    explanation: "`name` est la clé de la donnée dans la requête. Sans lui, le champ n'est pas envoyé."
    difficulty: moyen
  - type: truefalse
    prompt: Si le navigateur valide un formulaire, le serveur n'a plus besoin de contrôler les données.
    answer: false
    explanation: Un client peut contourner la validation du navigateur (outils de développement, requête manuelle). Le serveur revalide toujours.
    difficulty: difficile
````

:::remember À retenir
- Un tableau sert aux **données** ; il a un `caption`, des `th` avec `scope`, et se découpe en `thead`, `tbody`, `tfoot`.
- Chaque champ possède un `label` relié par `for`/`id`, et un `name` pour l'envoi.
- Le bon `type` d'`input` apporte clavier adapté et contrôles gratuits.
- La validation native (`required`, `pattern`, `min`, `max`) améliore l'expérience mais ne remplace jamais le contrôle serveur.

Vous avez maintenant tous les éléments de HTML. Testez-vous avec le quiz de module.
:::
