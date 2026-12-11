"use client";

import * as React from "react";
import { Select } from "@/components/ui/select";

export interface NativeSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: { value: string; label: string }[];
}

/** Liste déroulante utilisable comme enfant d'`AField` depuis un Server Component (l'élément reçoit id, name et aria-*). */
export function NativeSelect({ options, ...props }: NativeSelectProps) {
  return (
    <Select {...props}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
