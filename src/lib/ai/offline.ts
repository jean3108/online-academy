/**
 * Générateur de questions HORS-LIGNE (mode démonstration, aucune clé d'IA) : déterministe pour une graine donnée.
 * Il fabrique des questions plausibles à partir du contenu des leçons :
 *  - termes en gras / encadrés « définition » → QCM, texte à compléter (réponse courte), vrai/faux ;
 *  - listes numérotées et problèmes de Parsons → remise en ordre ; paires → association ;
 *  - blocs de code → « Que affiche ce code ? » SEULEMENT si la sortie est fournie dans la leçon ;
 *  - cartes mémoire → QCM ; banque de questions existante du cours.
 * Module pur : aucune dépendance serveur (testable).
 */
import type { Block } from "@/lib/blocks/types";
import { newId } from "@/lib/ids";
import { createRng, seededShuffle } from "@/lib/quiz/grade";
import type { QuestionType, QuizQuestion } from "@/lib/quiz/types";

type Difficulty = NonNullable<QuizQuestion["difficulty"]>;
import type { DifficultyMix, Level, SourceLesson } from "./types";

type Diff = Difficulty;

interface Candidate {
  /** Clé de déduplication (un même fait ne produit qu'une question par appel). */
  fact: string;
  type: QuestionType;
  difficulty: Diff;
  /** Texte de recherche pour la consigne libre. */
  haystack: string;
  build: (rng: () => number) => QuizQuestion;
}

export interface OfflineParams {
  count: number;
  types: readonly QuestionType[];
  mix: DifficultyMix;
  level: Level;
  instruction?: string;
  seed: string;
  /** Énoncés déjà acceptés/rejetés/présents : à ne pas reproduire. */
  avoid?: readonly string[];
  /** Banque de questions existantes (leçons/quiz d'entraînement du cours). */
  bank?: readonly QuizQuestion[];
}

export interface OfflineResult {
  questions: QuizQuestion[];
  /** Messages à afficher (ex. manque de matière). */
  notes: string[];
}

/* ------------------------------------------------------------------ */
/* Extraction de faits                                                  */
/* ------------------------------------------------------------------ */

interface TermFact {
  term: string;
  definition: string;
  lesson: string;
}
interface Facts {
  terms: TermFact[];
  clozes: { sentence: string; term: string; lesson: string }[];
  statements: { text: string; lesson: string }[];
  orderings: { title: string; items: string[]; lesson: string; code: boolean }[];
  outputs: { code: string; language: string; output: string; lesson: string }[];
  matches: { pairs: { left: string; right: string }[]; lesson: string }[];
  cards: { front: string; back: string; lesson: string }[];
}

const clean = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
const stripBold = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1");
const plain = (s: string) => clean(stripBold(s));
/** Phrases dont le sens dépend du contexte voisin (anaphores) : inutilisables isolées. */
const ANAPHORIC = /^(c'est|ici|là|cela|ça|il|elle|ils|elles|ce|cet|cette|ces|ceci|voici|voilà|donc|ainsi|puis|alors|mais|et|or|en effet|par exemple|dans ce cas|dans cet|dans cette)\b/i;

function splitSentences(paragraph: string): string[] {
  return paragraph
    .split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ«"])/u)
    .map((x) => x.trim())
    .filter(Boolean);
}

function firstSentence(md: string): string {
  const s = splitSentences(clean(md.replace(/\n+/g, " ")))[0] ?? "";
  return s;
}

const OUTPUT_COMMENT = /^\s*(?:#|\/\/|--)\s*(?:sortie|résultat|resultat|affiche|output|=>|→)\s*:?\s*(.+?)\s*$/i;
const OUTPUT_LANGS = new Set(["text", "output", "console", "sortie", "txt", "plaintext"]);

function extractFacts(lessons: readonly SourceLesson[]): Facts {
  const facts: Facts = { terms: [], clozes: [], statements: [], orderings: [], outputs: [], matches: [], cards: [] };
  for (const lesson of lessons) {
    const title = lesson.title;
    let heading = title;
    const blocks = lesson.blocks as Block[];
    blocks.forEach((b, idx) => {
      switch (b.type) {
        case "callout": {
          if (b.variant === "definition" && b.title) {
            const def = plain(firstSentence(b.md));
            if (def.length >= 20) facts.terms.push({ term: plain(b.title), definition: def, lesson: title });
          }
          break;
        }
        case "flashcards":
          for (const c of b.cards) if (c.front.trim() && c.back.trim()) facts.cards.push({ front: plain(c.front), back: plain(c.back), lesson: title });
          break;
        case "match":
          facts.matches.push({ pairs: b.pairs.map(([left, right]) => ({ left: plain(left), right: plain(right) })), lesson: title });
          break;
        case "parsons": {
          const lines = b.lines.map((l) => l.replace(/\s+$/, ""));
          if (new Set(lines).size === lines.length && lines.length >= 3 && lines.length <= 8) {
            facts.orderings.push({ title: b.title ?? title, items: lines, lesson: title, code: true });
          }
          break;
        }
        case "code": {
          const lines = b.code.split("\n");
          const outLines: string[] = [];
          const codeLines: string[] = [];
          for (const line of lines) {
            const m = line.match(OUTPUT_COMMENT);
            if (m) outLines.push(m[1]!);
            else codeLines.push(line);
          }
          let output: string | null = outLines.length ? outLines.join("\n") : null;
          const code = codeLines.join("\n").trim();
          const next = blocks[idx + 1];
          if (!output && next?.type === "code" && OUTPUT_LANGS.has(next.language.toLowerCase())) output = next.code.trim();
          if (output && code && output.length <= 80 && code.split("\n").length <= 12) {
            facts.outputs.push({ code, language: b.language, output: output.trim(), lesson: title });
          }
          break;
        }
        case "markdown": {
          const paragraphs: string[] = [];
          let list: string[] = [];
          const flushList = () => {
            if (list.length >= 3 && list.length <= 8) {
              const items = list.map((l) => plain(l.replace(/^\s*\d+[.)]\s+/, "")));
              if (new Set(items).size === items.length) facts.orderings.push({ title: heading, items, lesson: title, code: false });
            }
            list = [];
          };
          for (const raw of b.md.split("\n")) {
            const line = raw.trimEnd();
            const h = line.match(/^#{1,4}\s+(.+)$/);
            if (h) {
              flushList();
              heading = plain(h[1]!);
              continue;
            }
            if (/^\s*\d+[.)]\s+\S/.test(line)) {
              list.push(line);
              continue;
            }
            flushList();
            if (!line.trim() || line.startsWith("|") || line.startsWith("```") || line.startsWith(":::")) {
              continue;
            }
            paragraphs.push(line.replace(/^\s*[-*]\s+/, ""));
          }
          flushList();
          for (const p of paragraphs) {
            // « **Terme** : définition » / « **Terme** est … »
            const def = p.match(/^\W*\*\*([^*]{2,60})\*\*\s*(?:[:—–-]|\best\b|\bsont\b|\bdésigne\b|\bcorrespond\b)\s*(.{20,})$/u);
            if (def) {
              const text = plain(def[2]!);
              facts.terms.push({ term: plain(def[1]!), definition: splitSentences(text)[0] ?? text, lesson: title });
            }
            for (const sentence of splitSentences(clean(p))) {
              const bolds = [...sentence.matchAll(/\*\*([^*]{2,40})\*\*/g)].map((m) => m[1]!);
              if (bolds.length === 1 && !ANAPHORIC.test(sentence) && sentence.length >= 40 && sentence.length <= 260 && !sentence.includes("?")) {
                facts.clozes.push({ sentence, term: plain(bolds[0]!), lesson: title });
              }
              const ps = plain(sentence);
              if (!ANAPHORIC.test(ps) && ps.length >= 50 && ps.length <= 220 && /[.]$/.test(ps) && !ps.includes("?") && !/^(essayez|testez|modifiez|exécutez|regardez|observez|notez|remarquez)/i.test(ps) && !ps.includes(":")) {
                facts.statements.push({ text: ps, lesson: title });
              }
            }
          }
          break;
        }
        default:
          break;
      }
    });
  }
  // Dédoublonnage des termes.
  const seen = new Set<string>();
  facts.terms = facts.terms.filter((t) => {
    const k = t.term.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return facts;
}

/* ------------------------------------------------------------------ */
/* Fabrication de candidats                                              */
/* ------------------------------------------------------------------ */

function falsify(statement: string): string | null {
  const swaps: [RegExp, string][] = [
    [/\best\b(?! pas)/, "n'est pas"],
    [/\bsont\b(?! pas)/, "ne sont pas"],
    [/\bpeut\b(?! pas)/, "ne peut pas"],
    [/\bpermet\b/, "ne permet pas"],
    [/\bpeuvent\b/, "ne peuvent pas"],
    [/\btoujours\b/, "jamais"],
  ];
  for (const [re, rep] of swaps) {
    if (re.test(statement)) {
      const out = statement.replace(re, rep).replace(/n'est pas un\b/, "n'est pas un").replace(/ne ne /g, "ne ");
      return out;
    }
  }
  const num = statement.match(/\b(\d{1,3})\b/);
  if (num) return statement.replace(num[1]!, String(Number(num[1]) + 2));
  return null;
}

const pickOthers = <T,>(items: readonly T[], exclude: (x: T) => boolean, n: number, rng: () => number): T[] => {
  const pool = items.filter((x) => !exclude(x));
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr.slice(0, n);
};

function mkChoices(correct: string[], wrong: string[], rng: () => number) {
  const all = [...correct.map((text) => ({ text, correct: true })), ...wrong.map((text) => ({ text, correct: false }))];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all.map((c, i) => ({ id: `c${i + 1}`, text: c.text, correct: c.correct }));
}

function shorten(s: string, max = 140): string {
  return s.length <= max ? s : `${s.slice(0, max - 1).trimEnd()}…`;
}

function buildCandidates(facts: Facts, lessonsCount: number): Candidate[] {
  const out: Candidate[] = [];
  const { terms } = facts;

  for (const t of terms) {
    const def = shorten(t.definition);
    if (terms.length >= 3) {
      out.push({
        fact: `term:${t.term}`,
        type: "single",
        difficulty: "facile",
        haystack: `${t.term} ${t.definition}`,
        build: (rng) => {
          const wrong = pickOthers(terms, (x) => x.term === t.term, 3, rng).map((x) => shorten(x.definition));
          return {
            id: newId(),
            type: "single",
            prompt: `Quelle définition correspond à **${t.term}** ?`,
            choices: mkChoices([def], wrong, rng),
            explanation: `${t.term} : ${t.definition} (leçon « ${t.lesson} »).`,
            points: 1,
            difficulty: "facile",
          };
        },
      });
      out.push({
        fact: `term:${t.term}:rev`,
        type: "single",
        difficulty: "moyen",
        haystack: `${t.term} ${t.definition}`,
        build: (rng) => {
          const wrong = pickOthers(terms, (x) => x.term === t.term, 3, rng).map((x) => x.term);
          return {
            id: newId(),
            type: "single",
            prompt: `Quel terme désigne la notion suivante ?\n\n> ${def}`,
            choices: mkChoices([t.term], wrong, rng),
            explanation: `Il s'agit de **${t.term}** (leçon « ${t.lesson} »).`,
            points: 1,
            difficulty: "moyen",
          };
        },
      });
      // Vrai/faux : la définition correcte ou celle d'un autre terme.
      out.push({
        fact: `term:${t.term}:tf`,
        type: "truefalse",
        difficulty: "facile",
        haystack: `${t.term} ${t.definition}`,
        build: (rng) => {
          const other = pickOthers(terms, (x) => x.term === t.term, 1, rng)[0];
          const useTrue = !other || rng() < 0.5;
          const shown = useTrue ? def : shorten(other.definition);
          return {
            id: newId(),
            type: "truefalse",
            prompt: `Vrai ou faux : **${t.term}** — ${shown}`,
            answer: useTrue,
            explanation: useTrue
              ? `Exact : ${t.term} — ${t.definition}`
              : `Faux : cette définition correspond à **${other!.term}**. ${t.term} — ${t.definition}`,
            points: 1,
            difficulty: "facile",
          };
        },
      });
    }
    if (!t.definition.toLowerCase().includes(t.term.toLowerCase())) {
      out.push({
        fact: `term:${t.term}:short`,
        type: "short",
        difficulty: "moyen",
        haystack: `${t.term} ${t.definition}`,
        build: () => ({
          id: newId(),
          type: "short",
          prompt: `Comment appelle-t-on la notion suivante ?\n\n> ${def}`,
          answers: [t.term],
          explanation: `La réponse attendue est **${t.term}** (leçon « ${t.lesson} »).`,
          points: 1,
          difficulty: "moyen",
        }),
      });
    }
  }

  // Termes de la leçon X parmi ceux d'autres leçons (choix multiples).
  if (lessonsCount >= 2) {
    const byLesson = new Map<string, TermFact[]>();
    for (const t of terms) byLesson.set(t.lesson, [...(byLesson.get(t.lesson) ?? []), t]);
    for (const [lesson, list] of byLesson) {
      const others = terms.filter((t) => t.lesson !== lesson);
      if (list.length >= 2 && others.length >= 2) {
        out.push({
          fact: `multi:${lesson}`,
          type: "multiple",
          difficulty: "moyen",
          haystack: `${lesson} ${list.map((l) => l.term).join(" ")}`,
          build: (rng) => {
            const good = pickOthers(list, () => false, 2, rng).map((x) => x.term);
            const bad = pickOthers(others, () => false, 2, rng).map((x) => x.term);
            return {
              id: newId(),
              type: "multiple",
              prompt: `Quelles notions sont présentées dans la leçon « ${lesson} » ?`,
              choices: mkChoices(good, bad, rng),
              explanation: `Notions de la leçon : ${list.map((l) => l.term).join(", ")}.`,
              points: 1,
              difficulty: "moyen",
            };
          },
        });
      }
    }
  }

  for (const c of facts.clozes) {
    const masked = c.sentence.replace(/\*\*[^*]+\*\*/, "**……**");
    out.push({
      fact: `cloze:${c.sentence.slice(0, 60)}`,
      type: "short",
      difficulty: "moyen",
      haystack: c.sentence,
      build: () => ({
        id: newId(),
        type: "short",
        prompt: `Complétez la phrase :\n\n> ${masked}`,
        answers: [c.term],
        explanation: `Phrase complète : ${c.sentence.replace(/\*\*/g, "**")} (leçon « ${c.lesson} »).`,
        points: 1,
        difficulty: "moyen",
      }),
    });
  }

  for (const st of facts.statements) {
    const fake = falsify(st.text);
    out.push({
      fact: `stmt:${st.text.slice(0, 60)}`,
      type: "truefalse",
      difficulty: "facile",
      haystack: st.text,
      build: (rng) => {
        const useFalse = fake !== null && rng() < 0.5;
        return {
          id: newId(),
          type: "truefalse",
          prompt: `Vrai ou faux : ${useFalse ? fake : st.text}`,
          answer: !useFalse,
          explanation: useFalse ? `Faux. Dans la leçon « ${st.lesson} » : « ${st.text} »` : `Vrai (leçon « ${st.lesson} »).`,
          points: 1,
          difficulty: "facile",
        };
      },
    });
  }

  for (const o of facts.orderings) {
    out.push({
      fact: `order:${o.items.join("|").slice(0, 80)}`,
      type: "ordering",
      difficulty: o.items.length > 4 || o.code ? "difficile" : "moyen",
      haystack: `${o.title} ${o.items.join(" ")}`,
      build: () => ({
        id: newId(),
        type: "ordering",
        prompt: o.code ? `Remettez ces lignes de code dans le bon ordre (« ${o.title} »).` : `Remettez dans l'ordre les étapes : **${o.title}**.`,
        items: o.items,
        explanation: `Ordre attendu : ${o.items.map((i, n) => `${n + 1}. ${i.trim()}`).join(" ; ")}`,
        points: 1,
        difficulty: o.items.length > 4 || o.code ? "difficile" : "moyen",
      }),
    });
  }

  for (const m of facts.matches) {
    const pairs = m.pairs.slice(0, 5);
    if (pairs.length >= 2) {
      out.push({
        fact: `match:${pairs.map((p) => p.left).join("|")}`,
        type: "matching",
        difficulty: "moyen",
        haystack: pairs.map((p) => `${p.left} ${p.right}`).join(" "),
        build: () => ({
          id: newId(),
          type: "matching",
          prompt: "Associez chaque élément à sa correspondance.",
          pairs,
          points: 1,
          difficulty: "moyen",
        }),
      });
    }
  }

  for (const o of facts.outputs) {
    out.push({
      fact: `out:${o.code.slice(0, 60)}`,
      type: "short",
      difficulty: "difficile",
      haystack: o.code,
      build: () => ({
        id: newId(),
        type: "short",
        prompt: `Qu'affiche ce code ?\n\n\`\`\`${o.language}\n${o.code}\n\`\`\``,
        answers: [o.output],
        explanation: `Le programme affiche \`${o.output}\` (leçon « ${o.lesson} »).`,
        points: 1,
        difficulty: "difficile",
      }),
    });
  }

  const cards = facts.cards.filter((c) => c.back.length <= 120);
  if (cards.length >= 4) {
    for (const c of cards) {
      out.push({
        fact: `card:${c.front}`,
        type: "single",
        difficulty: "facile",
        haystack: `${c.front} ${c.back}`,
        build: (rng) => {
          const wrong = pickOthers(cards, (x) => x.back === c.back, 3, rng).map((x) => x.back);
          return {
            id: newId(),
            type: "single",
            prompt: c.front.endsWith("?") ? c.front : `À quoi correspond « ${c.front} » ?`,
            choices: mkChoices([c.back], wrong, rng),
            explanation: `Réponse : ${c.back} (leçon « ${c.lesson} »).`,
            points: 1,
            difficulty: "facile",
          };
        },
      });
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Sélection                                                            */
/* ------------------------------------------------------------------ */

const STOP = new Set(["ajoute", "ajouter", "questions", "question", "quiz", "plus", "moins", "avec", "pour", "dans", "sur", "les", "des", "une", "remplace", "évite", "evite", "sans", "autres", "autre", "encore", "concernant", "propos"]);

function keywords(instruction: string | undefined): string[] {
  if (!instruction) return [];
  return Array.from(
    new Set(
      instruction
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 4 && !STOP.has(w)),
    ),
  ).map((w) => w.replace(/s$/, ""));
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const LEVEL_WEIGHT: Record<Level, Partial<Record<QuestionType, number>>> = {
  memorisation: { truefalse: 3, single: 3, short: 2, matching: 2, multiple: 1, ordering: 1 },
  comprehension: { single: 3, multiple: 3, matching: 3, short: 2, truefalse: 1, ordering: 2 },
  application: { ordering: 3, short: 3, multiple: 2, single: 1, matching: 1, truefalse: 0 },
};

/** Répartit `count` entre les difficultés selon `mix` (somme = count). */
export function distributeDifficulty(count: number, mix: DifficultyMix): Diff[] {
  const total = mix.facile + mix.moyen + mix.difficile || 1;
  const keys: Diff[] = ["facile", "moyen", "difficile"];
  const raw = keys.map((k) => (mix[k] / total) * count);
  const base = raw.map((x) => Math.floor(x));
  let left = count - base.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => ({ i, frac: x - Math.floor(x) })).sort((a, b) => b.frac - a.frac);
  for (const o of order) {
    if (left <= 0) break;
    base[o.i]!++;
    left--;
  }
  return keys.flatMap((k, i) => Array<Diff>(base[i]!).fill(k));
}

export function generateOfflineQuestions(lessons: readonly SourceLesson[], params: OfflineParams): OfflineResult {
  const notes: string[] = [];
  const rng = createRng(params.seed);
  const allowed = new Set<QuestionType>(params.types.length ? params.types : ["single", "multiple", "truefalse", "short", "ordering", "matching"]);
  const avoid = new Set(params.avoid?.map((p) => norm(p).replace(/\s+/g, " ").trim()) ?? []);
  const facts = extractFacts(lessons);
  let candidates = buildCandidates(facts, lessons.length).filter((c) => allowed.has(c.type));

  // Banque existante : questions déjà rédigées (recopiées avec de nouveaux identifiants).
  for (const q of params.bank ?? []) {
    if (!allowed.has(q.type)) continue;
    candidates.push({
      fact: `bank:${q.id}`,
      type: q.type,
      difficulty: q.difficulty ?? "moyen",
      haystack: q.prompt,
      build: () => ({ ...structuredClone(q), id: newId() }),
    });
  }

  candidates = seededShuffle(candidates, `${params.seed}:cands`).filter((c) => !avoid.has(norm(c.haystack).replace(/\s+/g, " ").trim()));
  const kws = keywords(params.instruction);
  const score = (c: Candidate) => {
    const hay = norm(c.haystack);
    const kw = kws.reduce((n, k) => n + (hay.includes(k) ? 1 : 0), 0);
    return kw * 10 + (LEVEL_WEIGHT[params.level][c.type] ?? 1);
  };
  const wantedDiffs = seededShuffle(distributeDifficulty(params.count, params.mix), `${params.seed}:diff`);
  const used = new Set<string>();
  const usedFacts = new Set<string>();
  const typeCount = new Map<QuestionType, number>();
  const chosen: Candidate[] = [];

  const baseFact = (f: string) => f.replace(/:(rev|tf|short)$/, "");
  const pick = (diff: Diff | null): Candidate | undefined => {
    let best: Candidate | undefined;
    let bestScore = -Infinity;
    for (const c of candidates) {
      if (used.has(c.fact) || usedFacts.has(baseFact(c.fact))) continue;
      if (diff && c.difficulty !== diff) continue;
      const s = score(c) - (typeCount.get(c.type) ?? 0) * 4; // favorise la variété des types
      if (s > bestScore) {
        best = c;
        bestScore = s;
      }
    }
    return best;
  };
  const take = (c: Candidate) => {
    used.add(c.fact);
    usedFacts.add(baseFact(c.fact));
    typeCount.set(c.type, (typeCount.get(c.type) ?? 0) + 1);
    chosen.push(c);
  };
  for (const d of wantedDiffs) {
    const c = pick(d) ?? pick(null);
    if (c) take(c);
  }
  while (chosen.length < params.count) {
    const c = pick(null);
    if (!c) break;
    take(c);
  }
  if (chosen.length < params.count) {
    notes.push(
      candidates.length === 0
        ? "Le contenu fourni ne contient pas assez de matière (termes en gras, définitions, listes numérotées…) pour fabriquer des questions sans IA."
        : `Seulement ${chosen.length} question(s) sur ${params.count} ont pu être fabriquées à partir du contenu en mode démonstration.`,
    );
  }
  const questions = chosen.map((c) => c.build(rng));
  return { questions, notes };
}
