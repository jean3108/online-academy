"use client";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** « Télécharger en PDF » : ouvre la boîte d'impression du navigateur (enregistrer au format PDF). */
export function PrintButton() {
  return (
    <Button onClick={() => window.print()}>
      <Printer aria-hidden="true" className="size-4" /> Télécharger en PDF
    </Button>
  );
}
