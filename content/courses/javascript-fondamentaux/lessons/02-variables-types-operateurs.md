---
title: Variables, types et opérateurs
summary: Stocker des valeurs avec let et const, reconnaître les types de base et comparer avec l'égalité stricte.
duration: 30
kind: lesson
---

Un programme manipule des informations : un prénom, un prix, une date, la réponse à une question. Pour les réutiliser, il faut leur donner un nom. C'est le rôle des **variables**. Et comme `"12"` (du texte) n'est pas `12` (un nombre), JavaScript doit aussi savoir de quel **type** est chaque valeur.

Objectifs de cette leçon :

- déclarer une variable avec `let` ou `const` et choisir entre les deux ;
- reconnaître les types primitifs et les identifier avec `typeof` ;
- utiliser les opérateurs arithmétiques, de comparaison et logiques ;
- comparer avec `===` et expliquer pourquoi `==` est à éviter.

## Déclarer une variable : let et const

Une variable est un **nom associé à une valeur**. On la déclare avec un mot-clé, puis on lui affecte une valeur avec `=`.

```javascript run
const prenom = "Camille"; // const : la liaison ne changera pas
let points = 10;          // let : la valeur pourra changer

points = points + 5;      // on réaffecte (sans répéter let)
console.log(prenom, "a", points, "points");
```

La règle est simple : **utilisez `const` par défaut**, et `let` seulement quand la variable doit être réaffectée (compteur, total qui grandit). Vous lirez parfois `var` dans du vieux code : il a une portée surprenante et ne doit plus être utilisé dans du code neuf.

:::warning const ne rend pas tout immuable
`const` interdit de **réaffecter** le nom, pas de modifier le contenu d'un tableau ou d'un objet (vous le verrez au module 2). Essayer `prenom = "Louis"` ci-dessus lève une `TypeError : Assignment to constant variable`.
:::

Les noms de variables suivent des règles : lettres, chiffres, `_` et `$`, sans commencer par un chiffre, sensibles à la casse (`age` et `Age` sont deux variables). Par convention on écrit en **camelCase** : `prixTotal`, `nombreDeClics`. Un bon nom dit ce que contient la variable.

## Les types de valeurs

Toute valeur a un type. Voici les types primitifs que vous utiliserez en permanence.

| Type | Exemple | Usage |
| --- | --- | --- |
| `number` | `42`, `3.14`, `-7` | Entiers et décimaux (un seul type) |
| `string` | `"salut"`, `'salut'` | Texte |
| `boolean` | `true`, `false` | Vrai ou faux |
| `undefined` | `undefined` | Variable déclarée mais sans valeur |
| `null` | `null` | Absence de valeur, volontaire |
| `bigint` | `12n` | Entiers très grands (rare) |
| `symbol` | `Symbol("id")` | Identifiant unique (rare) |

L'opérateur `typeof` renvoie le type sous forme de texte. Prédisez chaque résultat avant de lancer le code.

```javascript run
console.log(typeof 42);
console.log(typeof "42");
console.log(typeof true);

let rien;
console.log(typeof rien);     // undefined
console.log(typeof null);     // surprise : "object"
console.log(typeof [1, 2]);   // les tableaux sont des objets
```

:::warning Une bizarrerie historique
`typeof null` renvoie `"object"`. C'est une erreur du tout premier JavaScript, conservée pour ne pas casser les sites existants. Pour tester `null`, comparez directement : `valeur === null`.
:::

Le type `number` mérite une attention particulière : les décimaux sont stockés en binaire, ce qui crée de petites imprécisions.

```javascript run
console.log(0.1 + 0.2);            // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);    // false !
console.log(Math.round((0.1 + 0.2) * 100) / 100); // 0.3
console.log(10 / 0);               // Infinity
console.log("abc" * 2);            // NaN (Not a Number)
console.log(Number.isNaN("abc" * 2)); // true
```

Pour de l'argent, travaillez en **centimes** (des entiers) et ne convertissez en euros qu'à l'affichage.

## Les opérateurs

Les opérateurs arithmétiques sont `+ - * / %` (reste de la division) et `**` (puissance). Les opérateurs d'affectation `+=`, `-=`, `*=`, `++`, `--` raccourcissent les écritures courantes. Notez que `+` sert aussi à **concaténer** du texte, ce qui réserve des surprises avec les types mélangés.

```javascript run
console.log(7 % 3);        // 1
console.log(2 ** 10);      // 1024

let compteur = 0;
compteur += 5;
compteur++;
console.log(compteur);     // 6

console.log("5" + 3);      // "53" : concaténation !
console.log("5" - 3);      // 2   : conversion en nombre
console.log(Number("5") + 3); // 8 : conversion explicite
```

Les opérateurs **logiques** combinent des booléens : `&&` (et), `||` (ou), `!` (non). L'opérateur `??` (« coalescence nulle ») fournit une valeur par défaut uniquement quand la valeur est `null` ou `undefined`.

```javascript run
const age = 20;
const majeur = age >= 18;
const etudiant = true;

console.log(majeur && etudiant); // true
console.log(majeur || false);    // true
console.log(!majeur);            // false

const pseudo = null;
console.log(pseudo ?? "Anonyme"); // Anonyme
const score = 0;
console.log(score ?? 100);        // 0  (0 n'est ni null ni undefined)
console.log(score || 100);        // 100 (0 est « faux » pour ||)
```

Mettez en pratique : calculez un prix TTC à partir d'un prix hors taxe.

```exercise
title: Calculer un prix TTC
language: javascript
instructions: |-
  Un article coûte `prixHt` euros hors taxe, avec un taux de TVA de `tva` (0,2 pour 20 %).
  Déclarez une constante `prixTtc` égale au prix hors taxe **plus** la TVA.

  Exemple : pour 80 € HT et une TVA de 0,2, le prix TTC est 96.
starter: |-
  const prixHt = 80;
  const tva = 0.2;
  const prixTtc = 0; // À compléter
solution: |-
  const prixHt = 80;
  const tva = 0.2;
  const prixTtc = prixHt + prixHt * tva;
tests: |-
  assertEquals(prixTtc, 96);
  assert(typeof prixTtc === "number", "prixTtc doit être un nombre");
hints:
  - La TVA vaut `prixHt * tva`.
  - Le prix TTC est le prix HT plus ce montant.
```

## Égalité stricte et conversions

JavaScript propose deux opérateurs d'égalité. `===` (**strict**) compare le type **et** la valeur. `==` (**lâche**) tente d'abord de convertir les valeurs, avec des résultats déroutants.

```javascript run
console.log(5 === 5);        // true
console.log(5 === "5");      // false : types différents
console.log(5 == "5");       // true  : conversion silencieuse
console.log(0 == "");        // true
console.log(null == undefined); // true
console.log(null === undefined); // false
console.log(5 !== "5");      // true (le contraire de ===)
```

:::tip Règle d'or
Utilisez **toujours `===` et `!==`**. Vous n'aurez jamais à mémoriser la table des conversions de `==`.
:::

Certaines valeurs sont dites **falsy** : converties en booléen, elles donnent `false`. Ce sont `false`, `0`, `""` (texte vide), `null`, `undefined` et `NaN`. Tout le reste est **truthy**, y compris `"0"` et `[]`.

```javascript run
const valeurs = [
  ["0", 0], ['""', ""], ['"0"', "0"], ["null", null], ["undefined", undefined],
  ["NaN", NaN], ["[]", []], ["{}", {}], ['"texte"', "texte"],
];
for (const [libelle, valeur] of valeurs) {
  console.log(libelle.padEnd(10), "->", Boolean(valeur));
}
```

Complétez ce code pour qu'il affiche le bon résultat.

```fill
title: Déclarations et égalité
instructions: Complétez les trous.
code: true
language: javascript
text: |-
  {{const}} ville = "Lyon";
  {{let}} visites = 0;
  visites {{+=}} 1;
  console.log(ville {{===}} "Lyon"); // true
```

```match
title: Valeur et type
pairs:
  - ["\"bonjour\"", string]
  - ["3.14", number]
  - [false, boolean]
  - [undefined, undefined]
```

```quiz
title: Quiz — variables, types et opérateurs
questions:
  - type: single
    prompt: |-
      Que se passe-t-il si on exécute ce code ?

      ```javascript
      const total = 10;
      total = 20;
      ```
    choices:
      - text: "`total` vaut 20"
        feedback: Avec `const`, la réaffectation est interdite ; `let` l'aurait permise.
      - text: Une `TypeError` est levée
        correct: true
      - text: "`total` reste à 10 sans erreur"
    explanation: "`const` interdit de réaffecter le nom, et le moteur signale l'erreur au lieu de l'ignorer."
    difficulty: facile
  - type: short
    prompt: Que renvoie `typeof "42"` ? (répondez par le texte affiché)
    answers:
      - string
      - '"string"'
    explanation: Les guillemets font de `"42"` un texte, quel que soit son contenu.
    difficulty: facile
  - type: single
    prompt: Quel est le résultat de `"5" + 3` ?
    choices:
      - text: "`8`"
        feedback: Avec `+`, dès qu'un opérande est un texte, c'est une concaténation.
      - text: "`\"53\"`"
        correct: true
      - text: "`NaN`"
    explanation: "`+` concatène quand l'un des opérandes est un texte. C'est `-` qui convertirait en nombre."
    difficulty: moyen
  - type: truefalse
    prompt: "`0.1 + 0.2 === 0.3` vaut `true`."
    answer: false
    explanation: Les décimaux sont stockés en binaire ; 0.1 + 0.2 donne 0.30000000000000004.
    difficulty: moyen
  - type: multiple
    prompt: Lesquelles de ces valeurs sont *falsy* (converties en `false`) ?
    choices:
      - text: "`0`"
        correct: true
      - text: "`\"0\"`"
        feedback: Un texte non vide, même "0", est truthy.
      - text: "`\"\"`"
        correct: true
      - text: "`[]`"
        feedback: Un tableau vide est un objet, donc truthy.
    explanation: Les valeurs falsy sont false, 0, "", null, undefined et NaN. Tout le reste est truthy.
    difficulty: difficile
```

:::remember À retenir
- `const` par défaut, `let` si la variable doit être réaffectée, jamais `var`.
- Types de base : `number`, `string`, `boolean`, `undefined`, `null` ; `typeof` les identifie (sauf `null`).
- `+` concatène dès qu'un texte est impliqué ; les décimaux sont approchés (travaillez en centimes pour l'argent).
- Comparez avec `===` et `!==`, jamais `==`.

Prochaine étape : faire des choix et répéter des actions avec les conditions et les boucles.
:::
