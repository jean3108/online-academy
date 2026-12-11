import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { Award, BadgeCheck, ShieldAlert } from "lucide-react";
import { PrintButton } from "@/components/learning/print-button";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/db";
import * as s from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { themeToCss } from "@/lib/theme";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ code: string }> };

export const metadata: Metadata = { title: "Vérification d'un certificat", robots: { index: false } };

const CODE_RE = /^[A-Za-z0-9]{6,32}$/;

export default async function CertificatePage({ params }: Props) {
  const { code } = await params;
  const normalized = code.toUpperCase();
  const row = CODE_RE.test(code)
    ? (
        await db
          .select({ cert: s.certificates, theme: s.schools.theme, schoolName: s.schools.name })
          .from(s.certificates)
          .leftJoin(s.schools, eq(s.schools.id, s.certificates.schoolId))
          .where(eq(s.certificates.id, normalized))
          .limit(1)
      )[0]
    : undefined;

  if (!row) {
    return (
      <main id="contenu" className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
        <ShieldAlert aria-hidden="true" className="size-12 text-danger" />
        <h1 className="font-display text-3xl font-bold">Certificat introuvable</h1>
        <p className="text-muted">Aucun certificat ne correspond au code « {code.slice(0, 40)} ». Vérifiez la saisie : le code comporte des lettres majuscules et des chiffres.</p>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Retour à l&apos;accueil
        </Link>
      </main>
    );
  }

  const { cert } = row;
  const viewer = await getCurrentUser();
  const isOwner = viewer?.id === cert.userId;
  const schoolName = cert.data.schoolName ?? row.schoolName;
  const css = row.theme ? themeToCss(row.theme) : "";

  return (
    <main id="contenu" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
      {css ? <style>{css}</style> : null}
      <style>{`@media print { @page { size: A4 landscape; margin: 0 } header, footer, nav, [data-print-hide] { display: none !important } body { background: #fff !important } .oa-cert { min-height: 100vh; border-radius: 0 !important; box-shadow: none !important } }`}</style>

      <div data-print-hide className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1 text-sm font-medium text-success">
          <BadgeCheck aria-hidden="true" className="size-4" /> Certificat authentique, délivré le {formatDate(cert.issuedAt)}
        </p>
        {isOwner ? <PrintButton /> : null}
      </div>

      <article className="oa-cert relative overflow-hidden rounded-lg border-4 border-double border-primary bg-surface p-8 text-center shadow-md sm:p-14" aria-labelledby="cert-titre">
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-md border border-border" />
        <div className="relative flex flex-col items-center gap-5">
          <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-accent-soft">
            <Award className="size-9" />
          </span>
          {schoolName ? <p className="text-sm font-semibold uppercase tracking-widest text-muted">{schoolName}</p> : <p className="text-sm font-semibold uppercase tracking-widest text-muted">Online Academy</p>}
          <h1 id="cert-titre" className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Certificat de réussite
          </h1>
          <p className="text-muted">décerné à</p>
          <p className="font-display text-3xl font-semibold text-primary sm:text-4xl">{cert.data.studentName}</p>
          <p className="text-muted">pour avoir mené à terme avec succès</p>
          <p className="max-w-2xl font-display text-2xl font-semibold">{cert.data.title}</p>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm text-muted">
            {cert.data.hours ? <li>Durée : {cert.data.hours} h</li> : null}
            {typeof cert.data.score === "number" ? <li>Score moyen aux évaluations : {cert.data.score} %</li> : null}
            <li>Délivré le {formatDate(cert.issuedAt)}</li>
          </ul>
          <div className="mt-4 border-t border-border pt-4 text-xs text-muted">
            <p>
              Code de vérification : <strong className="font-mono text-sm text-fg">{cert.id}</strong>
            </p>
            <p>Vérifiable en ligne sur la page /certificats/{cert.id} d&apos;Online Academy.</p>
          </div>
        </div>
      </article>
      <p data-print-hide className="mt-4 text-center text-sm text-muted">
        Pour obtenir un PDF, cliquez sur « Télécharger en PDF » puis choisissez « Enregistrer au format PDF » comme imprimante.
      </p>
    </main>
  );
}
