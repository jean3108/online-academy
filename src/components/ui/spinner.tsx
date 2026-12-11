import { cn } from "@/lib/utils";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  /** Texte lu par les lecteurs d'écran. */
  label?: string;
}

const sizes = { sm: "size-4 border-2", md: "size-6 border-2", lg: "size-9 border-[3px]" };

export function Spinner({ size = "md", label = "Chargement…", className, ...props }: SpinnerProps) {
  return (
    <span role="status" className={cn("inline-flex items-center", className)} {...props}>
      <span
        aria-hidden="true"
        className={cn("inline-block animate-[oa-spin_0.7s_linear_infinite] rounded-full border-current border-t-transparent", sizes[size])}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
