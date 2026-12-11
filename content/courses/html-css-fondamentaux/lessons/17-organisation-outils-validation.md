---
title: Organiser son CSS, déboguer et valider
summary: Structure d'une feuille de style, nommage, outils de développement, validation W3C et bonnes pratiques.
duration: 30
kind: lesson
---

Deux semaines après avoir écrit votre feuille de style, vous n'osez plus y toucher : un changement ici casse quelque chose là-bas, et personne ne sait pourquoi cette règle existe. Un CSS maintenable ne vient pas du talent, mais de quelques habitudes d'organisation, d'outils de diagnostic et d'une validation systématique.

**Objectifs de la leçon**

- Structurer une feuille de style et nommer ses classes de façon cohérente.
- Diagnostiquer un problème avec les outils de développement du navigateur.
- Valider un document avec les validateurs W3C et corriger les erreurs courantes.
- Appliquer une liste de bonnes pratiques avant de livrer.

## Organiser une feuille de style

Une feuille de style lisible suit un **ordre du général au particulier**, qui correspond d'ailleurs à la cascade.

```css
/* 1. Variables et thème */
:root { --primaire: #0b6bcb; --espace: 1rem; }

/* 2. Réinitialisation minimale */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; }
img { max-width: 100%; height: auto; }

/* 3. Éléments de base (titres, liens, listes) */
h1, h2, h3 { line-height: 1.2; }
a { color: var(--primaire); }

/* 4. Mise en page (conteneurs, grilles) */
.conteneur { max-width: 70rem; margin: 0 auto; padding: 0 var(--espace); }

/* 5. Composants (carte, bouton, navigation) */
.carte { /* ... */ }
.bouton { /* ... */ }

/* 6. Utilitaires et variantes */
.centre { text-align: center; }

/* 7. Media queries propres à chaque composant, juste après lui */
```

Chaque section est repérée par un commentaire. Les règles d'un composant restent **groupées**, et ses media queries se placent juste après lui, pour que tout ce qui le concerne soit au même endroit.

### Nommer ses classes

Un nommage cohérent évite les collisions et rend le code lisible. La convention **BEM** (*Bloc, Élément, Modificateur*) est la plus répandue.

| Élément | Convention | Exemple |
| --- | --- | --- |
| Bloc | `.nom` | `.carte` |
| Élément | `.bloc__element` | `.carte__titre` |
| Modificateur | `.bloc--variante` | `.carte--mise-en-avant` |

```html run
<article class="carte carte--mise-en-avant">
  <h2 class="carte__titre">Cours de CSS</h2>
  <p class="carte__texte">Un composant nommé en BEM.</p>
</article>

<style>
  .carte { border: 1px solid #ccc; padding: 1rem; max-width: 20rem; font-family: sans-serif; border-radius: .5rem; }
  .carte__titre { margin-top: 0; font-size: 1.25rem; }
  .carte--mise-en-avant { border-color: goldenrod; background: lightyellow; }
</style>
```

Peu importe la convention exacte, pourvu qu'elle soit **la même partout** et qu'elle décrive le rôle, pas l'apparence.

:::tip Des sélecteurs courts et plats
Visez des sélecteurs d'une classe (`.carte__titre`), pas des chaînes comme `div.contenu ul li a`. Ils sont plus faciles à surcharger, à lire, et leur spécificité reste basse et uniforme.
:::

## Les outils de développement

Tous les navigateurs modernes intègrent des outils de développement (F12, ou clic droit puis « Inspecter »). Ils sont à CSS ce qu'est le débogueur à un programme.

| Panneau | Ce qu'il permet |
| --- | --- |
| **Éléments** (Inspecteur) | Voir l'arbre HTML, les règles CSS appliquées (celles barrées sont écrasées), modifier en direct |
| **Styles calculés** | Voir la valeur finale de chaque propriété, et d'où elle vient |
| **Modèle de boîte** | Schéma coloré de contenu, padding, bordure, marge |
| **Réseau** | Lister les requêtes, leur statut (200, 404…) et leur taille |
| **Mode appareil** | Simuler différentes tailles d'écran |
| **Accessibilité** | Voir le nom accessible, le rôle et le contraste |

Voici la méthode pour comprendre pourquoi une règle ne s'applique pas.

```mermaid
%% caption: Déboguer une règle CSS qui ne s'applique pas
flowchart TD
  A[La règle n'a pas d'effet] --> B[Inspecter l'élément]
  B --> C{La règle apparaît-elle dans les styles ?}
  C -->|Non| D[Mauvais sélecteur, fichier non chargé ou faute de frappe]
  C -->|Oui, barrée| E[Une règle plus spécifique ou plus tardive l'emporte]
  C -->|Oui, avec un avertissement| F[Propriété ou valeur invalide]
  D --> G[Corriger puis recharger]
  E --> G
  F --> G
```

Les modifications faites dans les outils sont **temporaires** : une fois la bonne valeur trouvée, reportez-la dans votre fichier. Pour expérimenter, essayez dans la démonstration ci-dessous une règle qui ne fonctionne pas, puis corrigez-la.

```html run
<p class="intro">Pourquoi ce texte n'est-il pas vert ?</p>

<style>
  .intro { color: green; }
  p.intro { color: grey; }  /* Cette règle est plus spécifique : supprimez-la ou changez-la */
</style>
```

## Valider : le W3C

Les validateurs du W3C vérifient que le code respecte les standards. Un HTML valide est plus robuste et plus facile à rendre accessible.

- **Validateur HTML** (validator.w3.org) : signale balises non fermées, attributs inconnus, imbrications interdites, `id` en double, image sans `alt`.
- **Validateur CSS** (jigsaw.w3.org/css-validator) : signale propriétés ou valeurs inconnues et erreurs de syntaxe.

Quelques erreurs classiques détectées :

| Erreur | Correction |
| --- | --- |
| `<img>` sans `alt` | Ajouter un `alt` approprié (ou `alt=""`) |
| `id` en double | Un `id` doit être unique dans la page |
| Élément bloc dans un `<p>` | Réorganiser : un `<p>` n'accepte pas de `<div>` |
| `<title>` manquant | Ajouter un titre dans `<head>` |
| Balise non fermée | Fermer dans l'ordre inverse de l'ouverture |
| Attribut obsolète (`align`, `bgcolor`) | Utiliser le CSS |

:::info Validation et accessibilité
La validation ne garantit pas l'accessibilité (un `alt` peut être valide mais absurde), mais elle élimine toute une catégorie de problèmes. Complétez-la par un contrôle manuel : navigation au clavier, zoom à 200 %, contrastes.
:::

## Bonnes pratiques avant de livrer

- HTML : `lang`, `charset`, `viewport`, `title`, un seul `h1`, sémantique, `alt` partout, `label` pour chaque champ.
- CSS : feuille externe, réinitialisation `box-sizing`, variables pour couleurs et espaces, classes plutôt qu'identifiants, pas de `!important`.
- Mise en page : mobile first, Flexbox pour un axe, Grid pour deux, pas de largeur fixe en `px` pour un conteneur.
- Performance : images dimensionnées et compressées, une ou deux polices, pas de CSS inutilisé.
- Compatibilité : testez sur deux navigateurs et un vrai téléphone ; consultez la compatibilité d'une propriété récente avant de l'utiliser.
- Maintenabilité : commentaires de section, nommage cohérent, règles d'un composant regroupées.

## Exercices

```exercise
title: Corriger un document invalide
language: html
instructions: |-
  Ce document comporte plusieurs erreurs que le validateur signalerait. Corrigez-les : `lang` manquant, `meta charset` manquant, `title` manquant, `img` sans `alt`, deux éléments avec le même `id`, balises mal imbriquées, et utilisation d'un `div` dans un `p`.
starter: |-
  <!DOCTYPE html>
  <html>
    <head>
    </head>
    <body>
      <h1 id="titre">Mon portfolio</h1>
      <p id="titre"><div>Bienvenue</div></p>
      <img src="moi.jpg">
      <p><strong><em>Texte important</strong></em></p>
    </body>
  </html>
solution: |-
  <!DOCTYPE html>
  <html lang="fr">
    <head>
      <meta charset="utf-8">
      <title>Mon portfolio</title>
    </head>
    <body>
      <h1 id="titre">Mon portfolio</h1>
      <p id="intro">Bienvenue</p>
      <img src="moi.jpg" alt="Portrait de l'auteur du portfolio">
      <p><strong><em>Texte important</em></strong></p>
    </body>
  </html>
hints:
  - "`lang`, `meta charset` et `title` se placent sur `html` et dans `head`."
  - Un `id` est unique ; un `p` n'accepte pas de `div`.
  - Fermez les balises dans l'ordre inverse de l'ouverture.
```

```match
title: Outil et usage
pairs:
  - [Panneau Éléments, Voir les règles CSS appliquées et les modifier en direct]
  - [Mode appareil, Simuler un écran de téléphone]
  - [Panneau Réseau, Vérifier qu'un fichier est chargé et son code de statut]
  - [Validateur W3C, Détecter erreurs de syntaxe et d'imbrication]
```

````quiz
title: Quiz — Organisation, outils et validation
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Dans la convention BEM, que désigne `.carte__titre` ?
    choices:
      - text: Un bloc
      - text: Un modificateur de `carte`
        feedback: Un modificateur s'écrit avec deux tirets, comme `.carte--rouge`.
      - text: Un élément du bloc `carte`
        correct: true
    explanation: Le double souligné relie un bloc à l'un de ses éléments ; le double tiret indique une variante.
    difficulty: moyen
  - type: single
    prompt: "Dans l'inspecteur, votre déclaration `color: green` apparaît barrée. Que signifie-t-il ?"
    choices:
      - text: Le navigateur ne connaît pas la propriété `color`.
      - text: Une autre déclaration prioritaire sur le même élément l'a emporté.
        correct: true
      - text: Le fichier CSS n'est pas chargé.
        feedback: Si le fichier n'était pas chargé, la règle n'apparaîtrait pas du tout.
    explanation: Une déclaration barrée est valide mais écrasée par la cascade. Cherchez la règle plus spécifique ou plus tardive.
    difficulty: moyen
  - type: truefalse
    prompt: Les modifications faites dans les outils de développement sont enregistrées dans vos fichiers.
    answer: false
    explanation: Elles sont temporaires, locales et disparaissent au rechargement. Reportez ensuite la correction dans votre code.
    difficulty: facile
  - type: multiple
    prompt: Lesquelles de ces erreurs seraient signalées par le validateur HTML ?
    choices:
      - text: Deux éléments avec le même `id`
        correct: true
      - text: Un `<div>` dans un `<p>`
        correct: true
      - text: Une couleur peu contrastée
      - text: Une balise `<img>` sans `alt`
        correct: true
    explanation: Le validateur contrôle la syntaxe et la structure. Le contraste relève d'un contrôle d'accessibilité distinct.
    difficulty: difficile
  - type: short
    prompt: Quelle touche ouvre habituellement les outils de développement du navigateur ?
    answers:
      - F12
      - f12
    explanation: F12 ouvre les outils sur la plupart des navigateurs ; le clic droit puis « Inspecter » fonctionne aussi.
    difficulty: facile
````

:::remember À retenir
- Organisez la feuille du général au particulier : variables, réinitialisation, base, mise en page, composants, utilitaires.
- Nommez par rôle avec une convention constante (par exemple BEM) et visez des sélecteurs courts.
- L'inspecteur montre quelles règles s'appliquent, lesquelles sont barrées et pourquoi.
- Validez HTML et CSS avec le W3C, puis complétez par un contrôle manuel d'accessibilité.

Vérifiez maintenant le module avec son quiz, puis passez au mini-projet.
:::
