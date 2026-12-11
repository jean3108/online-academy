"use client";
import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import type { QuizRenderData } from "@/lib/learning/types";
import { resolveFeedbackMode, resolvePassingScore, sanitizeQuestionsForClient } from "@/lib/quiz/grade";
import type { EditorQuiz } from "./types";

/** Aperçu étudiant jouable. La correction se fait côté serveur sur la version ENREGISTRÉE du quiz (mode aperçu : rien n'est conservé). */
export function PreviewPanel({ quizId, quiz, dirty, onSave, saving }: { quizId: string; quiz: EditorQuiz; dirty: boolean; onSave: () => void; saving: boolean }) {
  const data = React.useMemo<QuizRenderData>(() => {
    const feedback = resolveFeedbackMode(quiz.kind, quiz.settings);
    return {
      id: quizId,
      title: quiz.title || "Quiz sans titre",
      description: quiz.description || undefined,
      kind: quiz.kind,
      feedback,
      passingScore: resolvePassingScore(quiz.settings),
      maxAttempts: quiz.settings.maxAttempts,
      timeLimitMinutes: quiz.settings.timeLimitMinutes,
      shuffleQuestions: quiz.settings.shuffleQuestions === true,
      shuffleChoices: quiz.settings.shuffleChoices === true,
      questions: sanitizeQuestionsForClient(quiz.questions, { seed: `preview:${quizId}`, shuffleQuestions: quiz.settings.shuffleQuestions, shuffleChoices: quiz.settings.shuffleChoices }),
      answerKey: quiz.kind === "practice" && feedback === "immediate" ? quiz.questions : undefined,
      attempts: [],
    };
  }, [quizId, quiz]);

  if (quiz.questions.length === 0) return <Alert variant="info">Ajoutez des questions pour obtenir un aperçu.</Alert>;
  return (
    <div className="space-y-4">
      {dirty ? (
        <Alert variant="warning" title="Modifications non enregistrées">
          <p>La correction de l&apos;aperçu utilise la dernière version enregistrée du quiz.</p>
          <Button className="mt-2" size="sm" onClick={onSave} loading={saving}>
            Enregistrer pour mettre l&apos;aperçu à jour
          </Button>
        </Alert>
      ) : null}
      <p className="text-sm text-muted">Vous voyez le quiz comme un étudiant. Les tentatives d&apos;aperçu ne sont pas enregistrées.</p>
      <QuizPlayer key={`${dirty ? "d" : "s"}-${quiz.questions.map((q) => q.id).join(",")}`} quiz={data} context={{ mode: "preview" }} />
    </div>
  );
}
