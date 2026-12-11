import { EyeOff } from "lucide-react";

/** Bandeau « Aperçu privé » affiché aux enseignants et administrateurs sur un contenu non public. */
export function PrivatePreviewBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div role="status" className="border-b border-warning bg-warning-soft">
      <p className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-sm font-medium text-warning sm:px-6">
        <EyeOff aria-hidden="true" className="size-4 shrink-0" />
        <span>
          Aperçu privé — {children ?? "ce contenu n'est pas visible du public ; vous le voyez parce que vous êtes enseignant ou administrateur."}
        </span>
      </p>
    </div>
  );
}
