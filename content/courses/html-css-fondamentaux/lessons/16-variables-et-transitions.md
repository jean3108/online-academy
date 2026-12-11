---
title: Variables CSS, transitions et animations sobres
summary: Centraliser couleurs et espacements avec des propriétés personnalisées, animer avec mesure et respect.
duration: 30
kind: lesson
---

Le bleu de votre marque apparaît quarante fois dans la feuille de style. Le client en veut un autre : vous voilà à faire une recherche-remplacement en croisant les doigts. Et si le thème sombre doit réutiliser la même structure avec d'autres couleurs ? Les variables CSS règlent ces deux problèmes, et leur emploi tient en une syntaxe.

**Objectifs de la leçon**

- Déclarer et utiliser des propriétés personnalisées avec `--nom` et `var()`.
- Comprendre leur portée et leur héritage pour créer un thème sombre.
- Écrire des transitions sur les états `:hover` et `:focus`.
- Respecter `prefers-reduced-motion`.

## Les propriétés personnalisées

Une **propriété personnalisée** (on dit souvent « variable CSS ») commence par deux tirets. On la déclare dans une règle, on la lit avec `var()`. Pour une portée globale, on la place sur `:root` (l'élément `html`).

```html run
<button class="btn">Acheter</button>
<p class="note">Une note avec la même couleur d'accent.</p>

<style>
  :root {
    --couleur-accent: #0b6bcb;
    --rayon: 0.5rem;
    --espace: 1rem;
  }
  .btn {
    background: var(--couleur-accent);
    color: white;
    border: 0;
    border-radius: var(--rayon);
    padding: var(--espace) calc(var(--espace) * 2);
    font: 1rem sans-serif;
  }
  .note { color: var(--couleur-accent); font-family: sans-serif; }
</style>
```

Changez `--couleur-accent` : le bouton **et** la note changent. `var(--nom, valeur)` accepte une valeur de repli si la variable n'est pas définie. `calc()` permet de combiner une variable avec un calcul.

:::definition Propriété personnalisée
Une valeur nommée définie par l'auteur (`--nom: valeur`), qui s'hérite comme `color` et se lit avec `var(--nom)`. Contrairement aux variables des préprocesseurs, elle existe dans le navigateur et peut changer selon le contexte.
:::

## Portée, héritage et thèmes

Parce qu'une propriété personnalisée **s'hérite**, redéfinir sa valeur sur un élément change son apparence pour tous ses descendants. C'est la base d'un thème sombre : on garde les mêmes règles, on change les valeurs.

```html run
<main>
  <h1>Thème clair ou sombre</h1>
  <p>Le thème suit la préférence de couleur de votre système.</p>
  <section class="encart">Un encart qui utilise les variables.</section>
</main>

<style>
  :root {
    --fond: #ffffff;
    --texte: #1f2933;
    --encart: #e6f0ff;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --fond: #14181f;
      --texte: #e8ecf1;
      --encart: #223047;
    }
  }
  body { margin: 0; }
  main { background: var(--fond); color: var(--texte); padding: 1rem; font-family: sans-serif; }
  .encart { background: var(--encart); padding: 1rem; border-radius: .5rem; }
</style>
```

Les règles (`main`, `.encart`) n'ont **pas** été dupliquées : seules les valeurs ont changé dans la media query.

:::tip Nommer par rôle
`--couleur-primaire` ou `--fond-carte` survivent à un changement de charte ; `--bleu` ne survit pas à un passage au vert. Même principe que pour les classes.
:::

## Les transitions

Une **transition** adoucit le passage d'une valeur à une autre quand un état change (survol, focus, classe ajoutée). Sa syntaxe : `transition: propriété durée fonction délai`.

```html run
<a class="lien-bouton" href="#">Survolez-moi</a>

<style>
  .lien-bouton {
    display: inline-block;
    padding: .75rem 1.5rem;
    background: #0b6bcb;
    color: white;
    border-radius: .5rem;
    font-family: sans-serif;
    text-decoration: none;
    transition: background-color .2s ease, transform .2s ease;
  }
  .lien-bouton:hover,
  .lien-bouton:focus-visible {
    background: #084a8e;
    transform: translateY(-2px);
  }
</style>
```

Points clés :

- Ne transitionnez **que** ce qui doit l'être (`background-color`, `transform`, `opacity`) plutôt que `all` : c'est plus performant et prévisible.
- Les propriétés `transform` et `opacity` sont les plus fluides : le navigateur les anime sans recalculer la mise en page.
- Durées courtes : 150 à 300 ms pour des retours d'interaction.
- Appliquez les mêmes effets à `:hover` **et** `:focus-visible` pour que les utilisateurs du clavier aient le même retour.

## Animations avec `@keyframes`

Quand une transition entre deux états ne suffit pas, `@keyframes` décrit une séquence.

```html run
<div class="pastille"></div>

<style>
  @keyframes pulse {
    0%   { transform: scale(1);   opacity: 1; }
    50%  { transform: scale(1.2); opacity: .6; }
    100% { transform: scale(1);   opacity: 1; }
  }
  .pastille {
    width: 3rem; height: 3rem; border-radius: 50%;
    background: crimson;
    animation: pulse 1.5s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .pastille { animation: none; }
  }
</style>
```

:::warning Respecter les préférences de mouvement
Certaines personnes ressentent des nausées ou des vertiges devant des animations. La media query `prefers-reduced-motion: reduce` détecte leur réglage système : supprimez ou atténuez les animations dans ce cas. Évitez aussi tout contenu clignotant plus de trois fois par seconde.
:::

## Exercices

```exercise
title: Un thème avec variables
language: html
instructions: |-
  Remplacez les couleurs en dur par des variables : définissez `--primaire: #0b6bcb` et `--texte: #1f2933` sur `:root`, puis utilisez `var()` pour la couleur de fond du bouton et la couleur du paragraphe. Ajoutez une transition de `.2s` sur le fond du bouton et une couleur plus sombre au survol.
starter: |-
  <p>Un texte important.</p>
  <button>Valider</button>

  <style>
    p { color: #1f2933; font-family: sans-serif; }
    button {
      background: #0b6bcb;
      color: white;
      border: 0;
      padding: .75rem 1.5rem;
      border-radius: .5rem;
    }
  </style>
solution: |-
  <p>Un texte important.</p>
  <button>Valider</button>

  <style>
    :root {
      --primaire: #0b6bcb;
      --texte: #1f2933;
    }
    p { color: var(--texte); font-family: sans-serif; }
    button {
      background: var(--primaire);
      color: white;
      border: 0;
      padding: .75rem 1.5rem;
      border-radius: .5rem;
      transition: background-color .2s ease;
    }
    button:hover,
    button:focus-visible { background: #084a8e; }
  </style>
hints:
  - "Les variables se déclarent sur `:root` avec `--nom: valeur`."
  - On les lit avec `var(--nom)`.
  - "`transition: background-color .2s ease` sur l'état de base, et la nouvelle couleur sur `:hover`."
```

```flashcards
title: Variables et animations
cards:
  - front: ":root"
    back: L'élément racine du document ; l'endroit habituel pour déclarer des variables globales.
  - front: var(--nom, repli)
    back: Lit une propriété personnalisée, avec une valeur de repli si elle est absente.
  - front: transition
    back: Anime le passage d'une valeur à une autre lors d'un changement d'état.
  - front: "@keyframes"
    back: Décrit une séquence d'animation étape par étape.
  - front: prefers-reduced-motion
    back: Media query qui détecte l'envie de l'utilisateur de réduire les animations.
  - front: focus-visible
    back: Pseudo-classe appliquée quand le focus doit être visible (navigation au clavier).
```

````quiz
title: Quiz — Variables et transitions
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Quelle écriture déclare correctement une variable CSS globale ?
    choices:
      - text: "`:root { var(accent): #0b6bcb; }`"
      - text: "`:root { $accent: #0b6bcb; }`"
        feedback: "`$` est la syntaxe des préprocesseurs (Sass), pas du CSS natif."
      - text: "`:root { --accent: #0b6bcb; }`"
        correct: true
    explanation: Une propriété personnalisée commence par deux tirets ; `var()` sert uniquement à la lire.
    difficulty: facile
  - type: truefalse
    prompt: Une propriété personnalisée redéfinie sur un élément s'applique aussi à ses descendants.
    answer: true
    explanation: Les propriétés personnalisées sont héritées, ce qui permet de créer des thèmes locaux.
    difficulty: moyen
  - type: single
    prompt: "Pourquoi vaut-il mieux écrire `transition: background-color .2s` que `transition: all .2s` ?"
    choices:
      - text: Parce que `all` n'existe pas.
      - text: Pour ne transitionner que ce qui est voulu, de façon plus performante et prévisible.
        correct: true
      - text: Parce que `all` désactive le survol.
    explanation: "`all` anime toute propriété qui change, y compris des propriétés coûteuses et inattendues."
    difficulty: moyen
  - type: single
    prompt: Quelle media query permet d'atténuer les animations pour les personnes sensibles au mouvement ?
    choices:
      - text: "`@media (prefers-reduced-motion: reduce)`"
        correct: true
      - text: "`@media (prefers-color-scheme: dark)`"
      - text: "`@media (min-width: 40rem)`"
    explanation: Elle reflète un réglage du système de l'utilisateur ; vous y neutralisez ou réduisez les animations.
    difficulty: moyen
  - type: short
    prompt: Quelle fonction CSS lit la valeur d'une propriété personnalisée ?
    answers:
      - var
      - var()
      - "`var()`"
    explanation: "`var(--nom)` renvoie la valeur de la propriété personnalisée."
    difficulty: facile
````

:::remember À retenir
- `--nom: valeur` déclare, `var(--nom)` lit ; placez les valeurs globales sur `:root`.
- Les propriétés personnalisées s'héritent : on change de thème en changeant les valeurs, pas les règles.
- Transitions courtes sur des propriétés ciblées (`transform`, `opacity`, `background-color`), sur `:hover` et `:focus-visible`.
- Respectez `prefers-reduced-motion`.

Reste à organiser une feuille de style complète et à vérifier la qualité de votre travail.
:::
