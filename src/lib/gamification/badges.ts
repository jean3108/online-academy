/** Catalogue des badges (données pures, importables côté client). */

export interface BadgeStats {
  lessonsCompleted: number;
  streak: number;
  quizzesPassed: number;
  perfectQuizzes: number;
  exercisesSolved: number;
  coursesCompleted: number;
  questionsAsked: number;
  answersAccepted: number;
  notesCount: number;
  flashcardsReviewed: number;
  reviewsCount: number;
  xp: number;
}

export interface BadgeDef {
  key: string;
  title: string;
  description: string;
  /** Nom d'icône lucide (voir `badge-icon.tsx`). */
  icon: "sparkles" | "flame" | "target" | "code" | "graduation" | "message" | "check" | "notebook" | "layers" | "star" | "trophy" | "book";
  test: (s: BadgeStats) => boolean;
}

export const BADGES: BadgeDef[] = [
  { key: "first_lesson", title: "Premier pas", description: "Terminer votre première leçon.", icon: "sparkles", test: (s) => s.lessonsCompleted >= 1 },
  { key: "lessons_10", title: "En route", description: "Terminer 10 leçons.", icon: "book", test: (s) => s.lessonsCompleted >= 10 },
  { key: "lessons_50", title: "Bûcheur", description: "Terminer 50 leçons.", icon: "book", test: (s) => s.lessonsCompleted >= 50 },
  { key: "streak_3", title: "Série de 3 jours", description: "Apprendre 3 jours de suite.", icon: "flame", test: (s) => s.streak >= 3 },
  { key: "streak_7", title: "Une semaine d'affilée", description: "Apprendre 7 jours de suite.", icon: "flame", test: (s) => s.streak >= 7 },
  { key: "streak_30", title: "Régularité d'acier", description: "Apprendre 30 jours de suite.", icon: "flame", test: (s) => s.streak >= 30 },
  { key: "perfect_quiz", title: "Sans faute", description: "Obtenir 100 % à un quiz.", icon: "target", test: (s) => s.perfectQuizzes >= 1 },
  { key: "quizzes_10", title: "Champion des quiz", description: "Réussir 10 quiz.", icon: "check", test: (s) => s.quizzesPassed >= 10 },
  { key: "exercises_10", title: "Mains dans le code", description: "Résoudre 10 exercices.", icon: "code", test: (s) => s.exercisesSolved >= 10 },
  { key: "first_course", title: "Diplômé du jour", description: "Terminer un premier cours.", icon: "graduation", test: (s) => s.coursesCompleted >= 1 },
  { key: "first_question", title: "Curieux", description: "Poser votre première question.", icon: "message", test: (s) => s.questionsAsked >= 1 },
  { key: "answer_accepted", title: "Coup de pouce", description: "Voir une de vos réponses acceptée.", icon: "trophy", test: (s) => s.answersAccepted >= 1 },
  { key: "first_note", title: "Prise de notes", description: "Écrire votre première note.", icon: "notebook", test: (s) => s.notesCount >= 1 },
  { key: "flashcards_50", title: "Mémoire d'éléphant", description: "Réviser 50 cartes mémoire.", icon: "layers", test: (s) => s.flashcardsReviewed >= 50 },
  { key: "first_review", title: "Avis éclairé", description: "Donner votre avis sur un cours.", icon: "star", test: (s) => s.reviewsCount >= 1 },
  { key: "xp_1000", title: "Mille XP", description: "Cumuler 1 000 XP.", icon: "trophy", test: (s) => s.xp >= 1000 },
];

export const BADGE_BY_KEY: Record<string, BadgeDef> = Object.fromEntries(BADGES.map((b) => [b.key, b]));
