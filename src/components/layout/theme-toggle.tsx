"use client";
import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { THEME_COOKIE, THEME_STORAGE_KEY } from "@/lib/theme/script";

export type ThemePreference = "light" | "dark" | "system";

const EVENT = "oa-theme-change";

function readPreference(): ThemePreference {
  const v = document.documentElement.getAttribute("data-theme-pref");
  return v === "light" || v === "dark" ? v : "system";
}

/** Applique et mémorise la préférence (localStorage + cookie `oa_theme`). */
export function applyThemePreference(pref: ThemePreference): void {
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.setAttribute("data-theme", dark ? "dark" : "light");
  root.setAttribute("data-theme-pref", pref);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    /* stockage indisponible : on garde le cookie */
  }
  document.cookie = `${THEME_COOKIE}=${pref}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (readPreference() === "system") {
      applyThemePreference("system");
    }
  };
  mq.addEventListener("change", onSystem);
  return () => {
    window.removeEventListener(EVENT, cb);
    mq.removeEventListener("change", onSystem);
  };
}

const LABELS: Record<ThemePreference, string> = { light: "Clair", dark: "Sombre", system: "Système" };

export function useThemePreference(): ThemePreference {
  return React.useSyncExternalStore(subscribe, readPreference, () => "system" as ThemePreference);
}

/** Menu de choix du thème : clair, sombre ou système. */
export function ThemeToggle({ className }: { className?: string }) {
  const pref = useThemePreference();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={className} aria-label={`Thème : ${LABELS[pref]}. Changer le thème`}>
          <Sun aria-hidden="true" className="size-5 dark:hidden" />
          <Moon aria-hidden="true" className="hidden size-5 dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuRadioGroup value={pref} onValueChange={(v) => applyThemePreference(v as ThemePreference)}>
          <DropdownMenuRadioItem value="light">
            <Sun aria-hidden="true" /> Clair
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon aria-hidden="true" /> Sombre
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Monitor aria-hidden="true" /> Système
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
