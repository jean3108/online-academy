---
title: Quiz du module 1 — Structurer avec HTML
summary: Vérifiez vos acquis sur le web, la structure d'un document, le contenu et les formulaires.
duration: 15
kind: quiz
---

Dix questions pour valider le module. Prenez le temps de lire les explications, même quand vous avez bien répondu.

````quiz
id: quiz-module-1
title: Quiz du module 1
kind: graded
settings:
  passingScore: 70
  feedback: end
questions:
  - type: single
    prompt: Quelle partie de l'URL `https://exemple.fr:443/cours/page.html?id=3` désigne la ressource demandée sur le serveur ?
    choices:
      - text: "`exemple.fr`"
      - text: "`/cours/page.html`"
        correct: true
      - text: "`?id=3`"
      - text: "`https`"
    explanation: Le chemin identifie la ressource. L'hôte désigne le serveur, `?id=3` ajoute un paramètre et `https` est le protocole.
    difficulty: facile
  - type: matching
    prompt: Associez chaque technologie à son rôle.
    pairs:
      - left: HTML
        right: Structure et sens du contenu
      - left: CSS
        right: Apparence
      - left: JavaScript
        right: Interactions
    explanation: Séparer structure, présentation et comportement rend le site plus facile à maintenir.
    difficulty: facile
  - type: single
    prompt: Que fait `<meta charset="utf-8">` ?
    choices:
      - text: Il choisit la police du site.
      - text: Il déclare l'encodage, pour que les caractères accentués s'affichent correctement.
        correct: true
      - text: Il active le mode mobile.
        feedback: C'est le rôle de la balise `meta viewport`.
    explanation: Sans déclaration d'encodage correcte, `é` peut s'afficher `Ã©`.
    difficulty: facile
  - type: multiple
    prompt: Quels éléments appartiennent normalement à `<head>` ?
    choices:
      - text: "`<title>`"
        correct: true
      - text: "`<h1>`"
      - text: "`<meta charset=\"utf-8\">`"
        correct: true
      - text: "`<nav>`"
    explanation: "`head` contient des informations sur le document. `h1` et `nav` sont du contenu visible, donc dans `body`."
    difficulty: moyen
  - type: single
    prompt: Une page contient trois fiches de produits indépendantes, chacune pouvant être republiée seule. Quel élément est le plus adapté pour chaque fiche ?
    choices:
      - text: "`<section>`"
        feedback: "`section` regroupe un thème. Une fiche autonome relève plutôt d'`article`."
      - text: "`<article>`"
        correct: true
      - text: "`<aside>`"
      - text: "`<div>`"
    explanation: Un contenu qui garde son sens isolé est un `article`.
    difficulty: moyen
  - type: truefalse
    prompt: Il est correct d'utiliser un `<h4>` juste après un `<h2>` si la taille par défaut du `<h4>` vous plaît.
    answer: false
    explanation: Sauter un niveau brouille le plan de la page. Choisissez le niveau pour la hiérarchie et ajustez la taille en CSS.
    difficulty: moyen
  - type: single
    prompt: Une image est un simple filet décoratif entre deux sections. Quel attribut `alt` choisir ?
    choices:
      - text: "`alt=\"filet\"`"
      - text: "`alt=\"\"`"
        correct: true
      - text: "Ne pas mettre d'attribut `alt`"
        feedback: Sans `alt`, certains lecteurs annoncent le nom du fichier.
    explanation: Un `alt` vide signale que l'image est décorative et doit être ignorée.
    difficulty: moyen
  - type: ordering
    prompt: Remettez ces éléments dans l'ordre d'apparition normal d'un document.
    items:
      - "`<!DOCTYPE html>`"
      - "`<html lang=\"fr\">`"
      - "`<head>`"
      - "`<body>`"
    explanation: Le doctype précède tout, puis la racine `html`, l'en-tête `head` et enfin le corps `body`.
    difficulty: facile
  - type: single
    prompt: Quel est le bon intitulé de lien ?
    choices:
      - text: Cliquez ici
      - text: Télécharger le guide d'installation (PDF, 2 Mo)
        correct: true
      - text: Lien
    explanation: Un intitulé doit se comprendre hors contexte, car les lecteurs d'écran listent les liens d'une page.
    difficulty: moyen
  - type: truefalse
    prompt: Un `<input>` sans attribut `name` est quand même envoyé avec le formulaire.
    answer: false
    explanation: "Sans `name`, la donnée n'a pas de clé : le navigateur ne l'inclut pas dans la requête."
    difficulty: difficile
````
