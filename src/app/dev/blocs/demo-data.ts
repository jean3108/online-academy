/** Données de démonstration de /dev/blocs (insérées en base par `npm run dev:seed-blocs`). */
import type { Block } from "@/lib/blocks/types";
import type { QuizQuestion, QuizSettings } from "@/lib/quiz/types";

export const DEMO_COURSE_ID = "dev-blocs-course";
export const DEMO_MODULE_ID = "dev-blocs-module";
export const DEMO_LESSON_ID = "dev-blocs-lesson";
export const DEMO_COURSE_SLUG = "dev-blocs";
export const DEMO_LESSON_SLUG = "demo";

const SQL_SETUP = `CREATE TABLE eleves (id INTEGER PRIMARY KEY, nom TEXT, classe TEXT, note REAL);
INSERT INTO eleves VALUES (1, 'Alice', '3A', 15.5), (2, 'Bruno', '3B', 9), (3, 'Chloé', '3A', 17), (4, 'David', '3B', 12.5), (5, 'Émilie', '3A', 8);`;

export const DEMO_BLOCKS: Block[] = [
  {
    id: "b-md",
    type: "markdown",
    md: `## Bienvenue dans le moteur de leçons

Ce paragraphe contient du **gras**, de l'*italique*, du \`code en ligne\`, un [lien externe](https://www.python.org) et une formule : $E = mc^2$.

$$\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}$$

> Une citation : apprendre en pratiquant, c'est apprendre deux fois.

- [x] Tâche terminée
- [ ] Tâche à faire

| Langage | Typage | Usage principal |
|---|---|---|
| Python | dynamique | data, scripts, IA |
| JavaScript | dynamique | web |
| SQL | déclaratif | bases de données |

\`\`\`python title="bonjour.py"
def saluer(nom):
    """Retourne un message de bienvenue."""
    return f"Bonjour {nom} !"

print(saluer("Alice"))
\`\`\`

<script>alert("ce HTML brut ne doit jamais être interprété")</script>

[Lien dangereux](javascript:alert(1))`,
  },
  { id: "b-callout-info", type: "callout", variant: "info", md: "Une **information** utile pour comprendre le contexte." },
  { id: "b-callout-tip", type: "callout", variant: "tip", title: "Astuce du jour", md: "Utilisez `Ctrl + Entrée` pour exécuter le code." },
  { id: "b-callout-warning", type: "callout", variant: "warning", md: "Attention : une boucle sans fin bloque le programme." },
  { id: "b-callout-danger", type: "callout", variant: "danger", md: "Ne partagez **jamais** votre mot de passe." },
  { id: "b-callout-success", type: "callout", variant: "success", md: "Bravo, vous avez terminé cette étape !" },
  { id: "b-callout-def", type: "callout", variant: "definition", md: "Une **variable** est un nom associé à une valeur en mémoire." },
  { id: "b-callout-ex", type: "callout", variant: "example", md: "Par exemple : `age = 12` crée une variable `age`." },
  { id: "b-callout-rem", type: "callout", variant: "remember", md: "En Python, l'indentation fait partie de la syntaxe." },
  { id: "b-code-static", type: "code", language: "javascript", filename: "app.js", code: "const total = [1, 2, 3].reduce((a, b) => a + b, 0);\nconsole.log(`Total : ${total}`);" },
  { id: "b-code-py", type: "code", language: "python", runnable: true, filename: "carres.py", code: "for n in range(1, 6):\n    print(n, \"au carré =\", n ** 2)\n" },
  { id: "b-code-py-input", type: "code", language: "python", runnable: true, code: "prenom = input(\"Votre prénom ? \")\nprint(\"Bonjour\", prenom)\n" },
  { id: "b-code-py-loop", type: "code", language: "python", runnable: true, code: "while True:\n    pass\n" },
  { id: "b-code-js", type: "code", language: "javascript", runnable: true, code: "const fruits = ['pomme', 'poire', 'kiwi'];\nfor (const f of fruits) console.log(f.toUpperCase());\nconsole.log({ total: fruits.length });\n" },
  { id: "b-code-sql", type: "code", language: "sql", runnable: true, setup: SQL_SETUP, code: "SELECT classe, ROUND(AVG(note), 2) AS moyenne\nFROM eleves\nGROUP BY classe;" },
  {
    id: "b-code-html",
    type: "code",
    language: "html",
    runnable: true,
    code: "<style>h1 { color: rebeccapurple; }</style>\n<h1>Bonjour le monde</h1>\n<button onclick=\"this.textContent='Cliqué !'\">Cliquez-moi</button>",
  },
  { id: "b-video-yt", type: "video", url: "https://www.youtube.com/watch?v=rfscVS0vtbw", title: "Apprendre Python en vidéo" },
  { id: "b-video-bad", type: "video", url: "javascript:alert(1)", title: "URL dangereuse (doit être refusée)" },
  { id: "b-image", type: "image", src: "/file.svg", alt: "Icône de document", caption: "Une **image** avec légende (cliquez pour agrandir)." },
  {
    id: "b-ex-py",
    type: "exercise",
    title: "Doubler un nombre",
    language: "python",
    instructions: "Écrivez une fonction `double(n)` qui retourne le **double** de `n`.",
    starter: "def double(n):\n    # votre code ici\n    pass\n",
    solution: "def double(n):\n    return n * 2\n",
    tests: "assert double(2) == 4\nassert double(0) == 0\nassert double(-3) == -6, \"double(-3) doit valoir -6\"",
    hints: ["Utilisez le mot-clé `return`.", "Multipliez `n` par 2."],
  },
  {
    id: "b-ex-js",
    type: "exercise",
    title: "Somme d'un tableau",
    language: "javascript",
    instructions: "Définissez `somme(tableau)` qui retourne la somme des éléments.",
    starter: "function somme(tableau) {\n  // votre code\n}\n",
    solution: "function somme(tableau) {\n  return tableau.reduce((a, b) => a + b, 0);\n}\n",
    tests: "assertEquals(somme([1, 2, 3]), 6);\nassertEquals(somme([]), 0);",
    hints: ["Essayez `reduce`."],
  },
  {
    id: "b-ex-sql",
    type: "exercise",
    title: "Les bons élèves",
    language: "sql",
    instructions: "Listez les **noms** des élèves ayant une note supérieure ou égale à 12.",
    starter: "SELECT ",
    solution: "SELECT nom FROM eleves WHERE note >= 12;",
    setup: SQL_SETUP,
    tests: "SELECT nom FROM eleves WHERE note >= 12",
    hints: ["Utilisez `WHERE note >= 12`."],
  },
  {
    id: "b-ex-html",
    type: "exercise",
    title: "Un titre rouge",
    language: "html",
    instructions: "Affichez un titre `<h1>` de couleur rouge.",
    starter: "<h1>Mon titre</h1>",
    solution: "<h1 style=\"color:red\">Mon titre</h1>",
    hints: [],
  },
  {
    id: "b-flash",
    type: "flashcards",
    title: "Vocabulaire Python",
    cards: [
      { front: "Quel mot-clé définit une fonction ?", back: "`def`" },
      { front: "Quel type pour `3.14` ?", back: "`float`" },
      { front: "Que renvoie `len('abc')` ?", back: "`3`" },
    ],
  },
  { id: "b-mermaid", type: "mermaid", caption: "Cycle de vie d'une requête", code: "flowchart LR\n  A[Navigateur] -->|requête| B(Serveur)\n  B --> C[(Base de données)]\n  C --> B\n  B -->|réponse| A" },
  { id: "b-embed", type: "embed", url: "https://example.com/", title: "Exemple de contenu intégré (iframe sandbox)", height: 240 },
  { id: "b-embed-bad", type: "embed", url: "javascript:alert(1)", title: "Embed dangereux" },
  { id: "b-file", type: "file", url: "/file.svg", name: "support-de-cours.svg", description: "Support à télécharger" },
  {
    id: "b-acc",
    type: "accordion",
    items: [
      { title: "Voir la solution", md: "La réponse est `42`.\n\n```python\nprint(6 * 7)\n```" },
      { title: "Pour aller plus loin", md: "Lisez la [documentation officielle](https://docs.python.org/fr/3/)." },
    ],
  },
  { id: "b-div", type: "divider" },
  {
    id: "b-parsons",
    type: "parsons",
    title: "Afficher les pairs",
    instructions: "Remettez les lignes dans l'ordre pour afficher les nombres pairs de 0 à 8.",
    language: "python",
    lines: ["for i in range(0, 10):", "    if i % 2 == 0:", "        print(i)"],
    distractors: ["    if i % 2 = 0:", "while i < 10:"],
  },
  {
    id: "b-match",
    type: "match",
    title: "Types de données",
    instructions: "Associez chaque valeur à son type Python.",
    pairs: [["42", "int"], ["3.14", "float"], ["\"texte\"", "str"], ["True", "bool"]],
  },
  {
    id: "b-fill",
    type: "fill",
    title: "Compléter la fonction",
    instructions: "Complétez le code.",
    code: true,
    language: "python",
    text: "{{def|function}} addition(a, b):\n    {{return}} a + b\n\nprint({{addition}}(2, 3))",
  },
  {
    id: "b-fill-text",
    type: "fill",
    title: "Culture générale",
    text: "La capitale de la France est {{Paris}} et son fleuve s'appelle la {{Seine}}.",
  },
  { id: "b-quiz-practice", type: "quiz", quizId: "dev-quiz-practice" },
  { id: "b-quiz-graded", type: "quiz", quizId: "dev-quiz-graded" },
  { id: "b-quiz-never", type: "quiz", quizId: "dev-quiz-never" },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-single",
    type: "single",
    prompt: "Quel mot-clé définit une fonction en Python ?",
    points: 1,
    explanation: "On utilise `def` suivi du nom et des paramètres.",
    choices: [
      { id: "a", text: "`function`", correct: false, feedback: "C'est le mot-clé de JavaScript." },
      { id: "b", text: "`def`", correct: true },
      { id: "c", text: "`fn`", correct: false },
      { id: "d", text: "`lambda` uniquement", correct: false },
    ],
  },
  {
    id: "q-multiple",
    type: "multiple",
    prompt: "Quels sont des types natifs de Python ?",
    points: 2,
    explanation: "`int` et `str` sont natifs ; `array` et `char` n'existent pas comme types de base.",
    choices: [
      { id: "a", text: "`int`", correct: true },
      { id: "b", text: "`str`", correct: true },
      { id: "c", text: "`char`", correct: false },
      { id: "d", text: "`array`", correct: false },
    ],
  },
  { id: "q-tf", type: "truefalse", prompt: "En Python, l'indentation fait partie de la syntaxe.", points: 1, answer: true, explanation: "Elle délimite les blocs de code." },
  { id: "q-short", type: "short", prompt: "Quelle fonction affiche du texte à l'écran ?", points: 1, answers: ["print", "print()"], explanation: "`print()` écrit sur la sortie standard." },
  { id: "q-num", type: "numeric", prompt: "Combien vaut `7 * 6` ?", points: 1, answer: 42, tolerance: 0 },
  { id: "q-order", type: "ordering", prompt: "Remettez les étapes dans l'ordre.", points: 2, items: ["Écrire le code", "Exécuter le programme", "Lire les erreurs", "Corriger"], explanation: "Boucle classique : écrire, exécuter, lire, corriger." },
  {
    id: "q-match",
    type: "matching",
    prompt: "Associez chaque langage à son domaine principal.",
    points: 3,
    pairs: [
      { left: "HTML", right: "Structure d'une page" },
      { left: "CSS", right: "Mise en forme" },
      { left: "SQL", right: "Interrogation de données" },
    ],
  },
];

export interface DemoQuiz {
  id: string;
  title: string;
  description: string;
  kind: "practice" | "graded" | "final";
  settings: QuizSettings;
}

export const DEMO_QUIZZES: DemoQuiz[] = [
  { id: "dev-quiz-practice", title: "Quiz d'entraînement (correction immédiate)", description: "Les 7 types de questions, avec correction après chaque réponse.", kind: "practice", settings: { feedback: "immediate", passingScore: 70 } },
  { id: "dev-quiz-graded", title: "Quiz noté (correction à la fin)", description: "Le navigateur ne reçoit jamais les bonnes réponses : la correction vient du serveur.", kind: "graded", settings: { feedback: "end", passingScore: 60, shuffleQuestions: true, shuffleChoices: true } },
  { id: "dev-quiz-never", title: "Quiz final (score seulement, 2 tentatives, 5 min)", description: "Aucune correction détaillée n'est communiquée.", kind: "final", settings: { feedback: "never", passingScore: 80, maxAttempts: 2, timeLimitMinutes: 5 } },
];
