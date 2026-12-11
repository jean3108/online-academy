import { BookOpen, Check, Code2, Flame, GraduationCap, Layers, MessageCircle, NotebookPen, Sparkles, Star, Target, Trophy, type LucideIcon } from "lucide-react";
import type { BadgeDef } from "@/lib/gamification/badges";
import { cn } from "@/lib/utils";

const ICONS: Record<BadgeDef["icon"], LucideIcon> = {
  sparkles: Sparkles,
  flame: Flame,
  target: Target,
  code: Code2,
  graduation: GraduationCap,
  message: MessageCircle,
  check: Check,
  notebook: NotebookPen,
  layers: Layers,
  star: Star,
  trophy: Trophy,
  book: BookOpen,
};

export function BadgeIcon({ icon, earned = true, className }: { icon: BadgeDef["icon"]; earned?: boolean; className?: string }) {
  const Icon = ICONS[icon];
  return (
    <span aria-hidden="true" className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", earned ? "bg-accent-soft text-fg" : "bg-subtle text-faint", className)}>
      <Icon className="size-6" />
    </span>
  );
}
