import * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { PublishStatus, Role } from "@/db/schema";

export const ROLE_LABEL: Record<Role, string> = { student: "Étudiant", teacher: "Enseignant", admin: "Administrateur" };
export const STATUS_LABEL: Record<PublishStatus, string> = { draft: "Brouillon", published: "Publié", archived: "Archivé" };

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant={role === "admin" ? "accent" : role === "teacher" ? "primary" : "neutral"}>{ROLE_LABEL[role]}</Badge>;
}

export function StatusBadge({ status }: { status: PublishStatus }) {
  return <Badge variant={status === "published" ? "success" : status === "draft" ? "warning" : "neutral"}>{STATUS_LABEL[status]}</Badge>;
}

export function SourceBadge({ source, edited }: { source: "file" | "app"; edited?: boolean }) {
  if (source === "file") return <Badge variant={edited ? "warning" : "info"}>{edited ? "Fichier, modifié dans l'app" : "Fichier"}</Badge>;
  return <Badge variant="outline">Application</Badge>;
}

/** Formulaire de filtres (méthode GET) : l'état vit dans l'URL, donc partageable et paginable. */
export function FilterBar({ children, action }: { children: React.ReactNode; action: string }) {
  return (
    <form method="get" action={action} className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-3" role="search">
      {children}
    </form>
  );
}

export const filterControl =
  "h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function FilterField({ label, children, grow }: { label: string; children: React.ReactNode; grow?: boolean }) {
  return (
    <label className={`flex flex-col gap-1 text-xs font-medium text-muted ${grow ? "min-w-[12rem] flex-1" : ""}`}>
      {label}
      {children}
    </label>
  );
}

export function parsePage(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n >= 1 && n <= 10000 ? n : 1;
}

export function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Échappe les jokers LIKE d'une saisie de recherche. */
export function likePattern(term: string): string {
  return `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
