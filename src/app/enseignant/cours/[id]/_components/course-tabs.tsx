"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "", label: "Informations", exact: true },
  { href: "/programme", label: "Programme" },
  { href: "/faq", label: "FAQ" },
  { href: "/etudiants", label: "Étudiants" },
  { href: "/statistiques", label: "Statistiques" },
  { href: "/annonces", label: "Annonces" },
  { href: "/devoirs", label: "Devoirs" },
  { href: "/parametres", label: "Paramètres" },
];

export function CourseTabs({ courseId }: { courseId: string }) {
  const pathname = usePathname();
  const base = `/enseignant/cours/${courseId}`;
  return (
    <nav aria-label="Sections du cours" className="-mx-1 overflow-x-auto border-b border-border">
      <ul className="flex min-w-max gap-1 px-1">
        {TABS.map((t) => {
          const href = base + t.href;
          // L'éditeur de leçon et le quiz appartiennent à l'onglet Programme.
          const active = t.exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`) || (t.href === "/programme" && (pathname.startsWith(`${base}/lecons`) || pathname.startsWith(`${base}/quiz`)));
          return (
            <li key={t.href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex h-11 items-center border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                  active ? "border-primary text-fg" : "border-transparent text-muted hover:text-fg",
                )}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
