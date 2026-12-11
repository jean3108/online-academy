import { getProviderInfo } from "@/lib/ai/providers";
import { getAiSettings, getQuota } from "@/lib/ai/usage";
import { getCurrentUser } from "@/lib/auth";
import { AiTutorPanel } from "./ai-tutor-panel";

/**
 * Tuteur IA ancré sur une leçon. Composant serveur : ne rend RIEN si aucun vrai fournisseur d'IA n'est configuré,
 * si le tuteur est désactivé ou si le visiteur n'est pas connecté.
 *
 * Usage : `<AiTutor courseId={course.id} lessonId={lesson.id} />` (après vérification de l'accès à la leçon).
 */
export async function AiTutor({ courseId, lessonId, className }: { courseId: string; lessonId: string; className?: string }) {
  const provider = getProviderInfo();
  if (!provider.real) return null;
  const user = await getCurrentUser();
  if (!user) return null;
  const [settings, quota] = await Promise.all([getAiSettings(), getQuota(user)]);
  if (!settings.tutorEnabled) return null;
  return <AiTutorPanel courseId={courseId} lessonId={lessonId} remaining={quota.remaining} className={className} />;
}
