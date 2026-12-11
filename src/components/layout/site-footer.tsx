import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Apprendre",
    links: [
      { label: "Parcours", href: "/parcours" },
      { label: "Cours", href: "/cours" },
      { label: "Écoles partenaires", href: "/ecoles" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Mon compte",
    links: [
      { label: "Connexion", href: "/connexion" },
      { label: "Inscription", href: "/inscription" },
      { label: "Mot de passe oublié", href: "/mot-de-passe-oublie" },
    ],
  },
  {
    title: "Informations",
    links: [
      { label: "Mentions légales", href: "/mentions-legales" },
      { label: "Confidentialité", href: "/confidentialite" },
      { label: "Conditions d'utilisation", href: "/conditions" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-subtle">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted">Apprenez l&apos;informatique à votre rythme : parcours guidés, cours interactifs, quiz et exercices de code.</p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-3 font-display text-sm font-semibold">{col.title}</h2>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="rounded-sm text-sm text-muted hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted sm:px-6">© {new Date().getFullYear()} Online Academy. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
