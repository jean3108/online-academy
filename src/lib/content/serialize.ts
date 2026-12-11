/**
 * Opération inverse du parseur : blocs → leçon Markdown, cours → course.yaml + leçons.
 * Sert à l'export base → fichiers (scripts/content-export.ts) ; `parseLesson(serializeLesson(x))` doit redonner `x`.
 */
import type { Block } from "../blocks/types";
import type { QuizQuestion, QuizSettings } from "../quiz/types";
import type { ContentBlock, CourseData, InlineQuiz, LessonMeta } from "./types";
import { writeYaml } from "./yaml";

type Obj = Record<string, unknown>;

/** Retire les valeurs `undefined`/`null` (et les tableaux/objets vides si `dropEmpty`). */
function clean<T extends Obj>(o: T, dropEmpty = true): Obj {
  const out: Obj = {};
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    if (dropEmpty && Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}

/** Clôture assez longue pour ne jamais être refermée par le contenu. */
export function fenceFor(content: string): string {
  let max = 2;
  for (const line of content.split("\n")) {
    const m = /^ *(`{3,})/.exec(line);
    if (m) max = Math.max(max, m[1].length);
  }
  return "`".repeat(max + 1);
}

function fenced(info: string, body: string): string {
  const f = fenceFor(body);
  return `${f}${info}\n${body.replace(/\n+$/, "")}\n${f}`;
}

function yamlFence(type: string, obj: Obj): string {
  return fenced(type, writeYaml(obj).replace(/\n+$/, ""));
}

function questionToYaml(q: QuizQuestion): Obj {
  const base: Obj = { id: q.id, type: q.type, prompt: q.prompt };
  const tail = clean({ explanation: q.explanation, points: q.points !== 1 ? q.points : undefined, difficulty: q.difficulty, tags: q.tags });
  switch (q.type) {
    case "single":
    case "multiple":
      return {
        ...base,
        choices: q.choices.map((c) => clean({ id: c.id, text: c.text, correct: c.correct ? true : undefined, feedback: c.feedback })),
        ...tail,
      };
    case "truefalse":
      return { ...base, answer: q.answer, ...tail };
    case "short":
      return { ...base, answers: q.answers, ...clean({ regex: q.regex || undefined, caseSensitive: q.caseSensitive || undefined, placeholder: q.placeholder }), ...tail };
    case "numeric":
      return { ...base, answer: q.answer, ...clean({ tolerance: q.tolerance ? q.tolerance : undefined, unit: q.unit }), ...tail };
    case "ordering":
      return { ...base, items: q.items, ...tail };
    case "matching":
      return { ...base, pairs: q.pairs.map((p) => ({ left: p.left, right: p.right })), ...tail };
  }
}

function quizToYaml(q: InlineQuiz, id: string | undefined): Obj {
  const settings = clean(q.settings as Obj);
  return clean(
    {
      id,
      title: q.title,
      description: q.description,
      kind: q.kind !== "practice" ? q.kind : undefined,
      settings: Object.keys(settings).length ? (settings as QuizSettings) : undefined,
      questions: q.questions.map(questionToYaml),
    },
    false,
  );
}

const PREFIX: Record<string, string> = { markdown: "md" };
/** Types dont le bloc peut porter un `id:` explicite dans le fichier. */
const HAS_ID_SLOT = new Set(["quiz", "exercise", "flashcards", "parsons", "match", "fill", "accordion", "video", "embed", "image", "file"]);

/** Bloc écrit en code « simple » (sans slot d'id) plutôt qu'en YAML ? */
function isPlainCode(b: ContentBlock): boolean {
  return b.type === "code" && !b.setup && !(b.filename && /\s/.test(b.filename));
}
function slotted(b: ContentBlock): boolean {
  return HAS_ID_SLOT.has(b.type) || (b.type === "code" && !isPlainCode(b));
}

/** Décide quels blocs doivent écrire leur `id:` pour que la ré-importation redonne exactement les mêmes ids. */
function explicitIds(blocks: ContentBlock[]): Set<number> {
  const explicit = new Set<number>();
  blocks.forEach((b, i) => {
    if (b.type === "code" && !isPlainCode(b)) explicit.add(i);
  });
  const simulate = (): string[] => {
    const used = new Set(blocks.filter((_, i) => explicit.has(i)).map((b) => b.id));
    const counters: Record<string, number> = {};
    return blocks.map((b, i) => {
      if (explicit.has(i)) return b.id;
      const prefix = PREFIX[b.type] ?? b.type;
      let n = counters[b.type] ?? 0;
      let id: string;
      do {
        n++;
        id = `${prefix}-${n}`;
      } while (used.has(id));
      counters[b.type] = n;
      used.add(id);
      return id;
    });
  };
  for (let guard = 0; guard <= blocks.length; guard++) {
    const sim = simulate();
    const bad = blocks.findIndex((b, i) => !explicit.has(i) && slotted(b) && sim[i] !== b.id);
    if (bad === -1) break;
    explicit.add(bad);
  }
  return explicit;
}

export function serializeBlocks(blocks: ContentBlock[]): string {
  const explicit = explicitIds(blocks);
  const parts: string[] = [];
  blocks.forEach((b, i) => {
    const id = explicit.has(i) ? b.id : undefined;
    switch (b.type) {
      case "markdown":
        parts.push(b.md.replace(/\s+$/, ""));
        break;
      case "callout":
        parts.push(`:::${b.variant}${b.title ? ` ${b.title}` : ""}\n${b.md.replace(/\s+$/, "")}\n:::`);
        break;
      case "code":
        if (isPlainCode(b)) {
          const info = `${b.language}${b.runnable ? " run" : ""}${b.filename ? ` file=${b.filename}` : ""}`;
          parts.push(fenced(info, b.code));
        } else {
          parts.push(yamlFence("playground", clean({ id, language: b.language, code: b.code, setup: b.setup, filename: b.filename })));
        }
        break;
      case "mermaid":
        parts.push(fenced("mermaid", `${b.caption ? `%% caption: ${b.caption}\n` : ""}${b.code}`));
        break;
      case "quiz":
        parts.push(yamlFence("quiz", quizToYaml(b.quiz, id)));
        break;
      case "exercise":
        parts.push(yamlFence("exercise", clean({ id, title: b.title, language: b.language, instructions: b.instructions, starter: b.starter || undefined, solution: b.solution, tests: b.tests, setup: b.setup, hints: b.hints })));
        break;
      case "flashcards":
        parts.push(yamlFence("flashcards", clean({ id, title: b.title, cards: b.cards.map((c) => ({ front: c.front, back: c.back })) })));
        break;
      case "parsons":
        parts.push(yamlFence("parsons", clean({ id, title: b.title, instructions: b.instructions, language: b.language, lines: b.lines, distractors: b.distractors })));
        break;
      case "match":
        parts.push(yamlFence("match", clean({ id, title: b.title, instructions: b.instructions, pairs: b.pairs.map(([x, y]) => [x, y]) })));
        break;
      case "fill":
        parts.push(yamlFence("fill", clean({ id, title: b.title, instructions: b.instructions, text: b.text, code: b.code || undefined, language: b.language })));
        break;
      case "accordion":
        parts.push(yamlFence("accordion", clean({ id, items: b.items.map((it) => ({ title: it.title, md: it.md })) })));
        break;
      case "video":
        parts.push(yamlFence("video", clean({ id, url: b.url, title: b.title })));
        break;
      case "embed":
        parts.push(yamlFence("embed", clean({ id, url: b.url, height: b.height, title: b.title })));
        break;
      case "image":
        parts.push(yamlFence("image", clean({ id, src: b.src, alt: b.alt, caption: b.caption }, false)));
        break;
      case "file":
        parts.push(yamlFence("file", clean({ id, url: b.url, name: b.name, description: b.description })));
        break;
      case "divider":
        parts.push("---");
        break;
    }
  });
  return parts.join("\n\n");
}

export function serializeLesson(meta: LessonMeta, blocks: ContentBlock[]): string {
  const front = writeYaml(
    clean({
      title: meta.title,
      summary: meta.summary,
      duration: meta.duration,
      kind: meta.kind,
      preview: meta.preview ? true : undefined,
      status: meta.status !== "published" ? meta.status : undefined,
    }),
  );
  return `---\n${front}---\n\n${serializeBlocks(blocks)}\n`;
}

/** Convertit les blocs stockés en base (quiz = référence) en blocs de contenu (quiz inline). */
export function toContentBlocks(blocks: Block[], quizzes: Map<string, InlineQuiz>): ContentBlock[] {
  return blocks.map((b): ContentBlock => {
    if (b.type !== "quiz") return b;
    const quiz = quizzes.get(b.quizId);
    return { type: "quiz", id: b.id, quiz: quiz ?? { title: "Quiz", kind: "practice", settings: {}, questions: [] } };
  });
}

export interface SerializableCourse {
  data: Omit<CourseData, "authorEmail" | "modules"> & { authorEmail?: string };
  modules: { title: string; description?: string; lessons: { slug: string; meta: LessonMeta; blocks: ContentBlock[] }[] }[];
}

export interface SerializedCourse {
  courseYaml: string;
  lessons: { fileName: string; content: string }[];
}

export function serializeCourse(course: SerializableCourse): SerializedCourse {
  const lessons: SerializedCourse["lessons"] = [];
  let n = 0;
  const modules = course.modules.map((m) => ({
    ...clean({ title: m.title, description: m.description }),
    lessons: m.lessons.map((l) => {
      n++;
      const fileName = `${String(n).padStart(2, "0")}-${l.slug}`;
      lessons.push({ fileName, content: serializeLesson(l.meta, l.blocks) });
      return fileName;
    }),
  }));
  const d = course.data;
  const courseYaml = writeYaml({
    ...clean({
      title: d.title,
      subtitle: d.subtitle,
      description: d.description,
      level: d.level,
      durationHours: d.durationHours,
      category: d.category,
      emoji: d.emoji,
      coverUrl: d.coverUrl,
      tags: d.tags,
      objectives: d.objectives,
      prerequisites: d.prerequisites,
      status: d.status,
      authorEmail: d.authorEmail,
    }),
    modules,
    ...(d.faq.length ? { faq: d.faq.map((f) => clean({ q: f.q, a: f.a, lesson: f.lesson })) } : {}),
  });
  return { courseYaml, lessons };
}
