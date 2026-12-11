"use client";
/**
 * Cadre du lecteur de leçon : barre supérieure, plan du cours repliable, raccourcis clavier (← →)
 * et battement de présence (temps passé) toutes les 30 s tant que l'onglet est visible.
 */
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Check, CircleDot, ClipboardCheck, Code2, Menu, PanelLeftClose, PanelLeftOpen, PlayCircle, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { heartbeatAction } from "@/lib/learning/learner-actions";
import { cn, formatDuration } from "@/lib/utils";

export interface ReaderLesson {
  id: string;
  slug: string;
  title: string;
  kind: "lesson" | "quiz" | "exercise" | "project";
  durationMinutes: number | null;
  completed: boolean;
  draft: boolean;
}
export interface ReaderModule {
  id: string;
  title: string;
  lessons: ReaderLesson[];
}

const KIND_ICON = { lesson: PlayCircle, quiz: ClipboardCheck, exercise: Code2, project: CircleDot } as const;
const KIND_LABEL = { lesson: "Leçon", quiz: "Quiz", exercise: "Exercice", project: "Projet" } as const;
const STORAGE_KEY = "oa_reader_sidebar";

export interface ReaderShellProps {
  courseSlug: string;
  courseTitle: string;
  modules: ReaderModule[];
  currentLessonId: string;
  progressPct: number;
  tracking: boolean;
  prevHref: string | null;
  nextHref: string | null;
  sidebarFooter?: React.ReactNode;
  children: React.ReactNode;
}

export function ReaderShell({ courseSlug, courseTitle, modules, currentLessonId, progressPct, tracking, prevHref, nextHref, sidebarFooter, children }: ReaderShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(true);
  const [mobile, setMobile] = React.useState(false);
  const asideId = React.useId();

  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => {
      setMobile(mq.matches);
      setOpen(mq.matches ? false : localStorage.getItem(STORAGE_KEY) !== "closed");
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Ferme le plan sur mobile après une navigation.
  React.useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) setOpen(false);
  }, [pathname]);

  const toggle = () =>
    setOpen((o) => {
      if (!mobile) localStorage.setItem(STORAGE_KEY, o ? "closed" : "open");
      return !o;
    });

  // Raccourcis clavier ← → (désactivés dans les champs, éditeurs de code et boîtes de dialogue).
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable='true'], .cm-editor, [role='dialog'], [role='slider'], [role='radio'], summary") || t.isContentEditable)) return;
      if (e.key === "ArrowLeft" && prevHref) router.push(prevHref);
      else if (e.key === "ArrowRight" && nextHref) router.push(nextHref);
      else if (e.key === "Escape" && mobile) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevHref, nextHref, router, mobile]);

  // Suivi du temps passé.
  React.useEffect(() => {
    if (!tracking) return;
    void heartbeatAction(currentLessonId, 0).catch(() => undefined);
    let last = Date.now();
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") {
        last = Date.now();
        return;
      }
      const seconds = Math.min(60, Math.round((Date.now() - last) / 1000));
      last = Date.now();
      void heartbeatAction(currentLessonId, seconds).catch(() => undefined);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [currentLessonId, tracking]);

  return (
    <div className="flex h-dvh flex-col bg-bg text-fg">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface px-3 sm:px-4">
        <Button variant="ghost" size="icon" onClick={toggle} aria-expanded={open} aria-controls={asideId} aria-label={open ? "Masquer le plan du cours" : "Afficher le plan du cours"}>
          {mobile ? open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" /> : open ? <PanelLeftClose aria-hidden="true" className="size-5" /> : <PanelLeftOpen aria-hidden="true" className="size-5" />}
        </Button>
        <Link href="/mes-cours" className="hidden items-center gap-1 rounded-md px-2 py-1 text-sm text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring sm:inline-flex">
          <ArrowLeft aria-hidden="true" className="size-4" /> Mes cours
        </Link>
        <p className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">
          <Link href={`/cours/${courseSlug}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            {courseTitle}
          </Link>
        </p>
        {tracking ? (
          <div className="hidden w-40 items-center gap-2 md:flex">
            <Progress value={progressPct} size="sm" label="Progression dans le cours" />
            <span className="text-xs tabular-nums text-muted">{progressPct} %</span>
          </div>
        ) : null}
        <ThemeToggle />
      </header>

      <div className="relative flex min-h-0 flex-1">
        {mobile && open ? <button type="button" aria-label="Fermer le plan du cours" className="absolute inset-0 z-20 bg-fg/40" onClick={() => setOpen(false)} /> : null}
        <aside
          id={asideId}
          aria-label="Plan du cours"
          hidden={!open}
          className={cn("z-30 w-80 max-w-[85vw] shrink-0 overflow-y-auto border-r border-border bg-surface", mobile && "absolute inset-y-0 left-0 shadow-lg")}
        >
          <nav className="px-3 py-4">
            <div className="mb-4 space-y-1 px-2 md:hidden">
              <Progress value={progressPct} size="sm" label="Progression dans le cours" />
              <p className="text-xs text-muted">{progressPct} % terminé</p>
            </div>
            <ol className="space-y-5">
              {modules.map((m, mi) => (
                <li key={m.id}>
                  <h2 className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                    Module {mi + 1} · {m.title}
                  </h2>
                  <ul className="space-y-0.5">
                    {m.lessons.map((l) => {
                      const current = l.id === currentLessonId;
                      const Icon = KIND_ICON[l.kind];
                      return (
                        <li key={l.id}>
                          <Link
                            href={`/apprendre/${courseSlug}/${l.slug}`}
                            aria-current={current ? "page" : undefined}
                            className={cn("flex items-start gap-2 rounded-md px-2 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring", current ? "bg-primary-soft font-medium" : "hover:bg-subtle")}
                          >
                            <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full", l.completed ? "bg-success text-surface" : "border border-border-strong text-muted")}>
                              {l.completed ? <Check aria-hidden="true" className="size-3.5" /> : <Icon aria-hidden="true" className="size-3" />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block">
                                {l.title}
                                {l.completed ? <span className="sr-only"> (terminée)</span> : null}
                                {l.draft ? <span className="ml-1 text-xs text-warning">(brouillon)</span> : null}
                              </span>
                              <span className="block text-xs text-muted">
                                {KIND_LABEL[l.kind]}
                                {l.durationMinutes ? ` · ${formatDuration(l.durationMinutes)}` : ""}
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ol>
            {sidebarFooter ? <div className="mt-6 border-t border-border px-2 pt-4">{sidebarFooter}</div> : null}
          </nav>
        </aside>
        <main id="contenu" className="min-w-0 flex-1 overflow-y-auto" tabIndex={-1}>
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
