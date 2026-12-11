import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RatingStarsProps {
  rating: number | null | undefined;
  count?: number;
  /** Affiche la note chiffrée et le nombre d'avis à côté des étoiles. */
  showValue?: boolean;
  className?: string;
}

/** Étoiles de notation (lecture seule). Sans avis : mention « Pas encore d'avis ». */
export function RatingStars({ rating, count = 0, showValue = true, className }: RatingStarsProps) {
  if (rating == null || count === 0) {
    return <span className={cn("text-sm text-muted", className)}>Pas encore d&apos;avis</span>;
  }
  const value = Math.max(0, Math.min(5, rating));
  const label = `Note de ${value.toFixed(1).replace(".", ",")} sur 5, ${count} avis`;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm", className)} role="img" aria-label={label}>
      <span aria-hidden="true" className="inline-flex">
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.max(0, Math.min(1, value - i));
          return (
            <span key={i} className="relative inline-block size-4">
              <Star className="absolute inset-0 size-4 text-border-strong" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className="size-4 fill-warning text-warning" />
              </span>
            </span>
          );
        })}
      </span>
      {showValue ? (
        <span aria-hidden="true" className="text-muted">
          <span className="font-semibold text-fg">{value.toFixed(1).replace(".", ",")}</span> ({count})
        </span>
      ) : null}
    </span>
  );
}
