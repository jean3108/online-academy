import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugField = z
  .string()
  .trim()
  .min(2, "L'identifiant d'URL doit contenir au moins 2 caractères.")
  .max(80, "L'identifiant d'URL est trop long (80 caractères maximum).")
  .regex(SLUG_PATTERN, "Utilisez uniquement des lettres minuscules, des chiffres et des tirets.");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Texte trop long (${max} caractères maximum).`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null);

const stringList = (maxItems: number, maxLen: number) =>
  z
    .array(z.string().trim().min(1).max(maxLen, `Élément trop long (${maxLen} caractères maximum).`))
    .max(maxItems, `Trop d'éléments (${maxItems} maximum).`)
    .default([]);

export const levelField = z.enum(["debutant", "intermediaire", "avance"], { message: "Niveau invalide." });

export const courseInfoSchema = z.object({
  title: z.string().trim().min(3, "Le titre doit contenir au moins 3 caractères.").max(120, "Le titre est trop long (120 caractères maximum)."),
  slug: slugField,
  subtitle: optionalText(200),
  description: optionalText(20_000),
  level: levelField,
  durationHours: z
    .number()
    .min(0, "La durée doit être positive.")
    .max(2000, "Durée trop élevée.")
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  category: optionalText(60),
  emoji: optionalText(8),
  tags: stringList(20, 40),
  objectives: stringList(30, 300),
  prerequisites: stringList(30, 300),
});
export type CourseInfoInput = z.input<typeof courseInfoSchema>;

export const lessonKindField = z.enum(["lesson", "quiz", "exercise", "project"], { message: "Type de leçon invalide." });
export const LESSON_KIND_LABELS = { lesson: "Leçon", quiz: "Quiz", exercise: "Exercice", project: "Projet" } as const;

export const lessonMetaSchema = z.object({
  title: z.string().trim().min(2, "Le titre de la leçon est trop court.").max(160, "Le titre est trop long (160 caractères maximum)."),
  slug: slugField,
  summary: optionalText(500),
  kind: lessonKindField,
  durationMinutes: z
    .number()
    .int("La durée doit être un nombre entier de minutes.")
    .min(0)
    .max(1000)
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  isPreview: z.boolean(),
  status: z.enum(["draft", "published"]),
});
export type LessonMetaInput = z.input<typeof lessonMetaSchema>;

export const faqSchema = z.object({
  question: z.string().trim().min(3, "La question est trop courte.").max(300, "La question est trop longue (300 caractères maximum)."),
  answer: z.string().trim().min(2, "La réponse est obligatoire.").max(10_000, "La réponse est trop longue."),
  lessonId: z.string().nullable().optional(),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3, "Le titre est trop court.").max(150, "Le titre est trop long."),
  body: z.string().trim().min(3, "Le message est trop court.").max(5000, "Le message est trop long (5000 caractères maximum)."),
});

export const assignmentSchema = z.object({
  title: z.string().trim().min(3, "Le titre est trop court.").max(150, "Le titre est trop long."),
  instructions: z.string().trim().min(3, "La consigne est obligatoire.").max(20_000, "La consigne est trop longue."),
  maxScore: z.number().int("Le barème doit être un entier.").min(1, "Le barème doit être d'au moins 1.").max(1000),
  dueAt: z.string().nullable().optional(),
  lessonId: z.string().nullable().optional(),
  cohortId: z.string().nullable().optional(),
});

export const programSchema = z.object({
  title: z.string().trim().min(3, "Le titre doit contenir au moins 3 caractères.").max(150),
  slug: slugField,
  subtitle: optionalText(200),
  description: optionalText(20_000),
  level: levelField.nullable().optional().transform((v) => v ?? null),
  officialTitle: optionalText(200),
  durationHours: z
    .number()
    .int("La durée doit être un nombre entier d'heures.")
    .min(0)
    .max(20_000)
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  emoji: optionalText(8),
  schoolId: z.string().nullable().optional().transform((v) => v || null),
  outcomes: stringList(30, 300),
  tags: stringList(20, 40),
});

export const programItemsSchema = z
  .array(
    z.object({
      courseId: z.string().min(1),
      groupLabel: optionalText(80),
      labelOverride: optionalText(200),
      isRequired: z.boolean().default(true),
      note: optionalText(300),
    }),
  )
  .max(200, "Un parcours ne peut pas contenir plus de 200 cours.");

export const cohortSchema = z.object({
  name: z.string().trim().min(3, "Le nom doit contenir au moins 3 caractères.").max(120),
  description: optionalText(2000),
  schoolId: z.string().nullable().optional().transform((v) => v || null),
  programId: z.string().nullable().optional().transform((v) => v || null),
  startsAt: z.string().nullable().optional(),
  endsAt: z.string().nullable().optional(),
});

/** Convertit une valeur de champ `datetime-local` / `date` en Date (ou null). */
export function parseDateInput(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}
