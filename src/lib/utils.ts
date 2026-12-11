import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Fusionne des classes conditionnelles et résout les conflits Tailwind (la dernière l'emporte). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Initiales (1 à 2 lettres) d'un nom, pour les avatars de repli. */
export function initials(name: string | null | undefined): string {
  const parts = (name ?? "")
    .trim()
    .split(/[\s\-_.@]+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const first = Array.from(parts[0])[0] ?? "";
  const last = parts.length > 1 ? (Array.from(parts[parts.length - 1])[0] ?? "") : "";
  return (first + last).toLocaleUpperCase("fr-FR");
}

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});
const numberFormatter = new Intl.NumberFormat("fr-FR");

/** « 10 décembre 2026 » */
export function formatDate(date: Date | number | string): string {
  return dateFormatter.format(new Date(date));
}

/** « 10 décembre 2026 à 14:05 » */
export function formatDateTime(date: Date | number | string): string {
  return dateTimeFormatter.format(new Date(date));
}

/** « 12 345 » (séparateurs français). */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Durée lisible à partir d'un nombre de minutes : « 45 min », « 2 h », « 2 h 30 ». */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

/** Temps relatif en français : « à l'instant », « il y a 5 min », « il y a 3 j », sinon la date. */
export function formatRelative(date: Date | number | string, now: Date = new Date()): string {
  const d = new Date(date);
  const seconds = Math.round((now.getTime() - d.getTime()) / 1000);
  if (seconds < 0) return formatDate(d);
  if (seconds < 45) return "à l'instant";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `il y a ${days} j`;
  return formatDate(d);
}

/** Accord simple : `pluralize(3, "cours", "cours")`, `pluralize(1, "leçon")` → « 1 leçon ». */
export function pluralize(count: number, singular: string, plural?: string): string {
  const word = Math.abs(count) >= 2 ? (plural ?? `${singular}s`) : singular;
  return `${formatNumber(count)} ${word}`;
}

/**
 * Valide un chemin de redirection interne (`/cours`, `/apprendre/x?y=1`).
 * Renvoie `fallback` pour toute valeur absente, externe ou ambiguë (`//evil.com`, `/\evil`, schémas…).
 */
export function safeInternalPath(next: string | null | undefined, fallback = "/"): string {
  if (!next || typeof next !== "string") return fallback;
  if (next.length > 2048) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  // Caractères de contrôle, antislashs et espaces : refusés (contournements de parseurs d'URL).
  if (/[\u0000-\u001f\u007f\\\s]/.test(next)) return fallback;
  try {
    const url = new URL(next, "http://interne.invalid");
    if (url.origin !== "http://interne.invalid") return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
