"use client";

import { Select } from "@/components/ui/select";
import { runContentSync } from "@/lib/admin/content-actions";
import { ActionForm, AField } from "./action-form";

export function ContentSyncForm({ courses }: { courses: { slug: string; title: string }[] }) {
  return (
    <ActionForm action={runContentSync} submitLabel="Lancer l'import" className="grid gap-4 sm:max-w-xl">
      <AField name="course" label="Périmètre">
        {(p) => (
          <Select {...p} defaultValue="all">
            <option value="all">Tout le contenu (écoles, cours, parcours)</option>
            {courses.map((c) => (
              <option key={c.slug} value={c.slug}>
                Cours : {c.title}
              </option>
            ))}
          </Select>
        )}
      </AField>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="force" className="mt-1 size-4 accent-[var(--primary)]" />
        <span>
          <strong>Forcer</strong> : réimporter même les éléments modifiés dans l&apos;application (leurs modifications seront écrasées).
        </span>
      </label>
    </ActionForm>
  );
}
