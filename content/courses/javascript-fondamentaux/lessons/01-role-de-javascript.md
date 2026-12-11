---
title: Le rôle de JavaScript dans le navigateur
summary: Comprendre ce que fait JavaScript, où l'écrire, et afficher vos premiers résultats dans la console.
duration: 25
kind: lesson
preview: true
---

Vous savez écrire une page en HTML et la mettre en forme avec CSS. Mais cette page reste figée : un bouton ne fait rien, un formulaire n'est jamais vérifié, rien ne bouge sans rechargement. Tout ce qui réagit à vos clics sur un site (un menu qui s'ouvre, un panier qui se met à jour, un message d'erreur sous un champ) est du **JavaScript**.

Objectifs de cette leçon :

- expliquer ce que JavaScript apporte à une page web, à côté de HTML et de CSS ;
- intégrer un script dans une page de la bonne manière ;
- afficher et lire des résultats dans la console du navigateur ;
- écrire des instructions et des commentaires corrects.

## Trois langages, trois rôles

Une page web repose sur trois langages qui coopèrent. Chacun répond à une question différente.

| Langage | Question à laquelle il répond | Exemple |
| --- | --- | --- |
| HTML | **Quoi ?** La structure et le sens du contenu | « Ceci est un bouton » |
| CSS | **Comment ?** L'apparence | « Ce bouton est bleu et arrondi » |
| JavaScript | **Que se passe-t-il quand… ?** Le comportement | « Au clic, afficher un message » |

JavaScript est un vrai langage de programmation : il calcule, prend des décisions, répète des actions et surtout **dialogue avec la page**. Le navigateur lit votre HTML, en construit une représentation en mémoire (le *DOM*, que vous étudierez dans le module 3) et JavaScript peut lire et modifier cette représentation à tout moment.

```mermaid
%% caption: JavaScript s'exécute dans le navigateur et modifie la page affichée
flowchart LR
  A[Fichier HTML] --> B[Navigateur]
  C[Fichier CSS] --> B
  D[Fichier JavaScript] --> B
  B --> E[Page affichée]
  D -. modifie .-> E
```

:::info Un langage, plusieurs environnements
Ce cours utilise JavaScript **dans le navigateur**, son milieu d'origine. Le même langage fonctionne aussi sur un serveur grâce à Node.js. Les notions des modules 1, 2 et 4 s'appliquent aux deux ; le DOM n'existe que dans le navigateur.
:::

Voici un premier exemple. Cliquez sur le bouton, puis modifiez le texte du message et relancez.

```html run
<button id="bouton">Dites bonjour</button>
<p id="message">Rien ne s'est encore passé.</p>

<script>
  const bouton = document.querySelector("#bouton");
  const message = document.querySelector("#message");

  bouton.addEventListener("click", () => {
    message.textContent = "Bonjour ! JavaScript vient de modifier cette page.";
  });
</script>
```

Ne cherchez pas à tout comprendre : ce programme sélectionne deux éléments, puis dit « quand on clique sur le bouton, change le texte du paragraphe ». Vous écrirez ce genre de code seul avant la fin du cours.

## Où écrire son code

Il existe trois façons d'ajouter du JavaScript à une page. Une seule est à retenir pour du vrai travail.

1. **Dans la page**, entre `<script>` et `</script>` : pratique pour une démonstration, comme ci-dessus.
2. **Dans un attribut** (`onclick="…"`) : à éviter, car il mélange comportement et structure.
3. **Dans un fichier séparé** `app.js`, relié par `<script src="app.js" defer></script>` : c'est la bonne pratique.

```html
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <title>Ma page</title>
    <script src="app.js" defer></script>
  </head>
  <body>
    <h1>Bonjour</h1>
  </body>
</html>
```

L'attribut **`defer`** demande au navigateur de télécharger le script pendant qu'il lit la page, mais de ne l'exécuter qu'**une fois la page entièrement construite**. Sans lui, un script placé dans le `<head>` s'exécute avant que les éléments existent, et vos recherches d'éléments renvoient `null`.

:::warning Le piège classique du débutant
Votre script cherche `#bouton`, mais s'exécute avant que le bouton existe : résultat `null`, puis une erreur. Réflexe : mettre `defer` (ou placer le script en fin de `<body>`).
:::

## La console : votre meilleur outil

La **console** est un espace où votre programme affiche des résultats et où le navigateur signale les erreurs. Ouvrez-la dans n'importe quelle page avec **F12** (ou `Ctrl+Maj+J` ; `Cmd+Option+J` sur Mac), onglet « Console ». On y écrit avec `console.log()`.

```javascript run
console.log("Bonjour, console !");
console.log(2 + 3);
console.log("Total :", 4 * 5);
```

Ici, chaque ligne est une **instruction** : un ordre donné à l'ordinateur. Les instructions s'exécutent dans l'ordre, de haut en bas. Le point-virgule `;` termine une instruction ; il est facultatif dans de nombreux cas, mais l'écrire systématiquement évite des surprises.

Les **commentaires** n'ont aucun effet sur le programme et expliquent le *pourquoi* du code :

```javascript run
// Un commentaire sur une ligne
console.log("Avant");

/*
  Un commentaire
  sur plusieurs lignes
*/
console.log("Après"); // on peut aussi commenter en fin de ligne
```

:::definition Console
Zone du navigateur où `console.log()` affiche des valeurs et où apparaissent les messages d'erreur. Dans ce cours, les blocs « exécutables » ont leur propre console intégrée.
:::

À vous : déclarez une constante et affichez-la. (Le mot `const` crée une variable ; vous le détaillerez dans la prochaine leçon.)

```exercise
title: Votre premier message
language: javascript
instructions: |-
  Complétez le code pour que la constante `message` contienne exactement le texte `Bonjour le monde`, puis affichez-la avec `console.log`.
starter: |-
  const message = "";
  // Affichez la constante message dans la console
solution: |-
  const message = "Bonjour le monde";
  console.log(message);
tests: |-
  assertEquals(message, "Bonjour le monde");
hints:
  - Le texte se place entre guillemets, sans espace en trop.
  - "`console.log(message)` affiche la valeur de la constante."
```

## Lire une erreur sans paniquer

Une erreur n'est pas un échec : c'est une information. Le navigateur vous donne le **type** d'erreur, un **message** et la **ligne** concernée. Exécutez ce code volontairement faux et lisez le message.

```javascript run
console.log("Début du programme");
console.log(prenom); // prenom n'a jamais été déclaré
console.log("Cette ligne ne s'exécutera jamais");
```

Le message annonce une `ReferenceError : prenom is not defined`. La première erreur **interrompt** le programme : la dernière ligne n'est jamais atteinte. Lisez toujours le message en entier, dans l'ordre : le type d'erreur, le nom concerné, puis la ligne.

:::tip Deux réflexes pour progresser vite
Ouvrez la console dès le début de chaque séance, et lisez le premier message d'erreur avant de modifier quoi que ce soit : les erreurs suivantes en sont souvent la conséquence.
:::

Remettez maintenant ces lignes dans l'ordre pour qu'elles affichent d'abord le titre, puis le total.

```parsons
title: Afficher un total
instructions: Remettez les instructions dans l'ordre logique.
language: javascript
lines:
  - "// Calcul du total d'un panier"
  - "const prix = 12;"
  - "const quantite = 3;"
  - "console.log(\"Total :\", prix * quantite);"
distractors:
  - "console.log(\"Total :\", prix * quantite)"
```

Associez maintenant chaque notion à sa définition.

```match
title: Vocabulaire de départ
pairs:
  - [Instruction, Un ordre donné à l'ordinateur]
  - [Commentaire, Du texte ignoré par l'exécution]
  - [console.log, Affiche une valeur dans la console]
  - [defer, Exécute le script une fois la page construite]
```

```quiz
title: Quiz — le rôle de JavaScript
questions:
  - type: single
    prompt: Quel langage décrit le **comportement** d'une page (réagir à un clic, par exemple) ?
    choices:
      - text: HTML
        feedback: HTML décrit la structure et le sens du contenu, pas son comportement.
      - text: CSS
        feedback: CSS gère l'apparence ; il peut animer, mais pas exécuter une logique.
      - text: JavaScript
        correct: true
    explanation: HTML structure, CSS met en forme, JavaScript fait réagir la page.
    difficulty: facile
  - type: truefalse
    prompt: Java et JavaScript sont le même langage, JavaScript étant simplement une version allégée.
    answer: false
    explanation: Ce sont deux langages distincts, seuls leurs noms se ressemblent.
    difficulty: facile
  - type: single
    prompt: Votre script est dans le `<head>` et ne trouve pas un bouton situé dans le `<body>`. Quelle correction est la plus propre ?
    choices:
      - text: Ajouter l'attribut `defer` à la balise `<script>`
        correct: true
      - text: Renommer le fichier en `script.min.js`
      - text: Mettre le script dans un attribut `onclick`
    explanation: "`defer` retarde l'exécution jusqu'à la construction complète de la page. Le nom du fichier n'y change rien, et un attribut `onclick` mélange comportement et structure."
    difficulty: moyen
  - type: short
    prompt: Quelle fonction affiche une valeur dans la console ?
    answers:
      - console.log
      - console.log()
    placeholder: nom de la fonction
    explanation: "`console.log()` écrit ses arguments dans la console."
    difficulty: facile
```

:::remember À retenir
- HTML structure, CSS met en forme, **JavaScript pilote le comportement** et peut modifier la page.
- On place le code dans un fichier `.js` relié par `<script src="…" defer>`.
- `console.log()` affiche une valeur ; la console de l'onglet F12 signale aussi les erreurs, avec la ligne concernée.
- Les instructions s'exécutent de haut en bas ; la première erreur interrompt le programme.

Prochaine étape : stocker des valeurs dans des variables et découvrir les types de données.
:::
