import { describe, expect, it } from "vitest";
import { parseLesson } from "../../src/lib/content/parse";
import { serializeLesson } from "../../src/lib/content/serialize";

const FM = "---\ntitle: Test\nduration: 10\n---\n\n";
const parse = (body: string, fm = FM) => parseLesson(fm + body, { file: "t.md" });
const errors = (r: ReturnType<typeof parse>) => r.issues.filter((i) => i.level === "error");

describe("front matter", () => {
  it("lit les métadonnées avec valeurs par défaut", () => {
    const r = parse("Bonjour");
    expect(r.meta).toMatchObject({ title: "Test", duration: 10, kind: "lesson", preview: false, status: "published" });
    expect(errors(r)).toEqual([]);
  });
  it("signale un front matter absent", () => {
    const r = parseLesson("Juste du texte", { file: "t.md" });
    expect(r.meta).toBeNull();
    expect(errors(r)[0]).toMatchObject({ code: "lesson.front-matter", line: 1 });
    expect(r.blocks).toHaveLength(1);
  });
  it("signale un front matter non fermé et un titre manquant", () => {
    expect(errors(parseLesson("---\ntitle: X\nTexte", { file: "t.md" }))[0].message).toMatch(/non fermé/);
    const r = parseLesson("---\nsummary: x\n---\nTexte", { file: "t.md" });
    expect(errors(r)[0].message).toMatch(/title/);
  });
  it("localise une erreur YAML avec la ligne du fichier", () => {
    const r = parseLesson("---\ntitle: Test\nsummary: a: b\n---\nTexte", { file: "t.md" });
    const e = errors(r)[0];
    expect(e.code).toBe("yaml.syntax");
    expect(e.line).toBe(3);
  });
  it("rejette une clé inconnue (faute de frappe)", () => {
    const r = parseLesson("---\ntitle: T\nduraton: 5\n---\nx", { file: "t.md" });
    expect(errors(r)[0].message).toMatch(/duraton/);
  });
  it("accepte CRLF et BOM", () => {
    const lf = parse("Texte\n\n:::tip Astuce\nContenu\n:::\n");
    const crlf = parseLesson("\uFEFF" + (FM + "Texte\n\n:::tip Astuce\nContenu\n:::\n").replace(/\n/g, "\r\n"), { file: "t.md" });
    expect(crlf.blocks).toEqual(lf.blocks);
    expect(errors(crlf)).toEqual([]);
  });
});

describe("markdown, clôtures et encadrés", () => {
  it("garde les blocs de code ordinaires dans le markdown", () => {
    const r = parse("Avant\n\n```python\nprint(1)\n```\n\nAprès");
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0]).toMatchObject({ type: "markdown", id: "md-1" });
  });
  it("ne transforme pas ::: ni les types spéciaux situés dans une clôture de code", () => {
    const r = parse("````md\n:::tip\n```quiz\ntitle: x\n```\n:::\n````\n");
    expect(errors(r)).toEqual([]);
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0].type).toBe("markdown");
  });
  it("gère les clôtures ~~~ imbriquant des backticks", () => {
    const r = parse("~~~markdown\n```quiz\ntitle: x\n```\n~~~\n");
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0].type).toBe("markdown");
  });
  it("un quiz en 4 backticks peut contenir du code dans ses énoncés", () => {
    const r = parse(
      "````quiz\ntitle: Q\nquestions:\n  - type: single\n    prompt: |-\n      Que fait ceci ?\n\n      ```python\n      print(1)\n      ```\n    choices:\n      - text: Affiche 1\n        correct: true\n      - text: Rien\n````\n",
    );
    expect(errors(r)).toEqual([]);
    const q = r.blocks[0];
    expect(q.type).toBe("quiz");
    if (q.type === "quiz") expect(q.quiz.questions[0].prompt).toContain("```python");
  });
  it("signale un quiz à 3 backticks refermé trop tôt par un code imbriqué", () => {
    const r = parse("```quiz\ntitle: Q\nquestions:\n  - type: single\n    prompt: |-\n      ```python\n      print(1)\n      ```\n    choices: []\n```\n");
    expect(errors(r).length).toBeGreaterThan(0);
  });
  it("analyse toutes les variantes d'encadré, avec ou sans titre", () => {
    const variants = ["info", "tip", "warning", "danger", "success", "definition", "example", "remember"];
    const body = variants.map((v) => `:::${v} Titre ${v}\nTexte ${v}\n:::`).join("\n\n") + "\n\n:::tip\nSans titre\n:::";
    const r = parse(body);
    expect(errors(r)).toEqual([]);
    expect(r.blocks.map((b) => (b.type === "callout" ? b.variant : b.type))).toEqual([...variants, "tip"]);
    expect(r.blocks[0]).toMatchObject({ title: "Titre info", md: "Texte info" });
    expect(r.blocks[8]).not.toHaveProperty("title");
  });
  it("garde ::: dans un code situé à l'intérieur d'un encadré", () => {
    const r = parse(":::example Syntaxe\n```text\n:::tip\n:::\n```\nFin\n:::\n");
    expect(errors(r)).toEqual([]);
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0]).toMatchObject({ type: "callout", md: "```text\n:::tip\n:::\n```\nFin" });
  });
  it("signale variante inconnue, encadré non fermé et fermeture orpheline", () => {
    expect(errors(parse(":::astuce\nx\n:::"))[0].code).toBe("callout.variant");
    expect(errors(parse(":::tip\nx"))[0].code).toBe("callout.unclosed");
    expect(errors(parse("texte\n:::\n"))[0].code).toBe("callout.stray");
  });
  it("signale une clôture jamais refermée", () => {
    expect(errors(parse("```python\nprint(1)\n"))[0]).toMatchObject({ code: "fence.unclosed", line: 6 });
  });
  it("laisse --- dans le markdown", () => {
    const r = parse("Un\n\n---\n\nDeux");
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0]).toMatchObject({ md: "Un\n\n---\n\nDeux" });
  });
});

describe("code exécutable et blocs spéciaux", () => {
  it("détecte le drapeau run", () => {
    const r = parse("```python run\nprint(1)\n```\n\n```js run file=app.js\nconsole.log(1)\n```");
    expect(errors(r)).toEqual([]);
    expect(r.blocks[0]).toMatchObject({ type: "code", language: "python", runnable: true, code: "print(1)", id: "code-1" });
    expect(r.blocks[1]).toMatchObject({ type: "code", language: "javascript", filename: "app.js", id: "code-2" });
  });
  it("refuse run sur un langage non exécutable", () => {
    expect(errors(parse("```bash run\nls\n```"))[0].code).toBe("code.run-language");
  });
  it("playground SQL avec setup", () => {
    const r = parse("```playground\nlanguage: sql\nsetup: |-\n  CREATE TABLE t(a);\ncode: SELECT 1;\n```");
    expect(errors(r)).toEqual([]);
    expect(r.blocks[0]).toMatchObject({ type: "code", language: "sql", runnable: true, setup: "CREATE TABLE t(a);", code: "SELECT 1;" });
  });
  it("mermaid avec légende", () => {
    const r = parse("```mermaid\n%% caption: Schéma\nflowchart LR\n  A --> B\n```");
    expect(r.blocks[0]).toMatchObject({ type: "mermaid", caption: "Schéma", code: "flowchart LR\n  A --> B" });
  });
  it("parsons : ≥ 2 lignes, ligne avec « : » non guillemetée signalée, bloc | accepté", () => {
    expect(errors(parse("```parsons\nlines:\n  - a\n```"))[0].message).toMatch(/lines/);
    expect(errors(parse("```parsons\nlines:\n  - for x in y:\n  - z\n```"))[0].code).toBe("yaml.colon-item");
    const ok = parse("```parsons\nlanguage: python\nlines: |\n  if x:\n      y()\n```");
    expect(errors(ok)).toEqual([]);
    if (ok.blocks[0].type === "parsons") expect(ok.blocks[0].lines).toEqual(["if x:", "    y()"]);
  });
  it("fill sans trou, exercice sans solution, URL dangereuse", () => {
    expect(errors(parse("```fill\ntext: pas de trou\n```"))[0].code).toBe("fill.blanks");
    expect(errors(parse("```exercise\ntitle: E\nlanguage: python\ninstructions: x\n```"))[0].code).toBe("exercise.solution");
    expect(errors(parse("```video\nurl: javascript:alert(1)\n```"))[0].code).toBe("video.url");
    expect(errors(parse("```image\nsrc: javascript:alert(1)\nalt: x\n```"))[0].code).toBe("image.src");
  });
  it("clé inconnue dans un bloc", () => {
    const r = parse("```flashcards\ncards:\n  - front: a\n    back: b\ncarte: x\n```");
    expect(errors(r)[0]).toMatchObject({ code: "block.unknown-key", line: 10 });
  });
});

describe("quiz", () => {
  const quiz = (q: string) => parse("```quiz\ntitle: Q\nquestions:\n" + q + "\n```");
  it("single : exactement 1 choix correct", () => {
    expect(errors(quiz("  - type: single\n    prompt: P\n    choices:\n      - A\n      - B"))[0].code).toBe("quiz.single.correct");
    expect(errors(quiz("  - type: single\n    prompt: P\n    choices:\n      - {text: A, correct: true}\n      - {text: B, correct: true}"))[0].code).toBe("quiz.single.correct");
  });
  it("multiple : au moins 1 choix correct", () => {
    expect(errors(quiz("  - type: multiple\n    prompt: P\n    choices:\n      - A\n      - B"))[0].code).toBe("quiz.multiple.correct");
  });
  it("génère des ids de question et de choix déterministes, et conserve les explicites", () => {
    const text = "  - type: single\n    prompt: P\n    choices:\n      - A\n      - text: B\n        correct: true\n  - id: mon-id\n    type: truefalse\n    prompt: V ?\n    answer: true";
    const a = quiz(text);
    const b = quiz(text);
    expect(errors(a)).toEqual([]);
    expect(a.blocks).toEqual(b.blocks);
    const q = a.blocks[0];
    if (q.type !== "quiz") throw new Error();
    expect(q.quiz.questions.map((x) => x.id)).toEqual(["q1", "mon-id"]);
    expect(q.quiz.questions[0]).toMatchObject({ choices: [{ id: "c1", text: "A", correct: false }, { id: "c2", text: "B", correct: true }] });
  });
  it("tous les types de question, avec conversion des nombres et booléens", () => {
    const r = quiz(
      [
        "  - {type: truefalse, prompt: V, answer: 'false'}",
        "  - {type: short, prompt: S, answers: [a, b], caseSensitive: true}",
        "  - {type: numeric, prompt: N, answer: '3.5', tolerance: '0.1', unit: m}",
        "  - {type: ordering, prompt: O, items: [un, deux]}",
        "  - type: matching\n    prompt: M\n    pairs:\n      - [a, 1]\n      - [b, 2]",
      ].join("\n"),
    );
    expect(errors(r)).toEqual([]);
    const q = r.blocks[0];
    if (q.type !== "quiz") throw new Error();
    expect(q.quiz.questions).toMatchObject([
      { type: "truefalse", answer: false },
      { type: "short", answers: ["a", "b"], caseSensitive: true },
      { type: "numeric", answer: 3.5, tolerance: 0.1 },
      { type: "ordering", items: ["un", "deux"] },
      { type: "matching", pairs: [{ left: "a", right: "1" }, { left: "b", right: "2" }] },
    ]);
  });
  it("conserve littéralement les valeurs YAML ambiguës (pas de conversion silencieuse)", () => {
    const r = quiz("  - type: short\n    prompt: P\n    answers: [True, null, '3.10', no]");
    const q = r.blocks[0];
    if (q.type !== "quiz" || q.quiz.questions[0].type !== "short") throw new Error();
    expect(q.quiz.questions[0].answers).toEqual(["True", "null", "3.10", "no"]);
  });
  it("quiz vide ou question sans type", () => {
    expect(errors(parse("```quiz\ntitle: Q\n```"))[0].code).toBe("quiz.questions");
    expect(errors(quiz("  - prompt: P"))[0].code).toBe("quiz.question.type");
  });
});

describe("ids de blocs", () => {
  it("<type>-<ordinal du type> et stables quand on insère un bloc d'un autre type", () => {
    const quizBlock = "```quiz\ntitle: Q\nquestions:\n  - {type: truefalse, prompt: V, answer: true}\n```";
    const a = parse(`Texte\n\n${quizBlock}\n\n:::tip\nx\n:::\n\n${quizBlock}`);
    expect(a.blocks.map((b) => b.id)).toEqual(["md-1", "quiz-1", "callout-1", "quiz-2"]);
    const b = parse(`Texte\n\n:::info\nnouveau\n:::\n\n${quizBlock}\n\n:::tip\nx\n:::\n\n${quizBlock}`);
    expect(b.blocks.filter((x) => x.type === "quiz").map((x) => x.id)).toEqual(["quiz-1", "quiz-2"]);
  });
  it("id explicite prioritaire ; doublons signalés ; pas de collision avec un id généré", () => {
    const q = (id?: string) => `\`\`\`flashcards\n${id ? `id: ${id}\n` : ""}cards:\n  - {front: a, back: b}\n\`\`\``;
    const r = parse([q("flashcards-1"), q(), q()].join("\n\n"));
    expect(r.blocks.map((b) => b.id)).toEqual(["flashcards-1", "flashcards-2", "flashcards-3"]);
    expect(errors(parse([q("x"), q("x")].join("\n\n")))[0].code).toBe("block.id.duplicate");
  });
});

describe("aller-retour parse → serialize → parse", () => {
  it("redonne exactement les mêmes blocs", () => {
    const src = [
      FM,
      "Intro avec `code` et $x^2$.\n\n:::warning Attention\nTexte\n\n```python\nprint(':::')\n```\n:::\n\n",
      "```python run\nprint(1)\n```\n\n",
      "```playground\nid: pg\nlanguage: sql\nsetup: CREATE TABLE t(a);\ncode: SELECT 1;\n```\n\n",
      "````quiz\ntitle: Q\nkind: graded\nsettings:\n  passingScore: 80\nquestions:\n  - type: single\n    prompt: |-\n      Que fait ceci ?\n\n      ```python\n      print(1)\n      ```\n    choices:\n      - A\n      - text: B\n        correct: true\n        feedback: oui\n  - type: matching\n    prompt: M\n    pairs:\n      - [a, 1]\n      - [b, 2]\n````\n\n",
      "```mermaid\n%% caption: C\nflowchart LR\n  A --> B\n```\n\n",
      "```parsons\nlanguage: python\nlines:\n  - \"for x in y:\"\n  - \"    print(x)\"\n```\n\n",
      "```exercise\ntitle: E\nlanguage: python\ninstructions: Écrire f\nstarter: |-\n  def f():\n      pass\nsolution: |-\n  def f():\n      return 1\ntests: assert f() == 1\nhints: [indice]\n```\n\n",
      "Fin",
    ].join("");
    const first = parseLesson(src, { file: "a.md" });
    expect(errors(first)).toEqual([]);
    const text = serializeLesson(first.meta!, first.blocks);
    const second = parseLesson(text, { file: "b.md" });
    expect(errors(second)).toEqual([]);
    expect(second.meta).toEqual(first.meta);
    expect(second.blocks).toEqual(first.blocks);
    expect(serializeLesson(second.meta!, second.blocks)).toBe(text);
  });
});

describe("exemples de docs/CONTENT_FORMAT.md", () => {
  it("tous les exemples Markdown (clôture à 5 backticks) sont valides", async () => {
    const { readFileSync } = await import("node:fs");
    const doc = readFileSync("docs/CONTENT_FORMAT.md", "utf8");
    const examples = [...doc.matchAll(/^`````markdown\n([\s\S]*?)\n`````$/gm)].map((m) => m[1]);
    expect(examples.length).toBeGreaterThanOrEqual(14);
    for (const ex of examples) {
      const r = parse(ex + "\n");
      expect(errors(r), ex.slice(0, 80)).toEqual([]);
    }
  });
});

describe("ordering avec ligne « : »", () => {
  it("signale la ligne non guillemetée", () => {
    const r = parse("```quiz\ntitle: Q\nquestions:\n  - type: ordering\n    prompt: P\n    items:\n      - for x in y:\n      - z\n```");
    expect(errors(r).map((e) => e.code)).toEqual(["yaml.colon-item"]);
  });
});
