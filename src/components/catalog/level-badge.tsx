import { Badge } from "@/components/ui/badge";
import type { Level } from "@/db/schema";
import { LEVEL_LABELS } from "@/lib/catalog/types";

const VARIANT = { debutant: "success", intermediaire: "warning", avance: "danger" } as const;

export function LevelBadge({ level, className }: { level: Level | null | undefined; className?: string }) {
  if (!level) return null;
  return (
    <Badge variant={VARIANT[level]} className={className}>
      {LEVEL_LABELS[level]}
    </Badge>
  );
}
