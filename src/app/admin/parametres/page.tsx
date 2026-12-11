import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { ActionForm, AField } from "@/components/admin/action-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { filterControl } from "@/components/admin/bits";
import { db } from "@/db";
import * as s from "@/db/schema";
import { saveAiSettings, saveFeaturedSettings, saveGeneralSettings, saveLegalSettings } from "@/lib/admin/settings-actions";
import { LEGAL_FIELDS, getSiteSettings } from "@/lib/admin/settings";
import { requireRole } from "@/lib/auth";
import { THEME_PRESET_LIST } from "@/lib/theme";

export const metadata: Metadata = { title: "Paramètres · Administration" };
export const dynamic = "force-dynamic";

const check = "size-4 accent-[var(--primary)]";

export default async function SettingsPage() {
  await requireRole("admin");
  const [settings, courses, programs] = await Promise.all([
    getSiteSettings(),
    db.select({ slug: s.courses.slug, title: s.courses.title }).from(s.courses).where(eq(s.courses.status, "published")).orderBy(s.courses.title),
    db.select({ slug: s.programs.slug, title: s.programs.title }).from(s.programs).where(eq(s.programs.status, "published")).orderBy(s.programs.title),
  ]);
  const { general, ai, featured, legal } = settings;
  return (
    <>
      <PageHeader title="Paramètres du site" description="Réglages généraux, intelligence artificielle, contenus à la une et informations légales de l'éditeur." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Général</CardTitle>
          </CardHeader>
          <CardContent>
            <ActionForm action={saveGeneralSettings}>
              <AField name="siteName" label="Nom du site" required>
                <Input defaultValue={general.siteName} maxLength={80} />
              </AField>
              <AField name="contactEmail" label="E-mail de contact" hint="Affiché aux visiteurs pour joindre l'équipe.">
                <Input type="email" defaultValue={general.contactEmail} />
              </AField>
              <AField name="defaultPreset" label="Thème par défaut" hint="Préréglage de départ proposé pour le site et les nouvelles écoles.">
                <select defaultValue={general.defaultPreset} className={`${filterControl} w-full`}>
                  {THEME_PRESET_LIST.map((x) => (
                    <option key={x.id} value={x.id}>{x.name}</option>
                  ))}
                </select>
              </AField>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="registrationOpen" defaultChecked={general.registrationOpen} className={check} />
                Inscriptions ouvertes (les nouveaux visiteurs peuvent créer un compte)
              </label>
            </ActionForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Intelligence artificielle</CardTitle>
            <CardDescription>Quotas quotidiens d&apos;appels à un vrai modèle, par utilisateur.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm action={saveAiSettings}>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="enabled" defaultChecked={ai.enabled && ai.tutorEnabled} className={check} />
                Fonctions d&apos;IA activées (tuteur, génération)
              </label>
              <div className="grid gap-4 sm:grid-cols-3">
                <AField name="student" label="Étudiants / jour">
                  <Input type="number" min={0} max={100000} defaultValue={ai.dailyLimits.student} inputMode="numeric" />
                </AField>
                <AField name="teacher" label="Enseignants / jour">
                  <Input type="number" min={0} max={100000} defaultValue={ai.dailyLimits.teacher} inputMode="numeric" />
                </AField>
                <AField name="admin" label="Admins / jour">
                  <Input type="number" min={0} max={100000} defaultValue={ai.dailyLimits.admin} inputMode="numeric" />
                </AField>
              </div>
            </ActionForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contenus à la une</CardTitle>
            <CardDescription>Jusqu&apos;à six cours et six parcours mis en avant sur l&apos;accueil.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm action={saveFeaturedSettings}>
              <fieldset className="space-y-1">
                <legend className="mb-1 text-sm font-medium">Parcours</legend>
                {programs.length === 0 ? <p className="text-sm text-muted">Aucun parcours publié.</p> : null}
                {programs.map((p) => (
                  <label key={p.slug} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="programs" value={p.slug} defaultChecked={featured.programs.includes(p.slug)} className={check} />
                    {p.title}
                  </label>
                ))}
              </fieldset>
              <fieldset className="max-h-72 space-y-1 overflow-y-auto">
                <legend className="mb-1 text-sm font-medium">Cours</legend>
                {courses.length === 0 ? <p className="text-sm text-muted">Aucun cours publié.</p> : null}
                {courses.map((c) => (
                  <label key={c.slug} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="courses" value={c.slug} defaultChecked={featured.courses.includes(c.slug)} className={check} />
                    {c.title}
                  </label>
                ))}
              </fieldset>
            </ActionForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Informations légales de l&apos;éditeur</CardTitle>
            <CardDescription>Utilisées par les mentions légales et la politique de confidentialité.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm action={saveLegalSettings}>
              {LEGAL_FIELDS.map((f) => (
                <AField key={f.key} name={f.key} label={f.label}>
                  <Input defaultValue={legal[f.key]} maxLength={300} />
                </AField>
              ))}
            </ActionForm>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
