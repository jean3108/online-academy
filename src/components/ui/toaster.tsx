"use client";
import * as React from "react";
import { Toast as Primitive } from "radix-ui";
import { CheckCircle2, Info, OctagonAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { dismissToast, getServerToasts, getToasts, subscribeToasts, type ToastKind } from "./toast";

const icons = { success: CheckCircle2, error: OctagonAlert, info: Info } as const;
const tones: Record<ToastKind, string> = { success: "text-success", error: "text-danger", info: "text-info" };

/** À monter une seule fois (déjà fait dans le layout racine). */
export function Toaster() {
  const toasts = React.useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);
  return (
    <Primitive.Provider label="Notifications" swipeDirection="right" duration={5000}>
      {toasts.map((t) => {
        const Icon = icons[t.kind];
        return (
          <Primitive.Root
            key={t.id}
            duration={t.duration === 0 ? Infinity : t.duration}
            type={t.kind === "error" ? "foreground" : "background"}
            onOpenChange={(open) => {
              if (!open) dismissToast(t.id);
            }}
            className="oa-slide-up pointer-events-auto flex items-start gap-3 rounded-lg border border-border bg-surface p-4 text-fg shadow-lg data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=closed]:opacity-0 transition-opacity"
          >
            <Icon aria-hidden="true" className={cn("mt-0.5 size-5 shrink-0", tones[t.kind])} />
            <div className="min-w-0 flex-1">
              <Primitive.Title className="text-sm font-semibold">{t.title}</Primitive.Title>
              {t.description ? <Primitive.Description className="mt-0.5 text-sm text-muted">{t.description}</Primitive.Description> : null}
            </div>
            <Primitive.Close className="-m-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring" aria-label="Fermer la notification">
              <X aria-hidden="true" className="size-4" />
            </Primitive.Close>
          </Primitive.Root>
        );
      })}
      <Primitive.Viewport className="fixed bottom-0 right-0 z-[100] m-0 flex w-full max-w-sm list-none flex-col gap-2 p-4 outline-none sm:p-6" />
    </Primitive.Provider>
  );
}
