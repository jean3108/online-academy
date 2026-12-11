import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import { schools, programs } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { findEstablishment, regionLabel } from "@/lib/admin/research";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fiche établissement · Administration" };

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-primary underline">
      {children} <ExternalLink aria-hidden className="size-3 shrink-0" />
      <span className="sr-only">(nouvel onglet)</span>
    </a>
  );
}

export default async function EstablishmentPage({ params }: { params: Promise<{ region: string; slug: string }> }) {
  await requireRole("admin");
  const { region, slug } = await params;
  const e = findEstablishment(region, slug);
  if (!e) notFound();
  const [school] = await db.select().from(schools).where(eq(schools.researchRef, e.ref)).limit(1);
  const ours = school ? await db.select().from(programs).where(and(eq(programs.schoolId, school.id), eq(programs.status, "published"))) : [];

  return (
    <>
      <PageHeader
        title={e.name}
        description={[regionLabel(e.region), e.kind, e.sector, e.city].filter(Boolean).join(" · ")}
        breadcrumb={[{ label: "Administration", href: "/admin" }, { label: "Étude de marché", href: "/admin/etude-de-marche" }, { label: e.name }]}
        actions={
          school ? (
            <Link href={`/admin/ecoles/${school.id}`} className={buttonVariants({ variant: "outline" })}>Voir l&apos;école créée</Link>
          ) : (
            <Link href={`/admin/ecoles/nouveau?depuis=${e.region}/${e.slug}`} className={buttonVariants({ variant: "primary" })}>Créer l&apos;école à partir de cette fiche</Link>
          )
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Présentation</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {e.summary ? <p>{e.summary}</p> : null}
            {e.offerings.length > 0 ? (
              <ul className="list-disc pl-5">
                {e.offerings.map((o) => <li key={o}>{o}</li>)}
              </ul>
            ) : null}
            {e.teachingOpportunities ? <p><strong>Intervenants :</strong> {e.teachingOpportunities}</p> : null}
            {e.notes ? <p className="text-muted">{e.notes}</p> : null}
            {!e.summary && e.offerings.length === 0 ? <p className="text-muted">Aucune description disponible pour le moment.</p> : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
              <dt className="text-muted">Adresse</dt><dd>{e.address ?? e.city ?? "—"}</dd>
              {e.distanceKm !== null ? (<><dt className="text-muted">Distance</dt><dd>{e.distanceKm} km</dd></>) : null}
              <dt className="text-muted">Site</dt><dd>{e.website ? <Ext href={e.website}>{e.website.replace(/^https?:\/\//, "")}</Ext> : "—"}</dd>
              <dt className="text-muted">À distance</dt><dd>{e.recruitsRemote ?? "inconnu"}</dd>
              {e.quality ? (<><dt className="text-muted">Qualité</dt><dd>{e.quality}</dd></>) : null}
            </dl>
          </CardContent>
        </Card>

        {e.programs.length > 0 ? (
          <Card className="lg:col-span-3">
            <CardHeader><CardTitle>Formations et cours ({e.programs.length})</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {e.programs.map((p) => (
                <details key={p.name} className="rounded-md border border-border p-3">
                  <summary className="cursor-pointer font-medium">
                    {p.name}
                    <span className="ml-2 text-sm font-normal text-muted">{[p.level, p.duration, p.modality].filter(Boolean).join(" · ")}</span>
                  </summary>
                  <div className="mt-2 space-y-2 text-sm">
                    {p.certification ? <p><strong>Certification :</strong> {p.certification}</p> : null}
                    {p.url ? <p><Ext href={p.url}>Page de la formation</Ext></p> : null}
                    {p.courses.length > 0 ? (
                      <ul className="space-y-1">
                        {p.courses.map((c, i) => (
                          <li key={`${c.name}-${i}`}>
                            <span className="font-medium">{c.name}</span>
                            {c.block ? <span className="text-muted"> ({c.block})</span> : null}
                            {c.hours ? <span className="text-muted"> · {c.hours} h</span> : null}
                            {c.description ? <span className="text-muted"> — {c.description}</span> : null}
                            {c.topics.length > 0 ? <span className="block text-xs text-muted">{c.topics.join(" · ")}</span> : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </details>
              ))}
            </CardContent>
          </Card>
        ) : null}

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Offres d&apos;intervenants ({e.offers.length})</CardTitle></CardHeader>
          <CardContent>
            {e.offers.length === 0 ? <p className="text-sm text-muted">Aucune offre recensée.</p> : (
              <ul className="space-y-3">
                {e.offers.map((o, i) => (
                  <li key={`${o.title}-${i}`} className="text-sm">
                    <p className="font-medium">{o.url ? <Ext href={o.url}>{o.title}</Ext> : o.title}</p>
                    <p className="flex flex-wrap gap-1.5 text-xs text-muted">
                      {o.contract ? <Badge variant="outline">{o.contract}</Badge> : null}
                      {o.remote ? <Badge variant="info">À distance : {o.remote}</Badge> : null}
                      {o.date ? <span>{o.date}</span> : null}
                    </p>
                    {o.subjects.length > 0 ? <p className="text-xs text-muted">{o.subjects.join(", ")}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Sources</CardTitle></CardHeader>
          <CardContent>
            {e.sources.length === 0 ? <p className="text-sm text-muted">Aucune source.</p> : (
              <ul className="space-y-1.5 text-sm">
                {e.sources.map((u) => <li key={u}><Ext href={u}>{u.replace(/^https?:\/\//, "").slice(0, 60)}</Ext></li>)}
              </ul>
            )}
          </CardContent>
        </Card>
        {ours.length > 0 ? (
          <Card className="lg:col-span-3">
            <CardHeader><CardTitle>Nos parcours pour cet établissement</CardTitle></CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 text-sm">
                {ours.map((p) => <li key={p.id}><Link href={`/parcours/${p.slug}`} className="text-primary underline">{p.title}</Link></li>)}
              </ul>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </>
  );
}
