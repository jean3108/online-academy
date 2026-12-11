/** Brouillon de réponse à une question d'étudiant, fondé sur le contenu de la leçon (relu et modifié par l'enseignant). */
import { z } from "zod";
import { blocksToText, lessonsToPrompt } from "./context";
import { generateObject } from "./providers";
import type { ProviderInfo, SourceLesson, TokenUsage } from "./types";

const answerSchema = z.object({ answer: z.string().min(1) });

const SYSTEM = `Tu aides un enseignant en informatique à répondre à la question d'un étudiant, EN FRANÇAIS (vouvoiement, ton chaleureux et direct).
Écris un brouillon de réponse en Markdown, fondé UNIQUEMENT sur le contenu de la leçon fourni ; cite la section ou la notion de la leçon concernée. Si le contenu ne permet pas de répondre avec certitude, dis-le et propose une piste. Reste concis (moins de 200 mots), avec un exemple de code si c'est utile. N'invente rien.`;

const STOP = new Set(["comment", "pourquoi", "quand", "quel", "quelle", "quels", "quelles", "dans", "pour", "avec", "sans", "est-ce", "peut", "faire", "cette", "comme", "mais", "plus", "tout", "tous", "très", "bonjour", "merci"]);
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Mode démonstration : extrait les passages de la leçon qui recoupent les mots de la question. */
export function offlineDraft(question: { title: string; body: string }, lessons: readonly SourceLesson[]): string {
  const words = Array.from(new Set(fold(`${question.title} ${question.body}`).split(/[^a-z0-9_]+/).filter((w) => w.length >= 4 && !STOP.has(w))));
  type Hit = { lesson: string; text: string; score: number };
  const hits: Hit[] = [];
  for (const l of lessons) {
    const paragraphs = blocksToText(l.blocks)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length > 40 && !p.startsWith("```"));
    for (const p of paragraphs) {
      const f = fold(p);
      const score = words.reduce((n, w) => n + (f.includes(w) ? 1 : 0), 0);
      if (score > 0) hits.push({ lesson: l.title, text: p, score });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  const top = hits.slice(0, 2);
  if (top.length === 0) {
    return "Bonjour,\n\nMerci pour votre question. \n\n*(Brouillon sans IA : aucun passage de la leçon ne recoupe votre question, rédigez la réponse ici.)*";
  }
  const excerpts = top.map((h) => `Dans la leçon « ${h.lesson} » :\n\n${h.text
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n")}`);
  return `Bonjour,\n\nMerci pour votre question. Voici ce que dit le cours à ce sujet.\n\n${excerpts.join("\n\n")}\n\n*(Brouillon fabriqué sans IA à partir de la leçon : reformulez et complétez avant d'envoyer.)*`;
}

export async function draftAnswer(opts: {
  question: { title: string; body: string };
  lessons: SourceLesson[];
  provider: ProviderInfo;
}): Promise<{ answer: string; usage: TokenUsage }> {
  if (!opts.provider.real) return { answer: offlineDraft(opts.question, opts.lessons), usage: { inputTokens: 0, outputTokens: 0 } };
  const res = await generateObject({
    provider: opts.provider,
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Question de l'étudiant :\nTitre : ${opts.question.title}\n${opts.question.body.slice(0, 4000)}\n\nCONTENU DE LA LEÇON :\n${lessonsToPrompt(opts.lessons, 14_000)}\n\nRéponds par {"answer": "<réponse en Markdown>"}.`,
      },
    ],
    schema: answerSchema,
    maxTokens: 1500,
  });
  return { answer: res.object.answer.trim(), usage: res.usage };
}
