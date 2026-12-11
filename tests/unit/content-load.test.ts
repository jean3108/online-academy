import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadAllContent } from "../../src/lib/content/load";
import { validateContent } from "../../src/lib/content/validate";

const dirs: string[] = [];
afterEach(() => {
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
});

function fixture(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), "content-"));
  dirs.push(root);
  for (const [rel, text] of Object.entries(files)) {
    const abs = path.join(root, rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, text);
  }
  return root;
}

const LESSON = "---\ntitle: Leçon\nduration: 10\n---\n\nTexte.\n";
const COURSE = "title: Cours\nmodules:\n  - title: M1\n    lessons:\n      - 01-intro\n";

describe("loadAllContent + validateContent", () => {
  it("accepte un contenu minimal valide", () => {
    const root = fixture({ "courses/c1/course.yaml": COURSE, "courses/c1/lessons/01-intro.md": LESSON });
    const content = loadAllContent(root);
    const report = validateContent(content);
    expect(report.errors).toEqual([]);
    expect(content.courses[0].modules[0].lessons[0].slug).toBe("intro");
    expect(content.courses[0].hash).toMatch(/^[0-9a-f]{32}$/);
  });
  it("le hash change quand une leçon change, pas sinon", () => {
    const files = { "courses/c1/course.yaml": COURSE, "courses/c1/lessons/01-intro.md": LESSON };
    const a = loadAllContent(fixture(files)).courses[0].hash;
    const b = loadAllContent(fixture(files)).courses[0].hash;
    const c = loadAllContent(fixture({ ...files, "courses/c1/lessons/01-intro.md": LESSON + "\nPlus." })).courses[0].hash;
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
  it("signale leçon manquante, orpheline, slug en double", () => {
    const root = fixture({
      "courses/c1/course.yaml": "title: C\nmodules:\n  - title: M\n    lessons:\n      - 01-intro\n      - 02-absente\n      - 03-intro\n",
      "courses/c1/lessons/01-intro.md": LESSON,
      "courses/c1/lessons/03-intro.md": LESSON,
      "courses/c1/lessons/09-orpheline.md": LESSON,
    });
    const r = validateContent(loadAllContent(root));
    expect(r.errors.map((e) => e.code).sort()).toEqual(["course.lesson.missing", "lesson.slug.duplicate"]);
    expect(r.errors.find((e) => e.code === "course.lesson.missing")?.line).toBe(6);
    expect(r.warnings.some((w) => w.code === "course.lesson.orphan")).toBe(true);
  });
  it("vérifie les références parcours → cours / école", () => {
    const root = fixture({
      "courses/c1/course.yaml": COURSE,
      "courses/c1/lessons/01-intro.md": LESSON,
      "programs/p1.yaml": "title: P\nschool: nulle-part\ngroups:\n  - label: S1\n    courses:\n      - course: c1\n      - course: fantome\n      - course: c1\n",
    });
    const codes = validateContent(loadAllContent(root)).errors.map((e) => e.code).sort();
    expect(codes).toEqual(["program.course", "program.course.duplicate", "program.school"]);
  });
  it("erreurs de schéma lisibles avec ligne", () => {
    const root = fixture({ "courses/c1/course.yaml": "title: C\nlevel: expert\nmodules:\n  - title: M\n    lessons: [01-intro]\n", "courses/c1/lessons/01-intro.md": LESSON });
    const e = validateContent(loadAllContent(root)).errors[0];
    expect(e.file).toMatch(/course\.yaml$/);
    expect(e.line).toBe(2);
    expect(e.message).toMatch(/level/);
  });
  it("avertit sur leçon courte, cours sans quiz, module à une leçon, durée manquante", () => {
    const root = fixture({ "courses/c1/course.yaml": COURSE, "courses/c1/lessons/01-intro.md": "---\ntitle: L\n---\nTexte." });
    const codes = new Set(validateContent(loadAllContent(root)).warnings.map((w) => w.code));
    for (const c of ["quality.words", "quality.no-quiz", "quality.single-lesson-module", "quality.duration", "quality.interactive"]) expect(codes.has(c)).toBe(true);
  });
  it("école : thème validé (couleur invalide, préréglage inconnu)", () => {
    const bad = fixture({ "schools/e1.yaml": "name: E\ntheme:\n  light:\n    primary: rouge;}\n" });
    expect(validateContent(loadAllContent(bad)).errors.map((e) => e.code)).toEqual(["school.schema"]);
    const unknown = fixture({ "schools/e1.yaml": "name: E\ntheme:\n  preset: inconnu\n" });
    expect(validateContent(loadAllContent(unknown)).errors.map((e) => e.code)).toEqual(["school.theme.preset"]);
  });
});
