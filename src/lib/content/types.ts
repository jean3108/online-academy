/**
 * Types du pipeline de contenu (content/ → base de données).
 * Format des fichiers : docs/CONTENT_FORMAT.md.
 */
import type { Block } from "@/lib/blocks/types";
import type { QuizQuestion, QuizSettings } from "@/lib/quiz/types";
import type { ThemeTokens } from "@/lib/theme/types";

/** À incrémenter quand le parseur change la forme des données importées : force la ré-importation de tous les cours. */
export const PIPELINE_VERSION = 1;

export type IssueLevel = "error" | "warning";

/** Problème détecté dans un fichier de contenu. `line` est 1-indexée quand elle est connue. */
export interface ContentIssue {
  level: IssueLevel;
  /** Chemin d'affichage du fichier (relatif à la racine du dépôt quand c'est possible). */
  file: string;
  line?: number;
  message: string;
  /** Identifiant stable de la règle (ex. `quiz.single.correct`, `yaml.syntax`). */
  code: string;
}

export type QuizKind = "practice" | "graded" | "final";

/** Quiz décrit directement dans une leçon (matérialisé dans la table `quizzes` à l'import). */
export interface InlineQuiz {
  title: string;
  description?: string;
  kind: QuizKind;
  settings: QuizSettings;
  questions: QuizQuestion[];
}

export interface InlineQuizBlock {
  type: "quiz";
  id: string;
  quiz: InlineQuiz;
}

/** Bloc de leçon tel que produit par le parseur : identique au contrat, sauf les quiz qui sont « inline ». */
export type ContentBlock = Exclude<Block, { type: "quiz" }> | InlineQuizBlock;

export type LessonKind = "lesson" | "quiz" | "exercise" | "project";

export interface LessonMeta {
  title: string;
  summary?: string;
  /** Durée estimée en minutes. */
  duration?: number;
  kind: LessonKind;
  preview: boolean;
  status: "draft" | "published";
}

export interface ParsedLesson {
  meta: LessonMeta;
  blocks: ContentBlock[];
}

export interface ParseLessonResult {
  /** `null` si le front matter est absent ou invalide. */
  meta: LessonMeta | null;
  blocks: ContentBlock[];
  issues: ContentIssue[];
}

export interface LoadedLesson {
  /** Slug de la leçon = nom de fichier sans préfixe numérique ni extension. */
  slug: string;
  /** Nom de fichier sans extension (ex. `01-introduction`). */
  fileName: string;
  /** Chemin d'affichage. */
  file: string;
  meta: LessonMeta;
  blocks: ContentBlock[];
}

export interface CourseFaq {
  q: string;
  a: string;
  /** Slug d'une leçon du cours à laquelle rattacher la question (optionnel). */
  lesson?: string;
}

export interface CourseData {
  title: string;
  subtitle?: string;
  description?: string;
  level: "debutant" | "intermediaire" | "avance";
  durationHours?: number;
  category?: string;
  emoji?: string;
  coverUrl?: string;
  tags: string[];
  objectives: string[];
  prerequisites: string[];
  status: "draft" | "published";
  authorEmail?: string;
  modules: { title: string; description?: string; lessons: string[] }[];
  faq: CourseFaq[];
}

export interface LoadedModule {
  title: string;
  description?: string;
  lessons: LoadedLesson[];
}

export interface LoadedCourse {
  slug: string;
  /** Chemin d'affichage de course.yaml. */
  file: string;
  /** Répertoire absolu du cours. */
  dir: string;
  /** `null` si course.yaml est absent ou invalide. */
  data: CourseData | null;
  modules: LoadedModule[];
  /** Fichiers présents dans lessons/ mais référencés par aucun module (noms sans extension). */
  orphanLessons: string[];
  /** Empreinte du contenu source (course.yaml + leçons référencées + version du pipeline). */
  hash: string;
  /** Problèmes bloquants ou non détectés au chargement (schémas, YAML, leçons manquantes…). */
  issues: ContentIssue[];
}

export interface SchoolData {
  name: string;
  shortName?: string;
  kind?: string;
  sector?: string;
  city?: string;
  website?: string;
  tagline?: string;
  description?: string;
  logoUrl?: string;
  researchRef?: string;
  isPublic: boolean;
  theme?: ThemeTokens;
}

export interface LoadedSchool {
  slug: string;
  file: string;
  data: SchoolData | null;
  hash: string;
  issues: ContentIssue[];
}

export interface ProgramCourseRef {
  course: string;
  label?: string;
  required: boolean;
  note?: string;
}

export interface ProgramData {
  title: string;
  subtitle?: string;
  description?: string;
  level?: "debutant" | "intermediaire" | "avance";
  officialTitle?: string;
  school?: string;
  emoji?: string;
  coverUrl?: string;
  durationHours?: number;
  outcomes: string[];
  tags: string[];
  status: "draft" | "published" | "archived";
  groups: { label: string; courses: ProgramCourseRef[] }[];
}

export interface LoadedProgram {
  slug: string;
  file: string;
  data: ProgramData | null;
  hash: string;
  issues: ContentIssue[];
  /** Position (ligne) de chaque référence de cours, pour les messages d'erreur : `groups[i].courses[j]`. */
  refLines: Record<string, number | undefined>;
}

export interface LoadedContent {
  /** Racine absolue du contenu (dossier `content/`). */
  root: string;
  schools: LoadedSchool[];
  programs: LoadedProgram[];
  courses: LoadedCourse[];
  /** Problèmes qui ne concernent pas un élément précis (dossier manquant, fichier inattendu…). */
  issues: ContentIssue[];
}

export class ContentParseError extends Error {
  readonly issues: ContentIssue[];
  constructor(issues: ContentIssue[]) {
    const errors = issues.filter((i) => i.level === "error");
    super(errors.map(formatIssue).join("\n") || "Contenu invalide");
    this.name = "ContentParseError";
    this.issues = issues;
  }
}

/** `fichier:ligne — message` */
export function formatIssue(issue: ContentIssue): string {
  return `${issue.file}${issue.line ? `:${issue.line}` : ""} — ${issue.message}`;
}

export function hasErrors(issues: ContentIssue[]): boolean {
  return issues.some((i) => i.level === "error");
}
