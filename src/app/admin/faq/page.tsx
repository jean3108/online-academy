import type { Metadata } from "next";
import { ArrowDown, ArrowUp } from "lucide-react";
import { asc, isNull } from "drizzle-orm";
import { ActionButton, ActionForm, AField } from "@/components/admin/action-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/textarea";
import { db } from "@/db";
import { faqs } from "@/db/schema";
import { deleteFaq, moveFaq, saveFaq } from "@/lib/admin/misc-actions";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: "FAQ · Administration" };
export const dynamic = "force-dynamic";

export default async function FaqAdminPage() {
  await requireRole("admin");
  const rows = await db.select().from(faqs).where(isNull(faqs.courseId)).orderBy(asc(faqs.position), asc(faqs.createdAt));
  return (
    <>
      <PageHeader title="FAQ du site" description="Questions fréquentes affichées sur la page /faq. Les réponses acceptent le Markdown." />
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Ajouter une question</CardTitle>
        </CardHeader>
        <CardContent>
          <ActionForm action={saveFaq} submitLabel="Ajouter" resetOnSuccess>
            <AField name="question" label="Question" required>
              <Input maxLength={300} />
            </AField>
            <AField name="answer" label="Réponse (Markdown)" required>
              <Textarea rows={4} maxLength={8000} />
            </AField>
          </ActionForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions publiées ({rows.length})</CardTitle>
          <CardDescription>L&apos;ordre ci-dessous est celui de la page publique.</CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? <p className="text-sm text-muted">Aucune question pour l&apos;instant.</p> : null}
          <ol className="divide-y divide-border">
            {rows.map((f, i) => (
              <li key={f.id} className="py-3">
                <div className="flex items-start gap-2">
                  <details className="group min-w-0 flex-1">
                    <summary className="cursor-pointer font-medium marker:text-muted">{f.question}</summary>
                    <div className="mt-3">
                      <ActionForm action={saveFaq}>
                        <input type="hidden" name="id" value={f.id} />
                        <AField name="question" label="Question" required>
                          <Input defaultValue={f.question} maxLength={300} />
                        </AField>
                        <AField name="answer" label="Réponse (Markdown)" required>
                          <Textarea defaultValue={f.answer} rows={5} maxLength={8000} />
                        </AField>
                      </ActionForm>
                    </div>
                  </details>
                  <div className="flex shrink-0 gap-1">
                    <ActionButton variant="ghost" aria-label={`Monter « ${f.question} »`} disabled={i === 0} action={moveFaq.bind(null, f.id, -1)}>
                      <ArrowUp aria-hidden className="size-4" />
                    </ActionButton>
                    <ActionButton variant="ghost" aria-label={`Descendre « ${f.question} »`} disabled={i === rows.length - 1} action={moveFaq.bind(null, f.id, 1)}>
                      <ArrowDown aria-hidden className="size-4" />
                    </ActionButton>
                    <ActionButton variant="ghost" action={deleteFaq.bind(null, f.id)} confirm={{ title: "Supprimer cette question ?", description: f.question, confirmLabel: "Supprimer" }}>
                      Supprimer
                    </ActionButton>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </>
  );
}
