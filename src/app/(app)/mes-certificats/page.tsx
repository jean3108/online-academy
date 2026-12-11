import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Award } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes certificats" };

export default async function MyCertificatesPage() {
  const user = await requireUser("/mes-certificats");
  const certs = await db.select().from(s.certificates).where(eq(s.certificates.userId, user.id)).orderBy(desc(s.certificates.issuedAt));
  return (
    <>
      <PageHeader title="Mes certificats" description="Chaque certificat porte un code de vérification public : vous pouvez le partager avec un employeur ou un établissement." />
      {certs.length === 0 ? (
        <EmptyState icon={<Award />} title="Pas encore de certificat" description="Terminez toutes les leçons d'un cours (et réussissez ses quiz notés) pour recevoir automatiquement votre premier certificat." action={<Link href="/mes-cours" className={buttonVariants()}>Reprendre mes cours</Link>} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {certs.map((c) => (
            <li key={c.id}>
              <Card className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft">
                    <Award className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold leading-tight">{c.data.title}</h2>
                    <p className="text-sm text-muted">
                      Délivré le {formatDate(c.issuedAt)}
                      {c.data.schoolName ? ` · ${c.data.schoolName}` : ""}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted">
                  Code de vérification : <code className="rounded-sm bg-subtle px-1 font-mono text-fg">{c.id}</code>
                </p>
                <div className="mt-auto flex gap-2">
                  <Link href={`/certificats/${c.id}`} className={buttonVariants({ size: "sm" })}>
                    Voir et imprimer
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
