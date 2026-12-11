import type { Metadata } from "next";
import { ContentSyncForm } from "@/components/admin/content-sync-form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getContentStatus, getLastSyncs, type ContentState } from "@/lib/admin/content-status";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Contenu · Administration" };
export const dynamic = "force-dynamic";

const STATE: Record<ContentState, { label: string; variant: "info" | "warning" | "success" | "danger" | "accent" }> = {
  new: { label: "Nouveau", variant: "info" },
  modified: { label: "Modifié", variant: "accent" },
  uptodate: { label: "À jour", variant: "success" },
  "app-edited": { label: "Modifié dans l'app", variant: "warning" },
  error: { label: "Erreur", variant: "danger" },
};
const KIND = { school: "École", course: "Cours", program: "Parcours" } as const;

interface SyncMeta {
  force?: boolean;
  counts?: Record<string, number>;
  durationMs?: number;
  errors?: number;
  error?: string;
  items?: { kind: string; slug: string; status: string; reason: string | null }[];
}

export default async function ContentPage() {
  await requireRole("admin");
  const [status, logs] = await Promise.all([getContentStatus().catch((e: unknown) => ({ failure: e instanceof Error ? e.message : String(e) })), getLastSyncs(5)]);
  const last = logs[0];

  if ("failure" in status) {
    return (
      <>
        <PageHeader title="Contenu" description="Synchronisation des fichiers content/ vers la base." />
        <Alert variant="danger" title="Impossible de lire le dossier content/">
          {status.failure}
        </Alert>
      </>
    );
  }
  const courses = status.rows.filter((r) => r.kind === "course").map((r) => ({ slug: r.slug, title: r.title }));
  const pending = status.rows.filter((r) => r.state === "new" || r.state === "modified").length;
  const appEdited = status.rows.filter((r) => r.state === "app-edited").length;

  return (
    <>
      <PageHeader title="Contenu" description="État des fichiers content/ par rapport à la base, et lancement de l'import (idempotent : la progression des étudiants est conservée)." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted">À importer</p>
          <p className="font-display text-3xl font-bold">{pending}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">Modifiés dans l&apos;application</p>
          <p className="font-display text-3xl font-bold">{appEdited}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">Erreurs de validation</p>
          <p className="font-display text-3xl font-bold">{status.issues.filter((i) => i.level === "error").length}</p>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Lancer l&apos;import</CardTitle>
          <CardDescription>Les éléments modifiés dans l&apos;application sont ignorés, sauf si vous forcez.</CardDescription>
        </CardHeader>
        <CardContent>
          <ContentSyncForm courses={courses} />
        </CardContent>
      </Card>

      {status.rows.length === 0 ? (
        <Alert variant="info">Aucun fichier trouvé dans content/.</Alert>
      ) : (
        <Table caption="État du contenu">
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Élément</TableHead>
              <TableHead>État</TableHead>
              <TableHead>Détail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {status.rows.map((r) => (
              <TableRow key={`${r.kind}:${r.slug}`}>
                <TableCell className="text-muted">{KIND[r.kind]}</TableCell>
                <TableCell>
                  <span className="font-medium">{r.title}</span>
                  <span className="block text-xs text-muted">{r.slug}{r.lessons !== undefined ? ` · ${r.lessons} leçon(s)` : ""}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={STATE[r.state].variant}>{STATE[r.state].label}</Badge>
                </TableCell>
                <TableCell className="max-w-md text-sm text-muted">{r.reason ?? ""}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {status.missingFromFiles.length > 0 ? (
        <Alert variant="warning" className="mt-4" title="Cours présents en base mais absents de content/">
          {status.missingFromFiles.join(", ")} : ils sont conservés (aucune suppression automatique).
        </Alert>
      ) : null}

      {status.issues.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Problèmes de validation</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {status.issues.slice(0, 40).map((i, n) => (
                <li key={n}>
                  <Badge variant={i.level === "error" ? "danger" : "warning"}>{i.level === "error" ? "Erreur" : "Avertissement"}</Badge>{" "}
                  <code className="text-xs">{i.file}{i.line ? `:${i.line}` : ""}</code> — {i.message}
                </li>
              ))}
            </ul>
            {status.issues.length > 40 ? <p className="mt-2 text-xs text-muted">… et {status.issues.length - 40} autre(s).</p> : null}
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Journal des derniers imports</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted">Aucun import lancé depuis l&apos;administration.</p>
          ) : (
            <ul className="divide-y divide-border">
              {logs.map((l) => {
                const m = (l.meta ?? {}) as SyncMeta;
                return (
                  <li key={l.id} className="py-3 text-sm">
                    <p className="font-medium">
                      {formatDateTime(l.createdAt)} · {l.action === "content.sync_failed" ? "Échec" : l.entityId === "all" ? "Import global" : `Cours ${l.entityId}`}
                      {m.force ? " · forcé" : ""}
                    </p>
                    {m.error ? <p className="text-danger">{m.error}</p> : null}
                    {m.counts ? (
                      <p className="text-muted">
                        {m.counts.created} créé(s), {m.counts.updated} mis à jour, {m.counts.unchanged} inchangé(s), {m.counts.skipped} ignoré(s), {m.counts.error} en erreur
                        {m.durationMs ? ` · ${Math.round(m.durationMs / 100) / 10} s` : ""}
                      </p>
                    ) : null}
                    {l === last && m.items && m.items.length > 0 ? (
                      <details className="mt-1">
                        <summary className="cursor-pointer text-primary">Détail du dernier import</summary>
                        <ul className="mt-1 list-disc pl-5 text-muted">
                          {m.items.map((it) => (
                            <li key={`${it.kind}:${it.slug}`}>
                              {KIND[it.kind as keyof typeof KIND] ?? it.kind} {it.slug} : {it.status}
                              {it.reason ? ` (${it.reason})` : ""}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
