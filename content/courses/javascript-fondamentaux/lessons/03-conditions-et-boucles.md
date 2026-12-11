---
title: Conditions et boucles
summary: Faire des choix avec if et switch, répéter des actions avec for, while et for...of.
duration: 30
kind: lesson
---

Un programme qui exécute toujours les mêmes lignes dans le même ordre reste limité. Pour être utile, il doit **choisir** (si le panier est vide, afficher un message) et **répéter** (afficher chacun des 50 produits). Conditions et boucles sont les deux outils qui transforment une suite d'instructions en véritable programme.

Objectifs de cette leçon :

- écrire des conditions avec `if / else if / else`, `switch` et l'opérateur ternaire ;
- choisir entre `for`, `while` et `for...of` selon la situation ;
- contrôler une boucle avec `break` et `continue` ;
- éviter la boucle infinie.

## Les conditions : if, else if, else

Une condition évalue une expression et exécute un bloc, délimité par des accolades `{ }`, seulement si elle est « vraie » (au sens *truthy* de la leçon précédente). Les branches sont testées **dans l'ordre** ; la première qui réussit est exécutée, les autres sont ignorées.

```javascript run
const note = 13;

if (note >= 16) {
  console.log("Très bien");
} else if (note >= 12) {
  console.log("Assez bien");
} else if (note >= 10) {
  console.log("Passable");
} else {
  console.log("Ajourné");
}
```

Changez `note` à `17`, `10`, `4` et relancez : une seule phrase s'affiche à chaque fois. Remarquez aussi que l'ordre compte : en testant `note >= 10` en premier, un 17 serait classé « Passable ».

:::warning Le piège du = unique
`if (note = 10)` n'est pas une comparaison : c'est une **affectation** qui écrase `note` et renvoie 10 (donc toujours vrai). Écrivez `if (note === 10)`.
:::

Pour choisir entre deux valeurs, l'**opérateur ternaire** `condition ? siVrai : siFaux` est plus compact. Pour comparer **une même variable à plusieurs valeurs précises**, `switch` est parfois plus lisible. Attention à `break` : sans lui, l'exécution « tombe » dans le cas suivant.

```javascript run
const age = 17;
const statut = age >= 18 ? "majeur" : "mineur";
console.log(statut);

const jour = "samedi";
switch (jour) {
  case "samedi":
  case "dimanche":
    console.log("Week-end");
    break;
  case "vendredi":
    console.log("Bientôt le week-end");
    break;
  default:
    console.log("Jour de semaine");
}
```

:::tip Choisir son outil
`if / else` pour des conditions variées, `switch` pour une liste de valeurs exactes, ternaire pour une **valeur** à choisir (jamais imbriqué plus d'une fois : il devient illisible).
:::

## La boucle for

Quand une même action doit être répétée, copier-coller le code est une mauvaise idée : une correction devrait être faite à chaque copie. La boucle `for` s'emploie quand on **sait combien de fois** répéter. Elle a trois parties : l'initialisation, la condition de poursuite, la mise à jour.

```javascript run
for (let i = 1; i <= 5; i++) {
  console.log("Tour numéro", i);
}
```

Lecture : « partir de `i = 1` ; tant que `i <= 5`, exécuter le bloc ; après chaque tour, faire `i++` ». La variable `i` est déclarée avec `let` car elle change. Les erreurs classiques sont les **décalages d'une unité** : `<` ou `<=`, départ à 0 ou à 1. En JavaScript, on numérote les éléments d'une liste à partir de **0**.

```mermaid
%% caption: Le fonctionnement d'une boucle for
flowchart TD
  A[Initialisation : let i = 1] --> B{i <= 5 ?}
  B -- oui --> C[Exécuter le bloc]
  C --> D[i++]
  D --> B
  B -- non --> E[Fin de la boucle]
```

La variante `for...of` parcourt directement les **valeurs** d'une liste ou d'un texte, sans compteur à gérer. C'est la forme à préférer quand l'indice ne vous sert pas.

```javascript run
const fruits = ["pomme", "poire", "cerise"];

for (const fruit of fruits) {
  console.log("J'aime la", fruit);
}

let somme = 0;
for (const lettre of "chat") {
  somme += 1;
  console.log(lettre);
}
console.log("Lettres :", somme);
```

À vous : additionnez des nombres avec une boucle.

```exercise
title: Somme des multiples de 3 ou 5
language: javascript
instructions: |-
  Calculez dans la variable `somme` la somme de tous les entiers de **1 à 99** (inclus) qui sont multiples de 3 **ou** de 5.

  Rappel : `n % 3 === 0` signifie « n est un multiple de 3 ».
  Exemple : pour les nombres de 1 à 10, on trouve 3 + 5 + 6 + 9 + 10 = 33.
starter: |-
  let somme = 0;
  // Parcourez les entiers de 1 à 99 et ajoutez ceux qui conviennent
solution: |-
  let somme = 0;
  for (let n = 1; n < 100; n++) {
    if (n % 3 === 0 || n % 5 === 0) {
      somme += n;
    }
  }
tests: |-
  assertEquals(somme, 2318);
hints:
  - "Une boucle `for` de 1 à 99 : `for (let n = 1; n < 100; n++)`."
  - "Dans la boucle, testez `n % 3 === 0 || n % 5 === 0` avec un `if`."
  - Ajoutez `n` à `somme` quand la condition est vraie.
```

## La boucle while et le contrôle du flux

La boucle `while` répète **tant qu'une condition est vraie** ; on l'utilise quand on ne connaît pas à l'avance le nombre de tours. Pensez toujours à ce qui la fera **s'arrêter** : une condition qui ne devient jamais fausse produit une boucle infinie qui fige la page.

```javascript run
let capital = 1000;
let annees = 0;

while (capital < 2000) {
  capital = capital * 1.05; // +5 % par an
  annees++;
}
console.log("Il faut", annees, "ans pour doubler le capital");
```

`break` quitte immédiatement la boucle ; `continue` passe directement au tour suivant.

```javascript run
for (let n = 1; n <= 10; n++) {
  if (n % 2 === 0) {
    continue; // on saute les nombres pairs
  }
  if (n > 7) {
    break; // on s'arrête au-delà de 7
  }
  console.log(n);
}
```

:::danger Boucle infinie
Si vous oubliez de modifier la variable testée (`while (i < 10)` sans jamais changer `i`), la boucle ne finit jamais et l'onglet se fige. Dans un bloc exécutable de ce cours, un garde-fou arrête l'exécution ; sur un vrai site, il faudrait fermer l'onglet.
:::

Remettez ce programme dans l'ordre : il doit afficher les nombres pairs de 0 à 8.

```parsons
title: Afficher les nombres pairs
language: javascript
lines:
  - "for (let n = 0; n < 10; n++) {"
  - "  if (n % 2 === 0) {"
  - "    console.log(n);"
  - "  }"
  - "}"
distractors:
  - "  if (n % 2 = 0) {"
```

```fill
title: Choisir la bonne boucle
instructions: Complétez ce code qui affiche les trois couleurs.
code: true
language: javascript
text: |-
  const couleurs = ["rouge", "vert", "bleu"];
  for (const c {{of}} couleurs) {
    console.log(c);
  }
  let i = 0;
  {{while}} (i < 3) {
    i++;
  }
```

````quiz
title: Quiz — conditions et boucles
questions:
  - type: numeric
    prompt: |-
      Combien de lignes ce programme affiche-t-il ?

      ```javascript
      for (let i = 0; i < 5; i++) {
        console.log(i);
      }
      ```
    answer: 5
    explanation: "`i` prend les valeurs 0, 1, 2, 3 et 4 : cinq tours. Avec `<=`, il y en aurait six."
    difficulty: facile
  - type: single
    prompt: |-
      Qu'affiche ce programme ?

      ```javascript
      const x = 15;
      if (x > 10) {
        console.log("A");
      } else if (x > 5) {
        console.log("B");
      } else {
        console.log("C");
      }
      ```
    choices:
      - text: "`A`"
        correct: true
      - text: "`A` puis `B`"
        feedback: Dès qu'une branche réussit, les suivantes sont ignorées.
      - text: "`B`"
    explanation: Les branches sont testées dans l'ordre ; `x > 10` est vrai, donc seul `A` est affiché.
    difficulty: moyen
  - type: single
    prompt: Quelle boucle choisir pour répéter jusqu'à ce que l'utilisateur saisisse une réponse valide (nombre de tours inconnu) ?
    choices:
      - text: "`while`"
        correct: true
      - text: "`for...of`"
        feedback: "`for...of` parcourt une collection existante, ce n'est pas le cas ici."
      - text: "`switch`"
    explanation: "`while` répète tant qu'une condition est vraie, sans nombre de tours fixé à l'avance."
    difficulty: facile
  - type: truefalse
    prompt: Dans un `switch`, omettre `break` à la fin d'un `case` arrête l'exécution du `switch`.
    answer: false
    explanation: Sans `break`, l'exécution continue dans le `case` suivant (« chute »).
    difficulty: moyen
  - type: short
    prompt: Quel mot-clé saute le tour de boucle en cours et passe au suivant ?
    answers:
      - continue
    explanation: "`break` quitte la boucle entière ; `continue` passe seulement au tour suivant."
    difficulty: moyen
````

:::remember À retenir
- `if / else if / else` teste les branches dans l'ordre et n'exécute que la première qui réussit.
- Ternaire pour choisir une valeur, `switch` pour une liste de valeurs exactes (n'oubliez pas `break`).
- `for` quand on connaît le nombre de tours, `for...of` pour parcourir des valeurs, `while` quand on répète jusqu'à un événement.
- `break` quitte la boucle, `continue` passe au tour suivant ; assurez-vous toujours que la condition devient fausse.

Prochaine étape : regrouper du code réutilisable dans des fonctions.
:::
