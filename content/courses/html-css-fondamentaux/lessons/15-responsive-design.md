---
title: "Responsive design : une page pour tous les écrans"
summary: Viewport, mobile first, media queries, images adaptatives et unités fluides.
duration: 35
kind: lesson
---

Votre page est parfaite sur votre écran d'ordinateur. Vous l'ouvrez sur un téléphone : le texte est minuscule, les colonnes sont écrasées, il faut défiler horizontalement. Aujourd'hui, une majorité des visites viennent de mobiles : une page qui ne s'adapte pas est une page cassée.

**Objectifs de la leçon**

- Déclarer le viewport et expliquer pourquoi c'est indispensable.
- Appliquer l'approche mobile first avec des media queries `min-width`.
- Rendre les images adaptatives (`max-width`, `srcset`, `picture`).
- Utiliser des techniques fluides (`clamp()`, grilles adaptatives).

## Le viewport

Sans indication, un navigateur mobile suppose que la page a été conçue pour un grand écran : il l'affiche à environ 980 px de large puis la réduit. Résultat : un texte microscopique. La balise suivante, dans `<head>`, dit « adapte-toi à la largeur réelle de l'appareil ».

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

Ne désactivez jamais le zoom (`user-scalable=no`, `maximum-scale=1`) : c'est une faute d'accessibilité.

## Mobile first et media queries

L'approche **mobile first** consiste à écrire d'abord le CSS pour le plus petit écran, puis à *enrichir* pour les écrans plus larges. Pourquoi ? Une disposition en une colonne est la plus simple, charge moins de règles sur mobile, et on ajoute de la complexité seulement quand l'espace le permet.

Une **media query** applique des règles seulement si une condition est vraie.

```css
/* Base : mobile, une colonne */
.grille { display: grid; gap: 1rem; }

/* À partir de 40 rem de large : deux colonnes */
@media (min-width: 40rem) {
  .grille { grid-template-columns: 1fr 1fr; }
}

/* À partir de 64 rem : trois colonnes */
@media (min-width: 64rem) {
  .grille { grid-template-columns: repeat(3, 1fr); }
}
```

Les seuils où la mise en page change s'appellent des **points de rupture** (*breakpoints*). Ne les choisissez pas d'après des modèles d'appareils : redimensionnez la fenêtre et ajoutez un point de rupture **quand le contenu commence à mal rendre**. Des valeurs comme `40rem` ou `64rem` sont courantes.

Essayez la démonstration : l'aperçu a une largeur limitée, mais la fenêtre du navigateur peut être redimensionnée si le lecteur de leçon est assez large. Sinon, observez la logique du code.

```html run
<div class="grille">
  <section>Un</section><section>Deux</section><section>Trois</section>
</div>

<style>
  .grille { display: grid; gap: 1rem; font-family: sans-serif; }
  section { background: lightsteelblue; padding: 1.5rem; }

  /* Mobile : une colonne, déjà écrite ci-dessus */
  @media (min-width: 30rem) {
    .grille { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 48rem) {
    .grille { grid-template-columns: repeat(3, 1fr); }
  }
</style>
```

:::tip Tester sans changer d'appareil
Dans les outils de développement (F12), le bouton « mode appareil » (icône téléphone/tablette) simule des écrans de diverses tailles et un toucher. Vérifiez toujours au moins une largeur d'environ 360 px.
:::

Les media queries ne servent pas qu'à la largeur. D'autres conditions utiles :

| Condition | Usage |
| --- | --- |
| `(prefers-color-scheme: dark)` | L'utilisateur a choisi un thème sombre |
| `(prefers-reduced-motion: reduce)` | L'utilisateur souhaite moins d'animations |
| `(orientation: landscape)` | Écran en mode paysage |
| `print` | Mise en forme pour l'impression |

## Images adaptatives

Une image trop grande déborde de son conteneur sur mobile. La règle de base :

```css
img { max-width: 100%; height: auto; }
```

`max-width: 100%` empêche de dépasser le parent, `height: auto` conserve les proportions. Pour **ne pas télécharger** une grande image sur un petit écran, HTML propose `srcset` et `sizes`, qui laissent le navigateur choisir le fichier adapté.

```html
<img
  src="photo-800.jpg"
  srcset="photo-400.jpg 400w, photo-800.jpg 800w, photo-1600.jpg 1600w"
  sizes="(min-width: 60rem) 50vw, 100vw"
  alt="Plage de sable blanc au lever du soleil"
  width="800" height="533">
```

`srcset` liste les fichiers avec leur largeur réelle (`400w`), `sizes` indique l'espace que l'image occupera. L'élément `<picture>` sert à changer de **cadrage** ou de format selon la condition.

```html
<picture>
  <source media="(min-width: 48rem)" srcset="banniere-large.webp">
  <img src="banniere-etroite.jpg" alt="Bannière de la fête du village">
</picture>
```

Enfin, `object-fit: cover` recadre une image pour remplir un cadre sans la déformer, utile pour des vignettes.

## Techniques fluides

Avant d'ajouter des points de rupture, demandez-vous si une valeur fluide suffit.

- `max-width` plutôt que `width` : un bloc qui rétrécit avec l'écran.
- `clamp(min, préféré, max)` : une valeur qui grandit avec l'écran dans des bornes.
- `repeat(auto-fit, minmax(…))` : une grille qui s'adapte seule.
- `flex-wrap: wrap` : des éléments qui passent à la ligne.

```html run
<h1>Un titre fluide</h1>
<p class="texte">Le titre grandit avec la fenêtre entre 1,5 rem et 3 rem, et ce paragraphe ne dépasse jamais 60 caractères de large, ni la largeur de l'écran.</p>

<style>
  body { font-family: sans-serif; }
  h1 { font-size: clamp(1.5rem, 1rem + 3vw, 3rem); }
  .texte { max-width: 60ch; }
</style>
```

:::warning Éviter le défilement horizontal
Un défilement horizontal sur mobile est presque toujours un bug : un élément à largeur fixe en `px`, une image sans `max-width`, une longue URL sans retour à la ligne. Inspectez avec les outils de développement quel élément dépasse.
:::

## Exercices

```exercise
title: Passer de une à trois colonnes
language: html
instructions: |-
  Écrivez le CSS en approche mobile first : par défaut une colonne avec `1rem` d'espace ; à partir de `40rem`, deux colonnes ; à partir de `64rem`, trois colonnes. Complétez les media queries.
starter: |-
  <div class="cartes">
    <article>A</article><article>B</article><article>C</article>
  </div>

  <style>
    .cartes { display: grid; gap: 1rem; }
    article { background: #ddd; padding: 1rem; font-family: sans-serif; }
    /* À compléter : deux media queries min-width */
  </style>
solution: |-
  <div class="cartes">
    <article>A</article><article>B</article><article>C</article>
  </div>

  <style>
    .cartes { display: grid; gap: 1rem; }
    article { background: #ddd; padding: 1rem; font-family: sans-serif; }
    @media (min-width: 40rem) {
      .cartes { grid-template-columns: repeat(2, 1fr); }
    }
    @media (min-width: 64rem) {
      .cartes { grid-template-columns: repeat(3, 1fr); }
    }
  </style>
hints:
  - "Mobile first utilise `min-width` : les règles s'ajoutent à mesure que l'écran grandit."
  - "`@media (min-width: 40rem) { … }` contient la règle `.cartes` à modifier."
```

```fill
title: Rendre une image adaptative
instructions: Complétez la règle et la balise du viewport.
code: true
language: html
text: |-
  <meta name="viewport" content="width={{device-width}}, initial-scale=1">
  <style>
    img { {{max-width}}: 100%; height: {{auto}}; }
  </style>
```

````quiz
title: Quiz — Responsive design
kind: practice
settings:
  feedback: immediate
questions:
  - type: single
    prompt: Que signifie « mobile first » ?
    choices:
      - text: Concevoir uniquement pour les téléphones et ignorer les ordinateurs.
      - text: Écrire le CSS de base pour les petits écrans, puis l'enrichir avec `min-width`.
        correct: true
      - text: Écrire d'abord pour ordinateur puis supprimer des règles avec `max-width`.
        feedback: C'est l'approche inverse (desktop first).
    explanation: On part de la disposition la plus simple et on ajoute de la complexité quand l'espace le permet.
    difficulty: facile
  - type: truefalse
    prompt: Sans la balise meta viewport, une page non responsive s'affiche sur mobile avec une largeur de mise en page d'environ 980 px, réduite ensuite à l'écran.
    answer: true
    explanation: Les navigateurs mobiles supposent une page conçue pour le bureau et la miniaturisent. La balise viewport demande la largeur réelle de l'appareil.
    difficulty: moyen
  - type: single
    prompt: Quelle règle empêche une image de dépasser son conteneur tout en conservant ses proportions ?
    choices:
      - text: "`img { max-width: 100%; height: auto; }`"
        correct: true
      - text: "`img { width: 100%; height: 100%; }`"
        feedback: Les deux valeurs à 100 % peuvent déformer l'image.
      - text: "`img { overflow: hidden; }`"
    explanation: "`max-width: 100%` plafonne la largeur, `height: auto` garde le ratio."
    difficulty: moyen
  - type: single
    prompt: Dans quelle situation faut-il choisir `<picture>` plutôt que `srcset` seul ?
    choices:
      - text: Pour changer de cadrage ou de format selon une condition
        correct: true
      - text: Pour proposer plusieurs résolutions du même cadrage
      - text: Pour ajouter un texte alternatif
    explanation: "`srcset` convient pour plusieurs tailles d'une même image. `<picture>` sert aux changements de direction artistique ou de format."
    difficulty: difficile
  - type: short
    prompt: Quelle fonction CSS borne une valeur entre un minimum et un maximum tout en la laissant fluide ? Écrivez son nom.
    answers:
      - clamp
      - clamp()
    explanation: "`clamp(min, préféré, max)` fournit une valeur qui varie avec l'écran dans des limites."
    difficulty: moyen
````

:::remember À retenir
- Déclarez `<meta name="viewport" content="width=device-width, initial-scale=1">` dans chaque page.
- Mobile first : base pour les petits écrans, puis `@media (min-width: …)` pour enrichir ; choisissez les seuils d'après le contenu.
- Images : `max-width: 100%; height: auto;`, puis `srcset`, `sizes` et `<picture>` pour économiser les données.
- Privilégiez les techniques fluides (`clamp`, `auto-fit`, `max-width`) avant d'ajouter des points de rupture.

Dans la leçon suivante, vous factorisez vos valeurs avec les variables CSS et ajoutez des transitions sobres.
:::
