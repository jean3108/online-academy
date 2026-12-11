import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar, FilterField, filterControl, one, parsePage } from "@/components/admin/bits";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import * as s from "@/db/schema";
import { eq } from "drizzle-orm";
import { loadResearch, regionLabel } from "@/lib/admin/research";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Étude de marché · Administration" };
export const dynamic = "force-dynamic";
const PAGE_SIZE = 25;

const norm = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function ResearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireRole("admin");
  const sp = await searchParams;
  const all = loadResearch();
  const region = one(sp.region);
  const sector = one(sp.secteur);
  const kind = one(sp.type);
  const remote = one(sp.distanciel);
  const q = one(sp.q).trim().slice(0, 100);
  const page = parsePage(sp.page);

  const regions = [...new Set(all.map((e) => e.region))];
  const sectors = [...new Set(all.map((e) => e.sector).filter((x): x is string => Boolean(x)))].sort();
  const kinds = [...new Set(all.map((e) => e.kind).filter((x): x is string => Boolean(x)))].sort();

  const list = all.filter((e) => {
    if (region && e.region !== region) return false;
    if (sector && e.sector !== sector) return false;
    if (kind && e.kind !== kind) return false;
    if (remote === "oui" && !(e.recruitsRemote ?? "").toLowerCase().startsWith("oui") && !e.offers.some((o) => (o.remote ?? "").toLowerCase().match(/oui|100|distan|remote/))) return false;
    if (q && !norm(`${e.name} ${e.city ?? ""} ${e.offerings.join(" ")}`).includes(norm(q))) return false;
    return true;
  });
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const slice = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const [schools, programs] = await Promise.all([db.select().from(s.schools), db.select().from(s.programs).where(eq(s.programs.status, "published"))]);
  const schoolByRef = new Map(schools.filter((x) => x.researchRef).map((x) => [x.researchRef!, x]));
  const programsBySchool = new Map<string, typeof programs>();
  for (const p of programs) if (p.schoolId) programsBySchool.set(p.schoolId, [...(programsBySchool.get(p.schoolId) ?? []), p]);
  const mapped = all
    .map((e) => ({ e, school: schoolByRef.get(e.ref) ?? null }))
    .filter((x) => x.school)
    .map((x) => ({ ...x, programs: programsBySchool.get(x.school!.id) ?? [] }));

  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ region, secteur: sector, type: kind, distanciel: remote, q })) if (v) u.set(k, v);
    if (p > 1) u.set("page", String(p));
    return `/admin/etude-de-marche${u.size ? `?${u}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Étude de marché" description={`${all.length} établissements étudiés (fichiers research/). Créez une école en un clic à partir d'une fiche.`} />
      <FilterBar action="/admin/etude-de-marche">
        <FilterField label="Recherche" grow>
          <input type="search" name="q" defaultValue={q} className={filterControl} placeholder="Nom, ville, formation…" />
        </FilterField>
        <FilterField label="Zone">
          <select name="region" defaultValue={region} className={filterControl}>
            <option value="">Toutes</option>
            {regions.map((r) => (
              <option key={r} value={r}>{regionLabel(r)}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Secteur">
          <select name="secteur" defaultValue={sector} className={filterControl}>
            <option value="">Tous</option>
            {sectors.map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Type">
          <select name="type" defaultValue={kind} className={filterControl}>
            <option value="">Tous</option>
            {kinds.map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Intervenants à distance">
          <select name="distanciel" defaultValue={remote} className={filterControl}>
            <option value="">Indifférent</option>
            <option value="oui">Recrute à distance</option>
          </select>
        </FilterField>
        <button type="submit" className={buttonVariants({ variant: "primary" })}>Filtrer</button>
      </FilterBar>

      {all.length === 0 ? (
        <EmptyState title="Aucune donnée" description="Aucun fichier research/<région>/index.json n'a été trouvé." />
      ) : list.length === 0 ? (
        <EmptyState title="Aucun établissement" description="Aucun résultat pour ces filtres." />
      ) : (
        <Table caption="Établissements de l'étude de marché">
          <TableHeader>
            <TableRow>
              <TableHead>Établissement</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Ville</TableHead>
              <TableHead>Offres</TableHead>
              <TableHead>École créée</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slice.map((e) => {
              const school = schoolByRef.get(e.ref);
              return (
                <TableRow key={e.ref}>
                  <TableCell>
                    <Link href={`/admin/etude-de-marche/${e.region}/${e.slug}`} className="block max-w-[22rem] truncate font-medium hover:underline">{e.name}</Link>
                    {e.hasDetail ? null : <span className="text-xs text-muted">Fiche détaillée à venir</span>}
                  </TableCell>
                  <TableCell><Badge variant="outline">{regionLabel(e.region)}</Badge></TableCell>
                  <TableCell className="text-muted">{e.kind ?? "—"}{e.sector ? ` · ${e.sector}` : ""}</TableCell>
                  <TableCell className="text-muted">{e.city ?? "—"}</TableCell>
                  <TableCell>{e.offers.length}</TableCell>
                  <TableCell>
                    {school ? (
                      <Link href={`/admin/ecoles/${school.id}`} className="text-primary underline">Voir l&apos;école</Link>
                    ) : (
                      <Link href={`/admin/ecoles/nouveau?depuis=${encodeURIComponent(e.ref).replace("%2F", "/")}`} className="text-primary underline">Créer l&apos;école</Link>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
      {pageCount > 1 ? <Pagination className="mt-6" page={current} pageCount={pageCount} hrefFor={hrefFor} /> : null}

      <Card className="mt-10">
        <CardHeader>
          <CardTitle>Correspondance établissements → nos parcours</CardTitle>
          <CardDescription>Établissements dont une école a été créée (référence étude de marché) et parcours publiés rattachés.</CardDescription>
        </CardHeader>
        <CardContent>
          {mapped.length === 0 ? (
            <p className="text-sm text-muted">Aucune école n&apos;est encore rattachée à une fiche de l&apos;étude de marché.</p>
          ) : (
            <Table caption="Correspondance établissements et parcours">
              <TableHeader>
                <TableRow>
                  <TableHead>Établissement</TableHead>
                  <TableHead>École</TableHead>
                  <TableHead>Parcours</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mapped.map(({ e, school, programs: ps }) => (
                  <TableRow key={e.ref}>
                    <TableCell><Link href={`/admin/etude-de-marche/${e.region}/${e.slug}`} className="hover:underline">{e.name}</Link></TableCell>
                    <TableCell><Link href={`/admin/ecoles/${school!.id}`} className="hover:underline">{school!.name}</Link></TableCell>
                    <TableCell>
                      {ps.length === 0 ? <span className="text-muted">Aucun parcours publié</span> : ps.map((p) => (
                        <Link key={p.id} href={`/parcours/${p.slug}`} className="mr-2 inline-block text-primary underline">{p.title}</Link>
                      ))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
