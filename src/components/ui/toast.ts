"use client";

export type ToastKind = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
  duration: number;
}

export interface ToastOptions {
  description?: string;
  /** Durée d'affichage en ms (défaut 5000 ; 8000 pour les erreurs). `0` = jusqu'à fermeture manuelle. */
  duration?: number;
}

type Listener = () => void;
let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l());

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export const getToasts = (): ToastItem[] => items;
const EMPTY: ToastItem[] = [];
export const getServerToasts = (): ToastItem[] => EMPTY;

export function dismissToast(id: number): void {
  items = items.filter((t) => t.id !== id);
  emit();
}

function push(kind: ToastKind, title: string, options: ToastOptions = {}): number {
  const id = nextId++;
  items = [...items, { id, kind, title, description: options.description, duration: options.duration ?? (kind === "error" ? 8000 : 5000) }].slice(-5);
  emit();
  return id;
}

/** Notification éphémère (à appeler côté client uniquement) : `toast.success("Enregistré")`. */
export const toast = Object.assign((title: string, options?: ToastOptions) => push("info", title, options), {
  success: (title: string, options?: ToastOptions) => push("success", title, options),
  error: (title: string, options?: ToastOptions) => push("error", title, options),
  info: (title: string, options?: ToastOptions) => push("info", title, options),
  dismiss: dismissToast,
});
