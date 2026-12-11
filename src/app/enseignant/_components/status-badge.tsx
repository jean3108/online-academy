import { Badge } from "@/components/ui/badge";
import type { PublishStatus } from "@/db/schema";

const LABELS: Record<PublishStatus, string> = { draft: "Brouillon", published: "Publié", archived: "Archivé" };
const VARIANTS = { draft: "warning", published: "success", archived: "neutral" } as const;

export function StatusBadge({ status }: { status: PublishStatus }) {
  return <Badge variant={VARIANTS[status]}>{LABELS[status]}</Badge>;
}
