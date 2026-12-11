"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLink, Palette, Eye, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveSchool } from "@/lib/admin/school-actions";
import { buildSchoolTheme, contrastWarnings, previewVariables, type BrandForm } from "@/lib/admin/theme-builder";
import { FONT_CATALOG, googleFontsHref } from "@/lib/theme/fonts";
import { cn, initials } from "@/lib/utils";
import { ActionForm, AField } from "./action-form";

export interface SchoolDraft {
  id?: string;
  name: string;
  slug: string;
  shortName: string;
  kind: string;
  sector: string;
  city: string;
  website: string;
  logoUrl: string;
  tagline: string;
  description: string;
  researchRef: string;
  isPublic: boolean;
  useTheme: boolean;
  brand: BrandForm;
  source?: "file" | "app";
}

export interface PresetOption {
  id: string;
  name: string;
  description: string;
  primary: string;
  accent: string;
  radius: number;
  fontDisplay: string;
  fontBody: string;
}

function BrandPreview({ mode, variables, name, tagline, logoUrl, fontsHref }: { mode: "light" | "dark"; variables: Record<string, string>; name: string; tagline: string; logoUrl: string; fontsHref: string | null }) {
  const safeLogo = /^https?:\/\//i.test(logoUrl) ? logoUrl : "";
  return (
    <div
      data-theme={mode}
      style={{ ...(variables as React.CSSProperties), colorScheme: mode, fontFamily: "var(--font-body)" }}
      className="space-y-4 rounded-lg border border-border bg-bg p-4 text-fg"
    >
      {fontsHref ? <link rel="stylesheet" href={fontsHref} precedence="oa-brand-preview" /> : null}
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{mode === "light" ? "Mode clair" : "Mode sombre"}</p>
      <div className="flex items-center gap-3">
        {safeLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={safeLogo} alt="" className="size-10 rounded-md object-contain" />
        ) : (
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-primary-fg">
            {initials(name || "École")}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>
            {name || "Nom de l'école"}
          </p>
          <p className="truncate text-xs text-muted">{tagline || "Votre slogan apparaît ici"}</p>
        </div>
      </div>
      <div className="space-y-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Badge variant="primary">Débutant</Badge>
          <Badge variant="accent">Nouveau</Badge>
        </div>
        <h3 className="font-display text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
          Python : les fondamentaux
        </h3>
        <p className="text-sm text-muted">Apprenez à programmer pas à pas, avec des exercices corrigés.</p>
        <Progress value={60} label="Progression" />
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-fg">Continuer</span>
          <span className="inline-flex h-9 items-center rounded-md border border-border-strong bg-surface px-4 text-sm font-medium text-fg">Programme</span>
          <span className="inline-flex h-9 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">Offre</span>
        </div>
      </div>
      <div className="space-y-2 rounded-lg border border-border bg-surface-2 p-4">
        <h4 className="font-display text-base font-bold" style={{ fontFamily: "var(--font-display)" }}>
          Les variables
        </h4>
        <p className="text-sm">
          Une variable se déclare avec <code className="rounded-sm bg-primary-soft px-1 font-mono text-[0.85em] text-primary">x = 3</code>, puis <a className="text-primary underline" href="#aperçu" onClick={(e) => e.preventDefault()}>se réutilise</a>.
        </p>
        <pre className="overflow-x-auto rounded-md bg-bg-subtle p-3 font-mono text-xs" style={{ background: "var(--bg-subtle)" }}>
          <code>{`prix = 12.5\nprint(prix * 2)`}</code>
        </pre>
        <div className="rounded-md border border-info/40 bg-info-soft p-3 text-sm">
          <strong className="text-info">À retenir : </strong>un nom de variable ne commence jamais par un chiffre.
        </div>
      </div>
    </div>
  );
}

export function SchoolEditor({ draft, presets, previewHref }: { draft: SchoolDraft; presets: PresetOption[]; previewHref: string | null }) {
  const [brand, setBrand] = React.useState<BrandForm>(draft.brand);
  const [useTheme, setUseTheme] = React.useState(draft.useTheme);
  const [name, setName] = React.useState(draft.name);
  const [tagline, setTagline] = React.useState(draft.tagline);
  const [logoUrl, setLogoUrl] = React.useState(draft.logoUrl);

  const theme = React.useMemo(() => buildSchoolTheme(brand), [brand]);
  const light = React.useMemo(() => previewVariables(theme, "light"), [theme]);
  const dark = React.useMemo(() => previewVariables(theme, "dark"), [theme]);
  const warnings = React.useMemo(() => contrastWarnings(theme), [theme]);
  const fontsHref = React.useMemo(() => googleFontsHref(theme.googleFonts), [theme]);
  const required = warnings.filter((w) => w.level === "required");

  const set = <K extends keyof BrandForm>(key: K, value: BrandForm[K]) => setBrand((b) => ({ ...b, [key]: value }));

  function applyPreset(id: string) {
    const p = presets.find((x) => x.id === id);
    if (!p) {
      set("preset", "");
      return;
    }
    setBrand({ preset: p.id, primary: p.primary, accent: p.accent, radius: p.radius, fontDisplay: p.fontDisplay, fontBody: p.fontBody });
  }

  const fontOptions = (current: string) => {
    const known = FONT_CATALOG.some((f) => f.family === current);
    return (
      <>
        <option value="">Police du préréglage ou du site</option>
        {current && !known ? <option value={current}>{current}</option> : null}
        {FONT_CATALOG.map((f) => (
          <option key={f.family} value={f.family}>
            {f.family}
          </option>
        ))}
      </>
    );
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
      <ActionForm action={saveSchool} submitLabel={draft.id ? "Enregistrer l'école" : "Créer l'école"} className="min-w-0 space-y-6">
        {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
        <Card>
          <CardHeader>
            <CardTitle>Identité</CardTitle>
            <CardDescription>Ces informations apparaissent sur la fiche publique de l&apos;école.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <AField name="name" label="Nom" required>
              {(p) => <Input {...p} defaultValue={draft.name} maxLength={120} onChange={(e) => setName(e.target.value)} />}
            </AField>
            <AField name="slug" label="Identifiant d'URL" hint="Laissez vide pour le générer depuis le nom.">
              {(p) => <Input {...p} defaultValue={draft.slug} maxLength={64} autoCapitalize="none" spellCheck={false} />}
            </AField>
            <AField name="shortName" label="Nom court">
              {(p) => <Input {...p} defaultValue={draft.shortName} maxLength={40} />}
            </AField>
            <AField name="kind" label="Type d'établissement">
              {(p) => <Input {...p} defaultValue={draft.kind} maxLength={80} placeholder="École privée, université…" />}
            </AField>
            <AField name="sector" label="Secteur">
              {(p) => <Input {...p} defaultValue={draft.sector} maxLength={80} placeholder="public, privé…" />}
            </AField>
            <AField name="city" label="Ville">
              {(p) => <Input {...p} defaultValue={draft.city} maxLength={80} />}
            </AField>
            <AField name="website" label="Site web">
              {(p) => <Input {...p} type="url" inputMode="url" defaultValue={draft.website} placeholder="https://" />}
            </AField>
            <AField name="logoUrl" label="URL du logo" hint="Laissez vide pour un monogramme généré.">
              {(p) => <Input {...p} type="url" inputMode="url" defaultValue={draft.logoUrl} placeholder="https://…/logo.svg" onChange={(e) => setLogoUrl(e.target.value)} />}
            </AField>
            <AField name="tagline" label="Slogan" className="sm:col-span-2">
              {(p) => <Input {...p} defaultValue={draft.tagline} maxLength={160} onChange={(e) => setTagline(e.target.value)} />}
            </AField>
            <AField name="description" label="Description" className="sm:col-span-2">
              {(p) => <Textarea {...p} defaultValue={draft.description} rows={4} maxLength={4000} />}
            </AField>
            <AField name="researchRef" label="Référence étude de marché" hint="Format région/identifiant, par exemple montpellier/dawan-montpellier.">
              {(p) => <Input {...p} defaultValue={draft.researchRef} maxLength={160} spellCheck={false} />}
            </AField>
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isPublic" defaultChecked={draft.isPublic} className="size-4 accent-[var(--primary)]" />
                École publique (visible dans le catalogue)
              </label>
              {draft.researchRef ? (
                <Link className="inline-flex items-center gap-1 text-sm text-primary underline" href={`/admin/etude-de-marche/${draft.researchRef}`}>
                  Voir la fiche de l&apos;étude de marché <ExternalLink aria-hidden className="size-3.5" />
                </Link>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette aria-hidden className="size-5" /> Habillage (branding)
            </CardTitle>
            <CardDescription>Choisissez un point de départ puis ajustez les couleurs : les contrastes sont recalculés pour rester lisibles (AA).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="useTheme" checked={useTheme} onChange={(e) => setUseTheme(e.target.checked)} className="size-4 accent-[var(--primary)]" />
              Appliquer un habillage propre à cette école
            </label>
            <fieldset disabled={!useTheme} className={cn("grid gap-4 sm:grid-cols-2", !useTheme && "opacity-60")}>
              <legend className="sr-only">Réglages de l&apos;habillage</legend>
              <AField name="preset" label="Préréglage de départ" className="sm:col-span-2" hint={presets.find((p) => p.id === brand.preset)?.description ?? "Thème par défaut du site."}>
                {(p) => (
                  <Select {...p} value={brand.preset} onChange={(e) => applyPreset(e.target.value)}>
                    <option value="">Thème par défaut du site</option>
                    {presets.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </Select>
                )}
              </AField>
              <AField name="primary" label="Couleur primaire">
                {(p) => (
                  <div className="flex items-center gap-2">
                    <input type="color" aria-label="Choisir la couleur primaire" value={brand.primary} onChange={(e) => set("primary", e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-border-strong bg-surface p-1" />
                    <Input {...p} value={brand.primary} onChange={(e) => set("primary", e.target.value)} maxLength={9} spellCheck={false} className="font-mono" />
                  </div>
                )}
              </AField>
              <AField name="accent" label="Couleur d'accent">
                {(p) => (
                  <div className="flex items-center gap-2">
                    <input type="color" aria-label="Choisir la couleur d'accent" value={brand.accent} onChange={(e) => set("accent", e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-border-strong bg-surface p-1" />
                    <Input {...p} value={brand.accent} onChange={(e) => set("accent", e.target.value)} maxLength={9} spellCheck={false} className="font-mono" />
                  </div>
                )}
              </AField>
              <AField name="radius" label={`Arrondi des angles : ${brand.radius} px`} className="sm:col-span-2">
                {(p) => <input {...p} type="range" min={0} max={28} step={1} value={brand.radius} onChange={(e) => set("radius", Number(e.target.value))} className="w-full accent-[var(--primary)]" />}
              </AField>
              <AField name="fontDisplay" label="Police des titres">
                {(p) => (
                  <Select {...p} value={brand.fontDisplay} onChange={(e) => set("fontDisplay", e.target.value)}>
                    {fontOptions(brand.fontDisplay)}
                  </Select>
                )}
              </AField>
              <AField name="fontBody" label="Police du texte">
                {(p) => (
                  <Select {...p} value={brand.fontBody} onChange={(e) => set("fontBody", e.target.value)}>
                    {fontOptions(brand.fontBody)}
                  </Select>
                )}
              </AField>
            </fieldset>
            {useTheme ? (
              required.length > 0 ? (
                <div role="alert" className="flex gap-2 rounded-md border border-warning/40 bg-warning-soft p-3 text-sm">
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
                  <div>
                    <p className="font-semibold">Contrastes insuffisants (WCAG AA)</p>
                    <ul className="mt-1 list-disc pl-5">
                      {required.slice(0, 6).map((w, i) => (
                        <li key={i}>
                          {w.mode === "light" ? "Clair" : "Sombre"} : {w.message} ({w.ratio}:1, minimum {w.min}:1)
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-success" role="status">
                  Tous les contrastes obligatoires respectent le niveau AA.
                  {warnings.length > 0 ? ` ${warnings.length} recommandation(s) : l'accent peut manquer de contraste comme texte sur le fond.` : ""}
                </p>
              )
            ) : null}
          </CardContent>
        </Card>
      </ActionForm>

      <aside aria-label="Aperçu en direct" className="min-w-0 space-y-4 xl:sticky xl:top-20 xl:self-start">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Eye aria-hidden className="size-5" /> Aperçu en direct
        </h2>
        {useTheme ? null : <p className="text-sm text-muted">L&apos;habillage propre est désactivé : l&apos;école utilise le thème du site (aperçu ci-dessous avec les réglages actuels).</p>}
        <BrandPreview mode="light" variables={light} name={name} tagline={tagline} logoUrl={logoUrl} fontsHref={fontsHref} />
        <BrandPreview mode="dark" variables={dark} name={name} tagline={tagline} logoUrl={logoUrl} fontsHref={fontsHref} />
        {previewHref ? (
          <div className="flex flex-wrap gap-2">
            <a href={previewHref} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Prévisualiser tout le site avec cet habillage
            </a>
            <a href="/api/brand?ecole=none&next=/admin/ecoles" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Quitter la prévisualisation
            </a>
          </div>
        ) : (
          <p className="text-sm text-muted">Enregistrez l&apos;école (et rendez-la publique) pour prévisualiser tout le site avec cet habillage.</p>
        )}
      </aside>
    </div>
  );
}
