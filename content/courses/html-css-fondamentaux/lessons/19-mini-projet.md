---
title: Mini-projet — La page de présentation d'un atelier
summary: Construire pas à pas une page complète, sémantique, accessible et responsive.
duration: 60
kind: project
---

Vous êtes chargé de créer la page d'accueil de **l'Atelier Lumière**, un petit atelier de photographie. Le cahier des charges est simple, mais il mobilise tout le cours : structure sémantique, formulaire, mise en page Flexbox et Grid, variables CSS, responsive et accessibilité. Vous avancerez en cinq étapes. À chaque étape, un aperçu modifiable vous donne un point de départ ; à la fin, vous livrez la page complète.

**Objectifs du projet**

- Assembler HTML sémantique, formulaire et CSS dans une page cohérente.
- Appliquer l'approche mobile first avec une grille adaptative.
- Contrôler la page avec une liste de vérification (accessibilité, validation, responsive).

## Cahier des charges

La page contient :

1. un **en-tête** avec le nom de l'atelier et une navigation de trois liens ;
2. une section **« Nos ateliers »** : trois cartes (titre, description, durée) ;
3. une section **« Nous contacter »** : un formulaire (nom, e-mail, message) avec validation native ;
4. un **pied de page** avec les mentions ;
5. un rendu **adaptatif** : une colonne sur mobile, trois colonnes à partir de `48rem` ;
6. des **variables CSS** pour couleurs et espaces, un contraste AA, un focus visible, un lien d'évitement.

:::info Vous pouvez travailler ici ou chez vous
Les aperçus ci-dessous suffisent pour réaliser tout le projet. Si vous préférez un éditeur sur votre ordinateur, créez `index.html` et `style.css`, reliez la feuille avec `<link rel="stylesheet" href="style.css">` et ouvrez le fichier dans votre navigateur.
:::

## Étape 1 : la structure HTML

Commencez par le contenu seul, sans style. Une bonne structure se lit même sans CSS. Prenez le temps de choisir chaque balise.

```exercise
title: Étape 1 — Le squelette sémantique
language: html
instructions: |-
  Écrivez la structure de la page avec : un lien d'évitement vers `#contenu`, un `header` contenant un `h1` et un `nav` (avec `aria-label="Navigation principale"`) de trois liens, un `main` d'identifiant `contenu` avec deux `section` titrées en `h2`, et un `footer`. La section « Nos ateliers » contient trois `article` (un `h3` et un `p` chacun).
starter: |-
  <!-- À compléter : lien d'évitement, header, nav, main, sections, footer -->
solution: |-
  <a class="evitement" href="#contenu">Aller au contenu</a>
  <header>
    <h1>Atelier Lumière</h1>
    <nav aria-label="Navigation principale">
      <ul>
        <li><a href="#ateliers">Ateliers</a></li>
        <li><a href="#contact">Contact</a></li>
        <li><a href="#pied">Informations</a></li>
      </ul>
    </nav>
  </header>
  <main id="contenu">
    <section id="ateliers">
      <h2>Nos ateliers</h2>
      <article>
        <h3>Initiation</h3>
        <p>Découvrez l'exposition, le cadrage et la lumière naturelle. Durée : 3 h.</p>
      </article>
      <article>
        <h3>Portrait</h3>
        <p>Apprenez à diriger un modèle et à travailler la lumière douce. Durée : 4 h.</p>
      </article>
      <article>
        <h3>Développement</h3>
        <p>Retouchez vos images sans les dénaturer. Durée : 2 h.</p>
      </article>
    </section>
    <section id="contact">
      <h2>Nous contacter</h2>
      <form action="#" method="post">
        <p>
          <label for="nom">Nom</label>
          <input type="text" id="nom" name="nom" required>
        </p>
        <p>
          <label for="mail">Adresse e-mail</label>
          <input type="email" id="mail" name="mail" required>
        </p>
        <p>
          <label for="message">Message</label>
          <textarea id="message" name="message" rows="4" required minlength="10"></textarea>
        </p>
        <button type="submit">Envoyer</button>
      </form>
    </section>
  </main>
  <footer id="pied">
    <p>© 2026 Atelier Lumière. Tous droits réservés.</p>
  </footer>
hints:
  - L'ordre des éléments du document suit l'ordre de lecture ; le lien d'évitement est le premier.
  - Le formulaire va dans la section « Nous contacter » ; chaque champ a un `label` relié.
  - Le `main` porte l'`id` ciblé par le lien d'évitement.
```

## Étape 2 : les fondations CSS

Ajoutez maintenant la réinitialisation, les variables et la typographie de base. Le code ci-dessous contient déjà la structure de l'étape 1 : lancez-le et observez.

```html run
<a class="evitement" href="#contenu">Aller au contenu</a>
<header class="entete">
  <h1>Atelier Lumière</h1>
  <nav aria-label="Navigation principale">
    <ul class="menu">
      <li><a href="#ateliers">Ateliers</a></li>
      <li><a href="#contact">Contact</a></li>
    </ul>
  </nav>
</header>
<main id="contenu" class="conteneur">
  <h2>Nos ateliers</h2>
  <p>Fondations posées : variables, typographie et en-tête.</p>
</main>

<style>
  :root {
    --fond: #fffdf8;
    --texte: #1f2933;
    --primaire: #8a4b08;
    --primaire-fonce: #6a3906;
    --surface: #ffffff;
    --bordure: #d9cbb5;
    --espace: 1rem;
    --rayon: 0.5rem;
  }
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--fond);
    color: var(--texte);
    font-family: system-ui, sans-serif;
    font-size: 1.0625rem;
    line-height: 1.6;
  }
  img { max-width: 100%; height: auto; }
  h1, h2, h3 { line-height: 1.2; }
  a { color: var(--primaire); }
  a:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible {
    outline: 3px solid var(--primaire);
    outline-offset: 2px;
  }
  .conteneur { max-width: 70rem; margin: 0 auto; padding: var(--espace); }

  .evitement {
    position: absolute; left: .5rem; top: -4rem;
    background: var(--primaire); color: white; padding: .5rem 1rem;
  }
  .evitement:focus { top: .5rem; }

  .entete {
    display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
    gap: var(--espace); padding: var(--espace);
    background: var(--primaire); color: white;
  }
  .entete h1 { margin: 0; font-size: 1.5rem; }
  .menu { display: flex; gap: 1.5rem; list-style: none; margin: 0; padding: 0; }
  .menu a { color: white; }
</style>
```

Le contraste du blanc sur `#8a4b08` dépasse 6,5 : 1, donc le niveau AA est tenu largement. Si vous changez la couleur primaire, vérifiez-le toujours.

## Étape 3 : les cartes en grille adaptative

Une colonne par défaut, trois colonnes à partir de `48rem`. Les cartes reçoivent un fond, une bordure, un rayon et une légère transition au survol.

```exercise
title: Étape 3 — La grille de cartes mobile first
language: html
instructions: |-
  Complétez le CSS : `.cartes` est une grille d'une colonne avec `var(--espace)` d'espacement ; à partir de `48rem`, trois colonnes égales. Chaque `.carte` a un fond `var(--surface)`, une bordure `1px solid var(--bordure)`, un rayon `var(--rayon)` et un padding `var(--espace)`.
starter: |-
  <section class="cartes">
    <article class="carte"><h3>Initiation</h3><p>3 h</p></article>
    <article class="carte"><h3>Portrait</h3><p>4 h</p></article>
    <article class="carte"><h3>Développement</h3><p>2 h</p></article>
  </section>

  <style>
    :root { --surface: #fff; --bordure: #d9cbb5; --espace: 1rem; --rayon: .5rem; }
    body { font-family: system-ui, sans-serif; }
    /* À compléter */
  </style>
solution: |-
  <section class="cartes">
    <article class="carte"><h3>Initiation</h3><p>3 h</p></article>
    <article class="carte"><h3>Portrait</h3><p>4 h</p></article>
    <article class="carte"><h3>Développement</h3><p>2 h</p></article>
  </section>

  <style>
    :root { --surface: #fff; --bordure: #d9cbb5; --espace: 1rem; --rayon: .5rem; }
    body { font-family: system-ui, sans-serif; }
    .cartes { display: grid; gap: var(--espace); }
    .carte {
      background: var(--surface);
      border: 1px solid var(--bordure);
      border-radius: var(--rayon);
      padding: var(--espace);
    }
    @media (min-width: 48rem) {
      .cartes { grid-template-columns: repeat(3, 1fr); }
    }
  </style>
hints:
  - "`display: grid` suffit pour une colonne ; les trois colonnes arrivent dans la media query."
  - La media query s'écrit avec `min-width` pour rester mobile first.
```

## Étape 4 : le formulaire stylé

Un formulaire accessible reste lisible : étiquettes au-dessus des champs, champs de pleine largeur, bouton clair, focus visible. La bordure d'un champ est un élément d'interface : elle exige un contraste d'au moins 3 : 1 avec le fond, d'où une variable `--champ` plus sombre (`#767676`) que la bordure décorative des cartes.

```fill
title: Styler le formulaire
instructions: Complétez les règles du formulaire.
code: true
language: css
text: |-
  .formulaire label { display: {{block}}; font-weight: 600; margin-bottom: .25rem; }
  .formulaire input,
  .formulaire textarea {
    width: {{100%}};
    padding: .6rem .75rem;
    border: 1px solid var(--champ);
    border-radius: var(--rayon);
    font: inherit;
  }
  .formulaire button { background: var(--primaire); color: white; border: 0; padding: .7rem 1.4rem; border-radius: var(--rayon); font: inherit; cursor: pointer; transition: background-color .2s ease; }
  .formulaire button:{{hover}} { background: var(--primaire-fonce); }
```

## Étape 5 : la page complète à comparer

Voici une version complète de référence. Comparez-la à la vôtre : l'objectif n'est pas d'obtenir le même code, mais de remplir les mêmes exigences. Modifiez les couleurs et les textes, puis redimensionnez la fenêtre.

```html run
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atelier Lumière — Ateliers de photographie</title>
  <style>
    :root {
      --fond: #fffdf8; --texte: #1f2933; --primaire: #8a4b08; --primaire-fonce: #6a3906;
      --surface: #ffffff; --bordure: #d9cbb5; --champ: #767676; --espace: 1rem; --rayon: .5rem;
    }
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; background: var(--fond); color: var(--texte); font-family: system-ui, sans-serif; font-size: 1.0625rem; line-height: 1.6; }
    h1, h2, h3 { line-height: 1.2; }
    a { color: var(--primaire); }
    a:focus-visible, button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 3px solid var(--primaire); outline-offset: 2px; }
    .conteneur { max-width: 70rem; margin: 0 auto; padding: var(--espace); }
    .evitement { position: absolute; left: .5rem; top: -4rem; background: var(--primaire); color: #fff; padding: .5rem 1rem; }
    .evitement:focus { top: .5rem; }
    .entete { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--espace); padding: var(--espace); background: var(--primaire); color: #fff; }
    .entete h1 { margin: 0; font-size: 1.5rem; }
    .menu { display: flex; gap: 1.5rem; list-style: none; margin: 0; padding: 0; }
    .menu a { color: #fff; }
    .cartes { display: grid; gap: var(--espace); }
    .carte { background: var(--surface); border: 1px solid var(--bordure); border-radius: var(--rayon); padding: var(--espace); transition: transform .2s ease; }
    .carte:hover { transform: translateY(-3px); }
    .carte h3 { margin-top: 0; }
    .formulaire { max-width: 36rem; }
    .formulaire p { margin: 0 0 var(--espace); }
    .formulaire label { display: block; font-weight: 600; margin-bottom: .25rem; }
    .formulaire input, .formulaire textarea { width: 100%; padding: .6rem .75rem; border: 1px solid var(--champ); border-radius: var(--rayon); font: inherit; }
    .formulaire button { background: var(--primaire); color: #fff; border: 0; padding: .7rem 1.4rem; border-radius: var(--rayon); font: inherit; cursor: pointer; transition: background-color .2s ease; }
    .formulaire button:hover { background: var(--primaire-fonce); }
    .pied { border-top: 1px solid var(--bordure); text-align: center; padding: var(--espace); }
    @media (min-width: 48rem) { .cartes { grid-template-columns: repeat(3, 1fr); } }
    @media (prefers-reduced-motion: reduce) { .carte, .formulaire button { transition: none; } }
  </style>
</head>
<body>
  <a class="evitement" href="#contenu">Aller au contenu</a>
  <header class="entete">
    <h1>Atelier Lumière</h1>
    <nav aria-label="Navigation principale">
      <ul class="menu">
        <li><a href="#ateliers">Ateliers</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main id="contenu" class="conteneur">
    <section id="ateliers">
      <h2>Nos ateliers</h2>
      <div class="cartes">
        <article class="carte"><h3>Initiation</h3><p>Exposition, cadrage et lumière naturelle. Durée : 3 h.</p></article>
        <article class="carte"><h3>Portrait</h3><p>Diriger un modèle, travailler la lumière douce. Durée : 4 h.</p></article>
        <article class="carte"><h3>Développement</h3><p>Retoucher sans dénaturer. Durée : 2 h.</p></article>
      </div>
    </section>
    <section id="contact">
      <h2>Nous contacter</h2>
      <form class="formulaire" onsubmit="event.preventDefault(); alert('Message prêt à être envoyé')">
        <p><label for="nom">Nom</label><input type="text" id="nom" name="nom" required></p>
        <p><label for="mail">Adresse e-mail</label><input type="email" id="mail" name="mail" required></p>
        <p><label for="message">Message</label><textarea id="message" name="message" rows="4" required minlength="10"></textarea></p>
        <button type="submit">Envoyer</button>
      </form>
    </section>
  </main>
  <footer class="pied"><p>© 2026 Atelier Lumière</p></footer>
</body>
</html>
```

## Liste de vérification finale

Avant de considérer le projet terminé, passez en revue chaque point.

- [ ] Le document est valide au validateur HTML du W3C (aucune erreur).
- [ ] La page a une langue, un encodage, un viewport et un titre.
- [ ] Un seul `h1`, aucun niveau de titre sauté.
- [ ] Tous les champs ont un `label` ; le formulaire utilise `required` et `type="email"`.
- [ ] Tab permet de tout atteindre et le focus est toujours visible.
- [ ] Le texte respecte un contraste d'au moins 4,5 : 1.
- [ ] À 360 px de large, aucun défilement horizontal ; à 48 rem, trois colonnes.
- [ ] Les couleurs de la charte (fond, texte, primaire, bordure) viennent de variables, pas de valeurs répétées dans les règles.

```accordion
items:
  - title: Pour aller plus loin
    md: |-
      Ajoutez une image dans chaque carte avec `srcset` et un `alt` descriptif. Ajoutez un thème sombre avec `prefers-color-scheme: dark` en redéfinissant seulement les variables. Enfin, testez la page avec le lecteur d'écran de votre système pendant dix minutes : c'est l'expérience la plus instructive.
  - title: Les erreurs les plus courantes
    md: |-
      Un `label` sans `for` correspondant à un `id`. Une grille qui ne se met pas en trois colonnes parce que la media query utilise `max-width`. Un lien d'évitement invisible même au focus, parce que la règle `:focus` manque.
```

:::remember À retenir
- Un projet web réussi commence par une structure sémantique, puis des fondations CSS (variables, réinitialisation), puis la mise en page.
- Mobile first : une colonne par défaut, la grille s'enrichit avec `min-width`.
- L'accessibilité se construit dès le départ : labels, focus visible, contraste, lien d'évitement.
- Contrôlez avec une liste de vérification et le validateur W3C avant de livrer.

Il ne reste que le quiz final pour valider l'ensemble du cours.
:::
