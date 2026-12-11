/**
 * Schémas zod des fichiers de contenu (course.yaml, programmes, écoles, front matter de leçon).
 *
 * Le YAML est lu en mode « failsafe » (tout est chaîne) : les champs numériques et booléens passent donc
 * par `num()` / `bool()` qui acceptent aussi bien une vraie valeur qu'une chaîne `"12"` / `"true"`.
 * Imports relatifs volontaires (pas d'alias `@/`) pour que ces fichiers restent utilisables par vitest et tsx.
 */
import { z } from "zod";
import { COLOR_TOKENS, FONT_TOKENS, SHAPE_TOKENS } from "../theme/types";

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Nombre : accepte `12`, `"12"`, `"1.5"` ; refuse `"1,5"` avec un message explicite. */
export const num = (inner: z.ZodNumber = z.number()) =>
  z.preprocess((v) => (typeof v === "string" && /^\s*-?\d+(\.\d+)?\s*$/.test(v) ? Number(v) : v), inner);

/** Booléen : accepte `true`/`false` (booléen ou chaîne). */
export const bool = () =>
  z.preprocess((v) => (v === "true" ? true : v === "false" ? false : v), z.boolean());

const nonEmpty = z.string().trim().min(1, "ne peut pas être vide");
const optText = z.string().optional();
/** Liste de chaînes ; une chaîne seule est acceptée comme liste d'un élément. */
const strList = z.preprocess((v) => (typeof v === "string" ? [v] : v), z.array(z.string()));

export const levelSchema = z.enum(["debutant", "intermediaire", "avance"]);

/* ---------------------------------- Thème ---------------------------------- */

const COLOR_RE = /^(#[0-9a-fA-F]{3,8}|(?:rgb|rgba|hsl|hsla|oklch|oklab|color-mix)\([^;{}<>]*\))$/;

const colorEntries = Object.fromEntries(COLOR_TOKENS.map((t) => [t, z.string().regex(COLOR_RE, "couleur invalide (ex. #1d4ed8)").optional()]));
const shapeEntries = Object.fromEntries(SHAPE_TOKENS.map((t) => [t, z.string().regex(/^[^;{}<>]+$/, "valeur CSS invalide").optional()]));
const fontEntries = Object.fromEntries(FONT_TOKENS.map((t) => [t, z.string().regex(/^[^;{}<>]+$/, "valeur CSS invalide").optional()]));

const tokenMap = z.strictObject({ ...colorEntries, ...shapeEntries, ...fontEntries });

export const themeSchema = z.strictObject({
  preset: z.string().optional(),
  light: tokenMap.optional(),
  dark: tokenMap.optional(),
  googleFonts: strList.optional(),
});

/* ---------------------------------- École ---------------------------------- */

export const schoolSchema = z.strictObject({
  name: nonEmpty,
  shortName: optText,
  kind: optText,
  sector: optText,
  city: optText,
  website: optText,
  tagline: optText,
  description: optText,
  logoUrl: optText,
  researchRef: optText,
  isPublic: bool().default(true),
  theme: themeSchema.optional(),
});

/* --------------------------------- Parcours -------------------------------- */

const programCourseSchema = z.strictObject({
  course: nonEmpty,
  label: optText,
  required: bool().default(true),
  note: optText,
});

export const programSchema = z.strictObject({
  title: nonEmpty,
  subtitle: optText,
  description: optText,
  level: levelSchema.optional(),
  officialTitle: optText,
  school: optText,
  emoji: optText,
  coverUrl: optText,
  durationHours: num().optional(),
  outcomes: strList.default([]),
  tags: strList.default([]),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  groups: z.array(z.strictObject({ label: nonEmpty, courses: z.array(programCourseSchema) })).min(1, "au moins un groupe est requis"),
});

/* ----------------------------------- Cours --------------------------------- */

export const courseSchema = z.strictObject({
  title: nonEmpty,
  subtitle: optText,
  description: optText,
  level: levelSchema.default("debutant"),
  durationHours: num().optional(),
  category: optText,
  emoji: optText,
  coverUrl: optText,
  tags: strList.default([]),
  objectives: strList.default([]),
  prerequisites: strList.default([]),
  status: z.enum(["draft", "published"]).default("published"),
  authorEmail: optText,
  modules: z
    .array(z.strictObject({ title: nonEmpty, description: optText, lessons: z.array(nonEmpty).default([]) }))
    .min(1, "au moins un module est requis"),
  faq: z.array(z.strictObject({ q: nonEmpty, a: nonEmpty, lesson: optText })).default([]),
});

/* ---------------------------------- Leçon ---------------------------------- */

export const lessonMetaSchema = z.strictObject({
  title: nonEmpty,
  summary: optText,
  duration: num(z.number().positive("doit être positif")).optional(),
  kind: z.enum(["lesson", "quiz", "exercise", "project"]).default("lesson"),
  preview: bool().default(false),
  status: z.enum(["draft", "published"]).default("published"),
});
