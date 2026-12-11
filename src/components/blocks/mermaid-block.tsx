"use client";
import * as React from "react";
import { AlertTriangle } from "lucide-react";

type Theme = "light" | "dark";
function currentTheme(): Theme {
  return typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/**
 * Diagramme Mermaid chargé à la demande (bibliothèque importée seulement quand le bloc approche de l'écran).
 * `securityLevel: "strict"` : Mermaid assainit lui-même le SVG produit (aucun script, aucun HTML des étiquettes).
 */
export function MermaidBlock({ code, caption }: { code: string; caption?: React.ReactNode }) {
  const host = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);
  const [theme, setTheme] = React.useState<Theme>("light");
  const [svg, setSvg] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du thème courant (DOM) après montage
    setTheme(currentTheme());
    const obs = new MutationObserver(() => setTheme(currentTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- repli sans IntersectionObserver
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: theme === "dark" ? "dark" : "neutral", fontFamily: "inherit" });
        const { svg: out } = await mermaid.render(`mmd-${uid}-${theme}`, code);
        if (!cancelled) {
          setSvg(out);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message.split("\n")[0] : "Diagramme invalide.");
        document.querySelectorAll(`#dmmd-${uid}-${theme}`).forEach((n) => n.remove());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [visible, code, theme, uid]);

  return (
    <figure className="my-0">
      <div ref={host} className="overflow-x-auto rounded-lg border border-border bg-surface p-4" role="img" aria-label={caption ? undefined : "Diagramme"}>
        {error ? (
          <div className="flex gap-2 text-sm text-fg" role="alert">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
            <div>
              <p className="font-semibold">Le diagramme n&apos;a pas pu être affiché.</p>
              <p className="text-muted">{error}</p>
              <pre className="mt-2 overflow-x-auto rounded-sm bg-surface-2 p-2 font-mono text-xs">{code}</pre>
            </div>
          </div>
        ) : svg ? (
          <div className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="flex h-24 items-center justify-center text-sm text-muted" aria-live="polite">
            Chargement du diagramme…
          </div>
        )}
      </div>
      {caption ? <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
