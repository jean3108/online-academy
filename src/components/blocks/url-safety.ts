/**
 * Validation des URL saisies par les enseignants (vidéo, image, fichier, embed). Refuse `javascript:`, `data:`,
 * `vbscript:`, `blob:`, etc. Ne retourne que des URL http(s) absolues ou des chemins relatifs au site.
 */
export function safeHttpUrl(input: string | undefined | null, opts: { allowRelative?: boolean; httpsOnly?: boolean } = {}): string | null {
  const raw = (input ?? "").trim();
  if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return null;
  if (opts.allowRelative && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) return raw;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || (url.protocol === "http:" && !opts.httpsOnly)) return url.toString();
  } catch {
    /* URL invalide */
  }
  return null;
}

export type VideoSource =
  | { kind: "youtube"; id: string; embedUrl: string; label: string }
  | { kind: "vimeo"; id: string; embedUrl: string; label: string }
  | { kind: "peertube"; id: string; embedUrl: string; label: string }
  | { kind: "file"; url: string; label: string };

const YT_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"]);
const FILE_EXT = /\.(mp4|webm|ogv|ogg|m4v)$/i;

/** Analyse une URL de vidéo. Retourne `null` si elle n'est pas reconnue ou pas sûre. */
export function parseVideoUrl(input: string): VideoSource | null {
  const safe = safeHttpUrl(input, { allowRelative: true });
  if (!safe) return null;
  if (safe.startsWith("/")) return FILE_EXT.test(safe.split("?")[0]) ? { kind: "file", url: safe, label: "Vidéo" } : null;
  const url = new URL(safe);
  const host = url.hostname.toLowerCase();
  const ID = /^[A-Za-z0-9_-]{6,20}$/;

  if (host === "youtu.be") {
    const id = url.pathname.split("/")[1] ?? "";
    return ID.test(id) ? yt(id) : null;
  }
  if (YT_HOSTS.has(host)) {
    const v = url.searchParams.get("v");
    if (v && ID.test(v)) return yt(v);
    const m = /^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{6,20})/.exec(url.pathname);
    return m ? yt(m[1]) : null;
  }
  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const m = /(?:^|\/)(?:video\/)?(\d{5,12})(?:\/([0-9a-f]{6,16}))?(?:\/|$)/.exec(url.pathname);
    if (!m) return null;
    const hash = m[2] ?? url.searchParams.get("h");
    const q = hash && /^[0-9a-f]{6,16}$/.test(hash) ? `?h=${hash}&autoplay=1&dnt=1` : "?autoplay=1&dnt=1";
    return { kind: "vimeo", id: m[1], embedUrl: `https://player.vimeo.com/video/${m[1]}${q}`, label: "Vimeo" };
  }
  if (FILE_EXT.test(url.pathname)) return { kind: "file", url: url.toString(), label: "Vidéo" };
  // PeerTube : /w/<id> ou /videos/watch/<uuid> (instance quelconque).
  const pt = /^\/(?:w|videos\/watch)\/([A-Za-z0-9-]{6,40})\/?$/.exec(url.pathname);
  if (pt) return { kind: "peertube", id: pt[1], embedUrl: `https://${url.host}/videos/embed/${pt[1]}?autoplay=1`, label: "PeerTube" };
  if (url.pathname.startsWith("/videos/embed/")) return { kind: "peertube", id: url.pathname.split("/").pop() ?? "", embedUrl: url.toString(), label: "PeerTube" };
  return null;
}

function yt(id: string): VideoSource {
  return { kind: "youtube", id, embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, label: "YouTube" };
}

/** Hôtes d'embed pour lesquels `allow-same-origin` est accordé dans le sandbox (le reste est isolé en origine opaque). */
const TRUSTED_EMBED_HOSTS = [
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "codepen.io",
  "codesandbox.io",
  "stackblitz.com",
  "jsfiddle.net",
  "trinket.io",
  "replit.com",
  "www.figma.com",
  "docs.google.com",
  "observablehq.com",
  "www.loom.com",
  "scribehow.com",
];

export function isTrustedEmbedHost(host: string): boolean {
  const h = host.toLowerCase();
  return TRUSTED_EMBED_HOSTS.some((t) => h === t || h.endsWith(`.${t}`));
}
