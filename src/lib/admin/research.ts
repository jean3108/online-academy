/**
 * Lecture tolérante de l'étude de marché (`research/<région>/index.json` et `research/<région>/<slug>/establishment.json`).
 * Les fichiers sont lus à l'exécution : en production, ils sont inclus dans la fonction via `outputFileTracingIncludes`.
 */
import fs from "node:fs";
import path from "node:path";

export interface ResearchOffer {
  title: string;
  url: string | null;
  contract: string | null;
  remote: string | null;
  subjects: string[];
  date: string | null;
}
export interface ResearchProgram {
  name: string;
  level: string | null;
  duration: string | null;
  certification: string | null;
  modality: string | null;
  url: string | null;
  courses: { name: string; block: string | null; hours: number | null; description: string | null; topics: string[] }[];
}
export interface ResearchEstablishment {
  ref: string;
  region: string;
  slug: string;
  name: string;
  kind: string | null;
  sector: string | null;
  city: string | null;
  address: string | null;
  distanceKm: number | null;
  website: string | null;
  summary: string | null;
  offerings: string[];
  recruitsRemote: string | null;
  notes: string | null;
  quality: string | null;
  teachingOpportunities: string | null;
  programs: ResearchProgram[];
  offers: ResearchOffer[];
  sources: string[];
  hasDetail: boolean;
}

export const REGION_LABELS: Record<string, string> = { montpellier: "Montpellier", "france-remote": "France, à distance" };
export const regionLabel = (region: string) => REGION_LABELS[region] ?? region;

const root = () => path.join(process.cwd(), "research");
const SAFE = /^[a-z0-9][a-z0-9-]{0,80}$/i;

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : []);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const boolish = (v: unknown): string | null => (typeof v === "boolean" ? (v ? "oui" : "non") : str(v));

function readJson(file: string): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function httpUrl(v: unknown): string | null {
  const s = str(v);
  return s && /^https?:\/\//i.test(s) ? s : null;
}

function offers(list: unknown): ResearchOffer[] {
  if (!Array.isArray(list)) return [];
  return list.filter(isObj).map((o) => ({
    title: str(o.title) ?? "Offre sans titre",
    url: httpUrl(o.url),
    contract: str(o.contract),
    remote: boolish(o.remote),
    subjects: strs(o.subjects),
    date: str(o.date),
  }));
}

function programs(list: unknown): ResearchProgram[] {
  if (!Array.isArray(list)) return [];
  return list.filter(isObj).map((p) => ({
    name: str(p.name) ?? "Formation",
    level: str(p.level),
    duration: str(p.duration),
    certification: str(p.certification),
    modality: str(p.modality),
    url: httpUrl(p.url),
    courses: (Array.isArray(p.courses) ? p.courses.filter(isObj) : []).map((c) => ({
      name: str(c.name) ?? "Cours",
      block: str(c.semesterOrBlock),
      hours: num(c.hours),
      description: str(c.description),
      topics: strs(c.topics),
    })),
  }));
}

function build(region: string, entry: Json, detail: Json | null): ResearchEstablishment | null {
  const slug = str(entry.slug) ?? str(detail?.slug);
  if (!slug || !SAFE.test(slug)) return null;
  const merged: Json = { ...entry, ...(detail ?? {}) };
  const indexOffers = offers(entry.jobOffers);
  const detailOffers = offers(detail?.jobOffers);
  return {
    ref: `${region}/${slug}`,
    region,
    slug,
    name: str(merged.name) ?? slug,
    kind: str(merged.kind),
    sector: str(merged.sector),
    city: str(merged.city),
    address: str(merged.address),
    distanceKm: num(merged.distanceKm),
    website: httpUrl(merged.website),
    summary: str(detail?.summary),
    offerings: strs(entry.itOfferings),
    recruitsRemote: str(entry.recruitsRemoteTeachers),
    notes: str(entry.notes),
    quality: str(detail?.dataQuality),
    teachingOpportunities: str(detail?.teachingOpportunities),
    programs: programs(detail?.programs),
    offers: detailOffers.length > 0 ? detailOffers : indexOffers,
    sources: Array.from(new Set([...strs(detail?.sources), ...strs(entry.evidenceUrls)].map(httpUrl).filter((u): u is string => Boolean(u)))),
    hasDetail: detail !== null,
  };
}

/** Liste des établissements de toutes les régions (index + fiches détaillées quand elles existent). */
export function loadResearch(): ResearchEstablishment[] {
  const out: ResearchEstablishment[] = [];
  let regions: string[] = [];
  try {
    regions = fs
      .readdirSync(root(), { withFileTypes: true })
      .filter((d) => d.isDirectory() && SAFE.test(d.name) && fs.existsSync(path.join(root(), d.name, "index.json")))
      .map((d) => d.name);
  } catch {
    return [];
  }
  for (const region of regions) {
    const index = readJson(path.join(root(), region, "index.json"));
    const entries = isObj(index) && Array.isArray(index.establishments) ? index.establishments.filter(isObj) : [];
    const seen = new Set<string>();
    for (const entry of entries) {
      const slug = str(entry.slug);
      if (!slug || !SAFE.test(slug)) continue;
      const detail = readJson(path.join(root(), region, slug, "establishment.json"));
      const built = build(region, entry, isObj(detail) ? detail : null);
      if (built) {
        out.push(built);
        seen.add(slug);
      }
    }
    // Fiches détaillées absentes de l'index.
    try {
      for (const d of fs.readdirSync(path.join(root(), region), { withFileTypes: true })) {
        if (!d.isDirectory() || !SAFE.test(d.name) || seen.has(d.name)) continue;
        const detail = readJson(path.join(root(), region, d.name, "establishment.json"));
        if (!isObj(detail)) continue;
        const built = build(region, { slug: d.name }, detail);
        if (built) out.push(built);
      }
    } catch {
      /* dossier illisible : ignoré */
    }
  }
  return out;
}

export function findEstablishment(region: string, slug: string): ResearchEstablishment | null {
  if (!SAFE.test(region) || !SAFE.test(slug)) return null;
  return loadResearch().find((e) => e.region === region && e.slug === slug) ?? null;
}

/** Valeurs de départ du formulaire d'école pour une fiche. */
export function schoolDraftFromEstablishment(e: ResearchEstablishment) {
  return {
    name: e.name,
    slug: e.slug,
    kind: e.kind ?? "",
    sector: e.sector ?? "",
    city: e.city ?? "",
    website: e.website ?? "",
    description: e.summary ?? e.offerings.join(" · "),
    researchRef: e.ref,
  };
}
