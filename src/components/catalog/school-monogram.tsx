import { cn, initials } from "@/lib/utils";

const SIZES = { sm: "size-10 text-sm", md: "size-14 text-lg", lg: "size-20 text-3xl" } as const;

/** Monogramme généré à partir du nom (jamais le logo officiel d'un établissement réel). */
export function SchoolMonogram({ name, size = "md", className }: { name: string; size?: keyof typeof SIZES; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-lg bg-primary font-display font-bold text-primary-fg", SIZES[size], className)}
    >
      {initials(name).slice(0, 2)}
    </span>
  );
}
