---
title: "Accessibilité web : concevoir pour tout le monde"
summary: Alternatives textuelles, titres, labels, contrastes, clavier et ARIA en bref.
duration: 30
kind: lesson
---

Imaginez utiliser un site sans souris, ou sans voir l'écran, ou sous un soleil éclatant qui rend les textes gris illisibles, ou avec un seul bras valide. Ces situations sont fréquentes : elles concernent des personnes handicapées, mais aussi tout le monde à un moment ou à un autre. L'accessibilité n'est pas une option cosmétique : c'est une qualité de base d'une page.

**Objectifs de la leçon**

- Citer les quatre principes d'un contenu accessible.
- Repérer et corriger les défauts d'accessibilité les plus fréquents.
- Vérifier si un contraste de couleurs respecte le niveau AA.
- Utiliser ARIA à bon escient, c'est-à-dire rarement.

## Les quatre principes

Les règles internationales d'accessibilité (WCAG, utilisées aussi par le référentiel français RGAA) reposent sur quatre principes. Un contenu doit être :

| Principe | Question | Exemple |
| --- | --- | --- |
| **Perceptible** | Chacun peut-il percevoir l'information ? | Texte alternatif sur les images, contrastes suffisants |
| **Utilisable** | Chacun peut-il agir ? | Navigation au clavier, focus visible |
| **Compréhensible** | Le contenu et l'interface sont-ils clairs ? | Langue déclarée, messages d'erreur explicites |
| **Robuste** | Les technologies d'assistance l'interprètent-elles ? | HTML valide et sémantique |

La bonne nouvelle : **la majorité de l'accessibilité vient d'un HTML bien écrit**. Tout ce que vous avez appris dans le module 1 en est la base.

## Les cinq défauts les plus fréquents

Voici le contrôle que vous pouvez faire sur n'importe quelle page.

1. **Images sans `alt`** ou avec un alt absurde (`alt="image1.png"`).
2. **Hiérarchie de titres** sautée ou choisie pour la taille.
3. **Champs sans label** (le placeholder ne compte pas).
4. **Contraste insuffisant** entre le texte et le fond.
5. **Interface inutilisable au clavier** : zone cliquable qui n'est pas un vrai lien ou bouton, focus invisible.

```html run
<!-- Observez : cette page cumule des défauts. Corrigez-les un par un -->
<div style="font-size: 2rem">Mon site</div>
<img src="logo.png">
<div onclick="alert('Salut')" style="color: #aaa; background: white">Cliquez ici</div>
<input placeholder="Votre e-mail">
```

Que faudrait-il corriger ? Le titre est un `div` stylé au lieu d'un `h1`. L'image n'a pas d'`alt`. Le texte cliquable est un `div`, inaccessible au clavier : c'est un `<button>`. Le gris `#aaa` sur blanc est trop pâle. Le champ n'a pas de `label`.

:::tip Utilisez les éléments natifs
Un `<button>` est focalisable au clavier, activable avec Entrée et Espace, et annoncé « bouton » : tout cela gratuitement. Un `div` cliquable demande beaucoup de code pour approcher le même résultat, et y arrive rarement.
:::

## Contraste et couleur

Le **rapport de contraste** compare la luminosité du texte et du fond. Il va de 1 (aucun contraste) à 21 (noir sur blanc). Le niveau **AA** exige :

- au moins **4,5 : 1** pour le texte normal ;
- au moins **3 : 1** pour le texte large (≥ 24 px, ou ≥ 18,66 px en gras) et pour les éléments d'interface (bordures de champs, icônes).

Deuxième règle : **ne jamais transmettre une information par la seule couleur**. Un champ en erreur qui devient simplement rouge est invisible pour une personne daltonienne ; ajoutez un message texte ou une icône.

```html run
<p style="color: #767676; background: #fff; padding: .5rem; font-family: sans-serif">
  Gris #767676 sur blanc : contraste de 4,54 : 1, tout juste conforme AA.
</p>
<p style="color: #999; background: #fff; padding: .5rem; font-family: sans-serif">
  Gris #999999 sur blanc : contraste de 2,85 : 1, insuffisant.
</p>
<p style="color: #b00020; background: #fff; padding: .5rem; font-family: sans-serif">
  <strong>Erreur :</strong> l'adresse e-mail est invalide. (couleur et texte)
</p>
```

:::info Mesurer plutôt que deviner
Les outils de développement du navigateur indiquent le contraste d'une couleur de texte dans le sélecteur de couleur. Des vérificateurs en ligne gratuits existent aussi : copiez-y simplement deux codes couleur.
:::

## Clavier et focus

Beaucoup d'utilisateurs naviguent avec la touche Tab. Le navigateur passe de lien en bouton en champ, dans l'ordre du code source, et dessine un **contour de focus**. Ne le supprimez jamais (`outline: none`) sans le remplacer par un indicateur visible.

Essayez : cliquez dans l'aperçu, puis appuyez sur Tab plusieurs fois.

```html run
<a href="#">Premier lien</a>
<button>Un bouton</button>
<label>Un champ <input></label>
<a href="#">Dernier lien</a>
```

Ajoutez en tête de page un **lien d'évitement** (« Aller au contenu ») pour que les utilisateurs du clavier puissent sauter la navigation : `<a href="#contenu">Aller au contenu</a>`, avec `<main id="contenu">` plus bas.

## ARIA en bref

**ARIA** (*Accessible Rich Internet Applications*) est un ensemble d'attributs qui ajoutent du sens aux technologies d'assistance quand HTML ne suffit pas. La règle d'or : **pas d'ARIA vaut mieux que du mauvais ARIA**. Utilisez d'abord l'élément natif.

| Attribut | Usage |
| --- | --- |
| `aria-label="Fermer"` | Donne un nom à un élément sans texte visible (un bouton avec seulement une icône) |
| `aria-labelledby="id"` | Prend le nom d'un autre élément de la page |
| `aria-describedby="id"` | Associe une description (aide, message d'erreur) |
| `aria-expanded="true"` | Indique qu'un bouton a déplié une zone |
| `aria-live="polite"` | Annonce les changements d'une zone mise à jour dynamiquement |
| `aria-hidden="true"` | Cache un élément purement décoratif aux lecteurs d'écran |

```html run
<nav aria-label="Navigation principale">
  <ul><li><a href="#">Accueil</a></li></ul>
</nav>
<nav aria-label="Pied de page">
  <ul><li><a href="#">Mentions légales</a></li></ul>
</nav>

<button aria-label="Fermer la fenêtre">✕</button>
```

Quand une page possède plusieurs `<nav>`, `aria-label` les distingue : « Navigation principale » et « Pied de page ». Le bouton de fermeture, lui, n'a que le symbole ✕ : sans `aria-label`, le lecteur annoncerait un mystérieux « multiplié ».

## Exercices

```exercise
title: Corriger un formulaire inaccessible
language: html
instructions: |-
  Corrigez le code pour qu'il soit accessible : un vrai titre `h1`, une image avec un `alt` informatif, un champ e-mail relié à un `label`, et un vrai `button` à la place du `div` cliquable.
starter: |-
  <div style="font-size: 2rem; font-weight: bold">Newsletter</div>
  <img src="chat.jpg">
  <input type="text" placeholder="E-mail">
  <div onclick="alert('Merci')">S'abonner</div>
solution: |-
  <h1>Newsletter</h1>
  <img src="chat.jpg" alt="Un chat roux endormi sur un canapé">
  <p>
    <label for="mail">Adresse e-mail</label>
    <input type="email" id="mail" name="mail">
  </p>
  <button type="button" onclick="alert('Merci')">S'abonner</button>
hints:
  - Le titre de la page est un `h1` ; la taille se règle en CSS.
  - Le `label` utilise `for`, qui reprend l'`id` du champ.
  - Un `div` n'est pas focalisable au clavier ; utilisez `button`.
```

```match
title: Le bon réflexe
instructions: Associez chaque problème à sa correction.
pairs:
  - ["Image informative sans description", "Ajouter un attribut alt pertinent"]
  - ["Zone cliquable construite avec un div", "Utiliser un button ou un lien"]
  - ["Champ sans étiquette", "Ajouter un label relié par for et id"]
  - ["Texte gris clair sur fond blanc", "Augmenter le contraste jusqu'à 4,5 pour 1"]
```

````quiz
title: Quiz — Accessibilité
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Quel rapport de contraste minimal (niveau AA) pour un texte de taille normale ?
    choices:
      - text: "3 : 1"
        feedback: Ce seuil concerne les textes larges et les éléments d'interface.
      - text: "4,5 : 1"
        correct: true
      - text: "7 : 1"
      - text: "21 : 1"
    explanation: "Le niveau AA demande 4,5 : 1 pour le texte normal. 7 : 1 correspond au niveau AAA ; 21 : 1 est le maximum (noir sur blanc)."
    difficulty: moyen
  - type: truefalse
    prompt: Un message d'erreur qui passe simplement un champ en rouge est suffisant du point de vue de l'accessibilité.
    answer: false
    explanation: La couleur ne doit jamais être le seul moyen de transmettre une information. Ajoutez un texte (et éventuellement une icône).
    difficulty: facile
  - type: single
    prompt: Une page a deux éléments `<nav>`. Comment aider un utilisateur de lecteur d'écran à les distinguer ?
    choices:
      - text: Donner à chacun un `aria-label` différent
        correct: true
      - text: Mettre l'un en gras
      - text: Mettre `aria-hidden="true"` sur le second
        feedback: Cela rendrait le second menu invisible pour les lecteurs d'écran.
    explanation: "`aria-label` donne un nom à chaque région de navigation, annoncé par le lecteur d'écran."
    difficulty: moyen
  - type: multiple
    prompt: Lesquels de ces éléments sont accessibles au clavier sans ajout de code ?
    choices:
      - text: "`<button>`"
        correct: true
      - text: "`<a href=\"/page\">`"
        correct: true
      - text: "`<div onclick=\"...\">`"
      - text: "`<span>`"
    explanation: Les éléments interactifs natifs reçoivent le focus et s'activent au clavier. Un `div` ou un `span` n'en ont pas la capacité par défaut.
    difficulty: moyen
  - type: short
    prompt: Quelle touche permet de passer d'un élément focalisable au suivant ?
    answers:
      - Tab
      - tabulation
      - touche Tab
    explanation: La touche Tab avance dans l'ordre du code source ; Maj + Tab recule.
    difficulty: facile
````

:::remember À retenir
- Un contenu accessible est perceptible, utilisable, compréhensible et robuste.
- Une grande partie de l'accessibilité vient d'un HTML sémantique : titres, `alt`, `label`, vrais boutons et liens.
- Le texte normal exige un contraste d'au moins 4,5 : 1 ; ne transmettez jamais une information par la couleur seule.
- Ne supprimez pas le contour de focus ; n'utilisez ARIA que quand HTML natif ne suffit pas.

Maintenant que la structure est solide, passons à la mise en forme : place au CSS.
:::
