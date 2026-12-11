"use client";

import * as React from "react";
import { Select } from "@/components/ui/select";
import { AField } from "./action-form";

/** Champ « liste déroulante » complet (libellé, aide, erreur) pour les formulaires d'action rendus par un Server Component. */
export function SelectField({ name, label, hint, required, defaultValue, options }: { name: string; label: string; hint?: React.ReactNode; required?: boolean; defaultValue?: string; options: { value: string; label: string }[] }) {
  return (
    <AField name={name} label={label} hint={hint} required={required}>
      {(props) => (
        <Select {...props} defaultValue={defaultValue}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      )}
    </AField>
  );
}
