import { getCurrentUser } from "@/lib/auth";
import type { User } from "@/db/schema";
import type { CatalogViewerOptions } from "./types";

export interface CatalogViewer {
  user: User | null;
  /** Enseignant ou administrateur : peut voir les écoles non publiques (aperçu privé). */
  canSeePrivate: boolean;
  opts: CatalogViewerOptions;
}

export async function getCatalogViewer(): Promise<CatalogViewer> {
  const user = await getCurrentUser();
  const canSeePrivate = user?.role === "teacher" || user?.role === "admin";
  return { user, canSeePrivate, opts: { includePrivate: canSeePrivate } };
}
