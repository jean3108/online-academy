import { describe, expect, it } from "vitest";
import { isTrustedEmbedHost, parseVideoUrl, safeHttpUrl } from "../../src/components/blocks/url-safety";
import { matchesBlank, parseFillText } from "../../src/components/blocks/fill-parse";

describe("safeHttpUrl", () => {
  it("accepte http(s) et chemins relatifs, refuse le reste", () => {
    expect(safeHttpUrl("https://exemple.fr/a?b=1")).toBe("https://exemple.fr/a?b=1");
    expect(safeHttpUrl("/uploads/a.png", { allowRelative: true })).toBe("/uploads/a.png");
    expect(safeHttpUrl("/uploads/a.png")).toBeNull();
    for (const bad of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,<script>", "vbscript:x", "//evil.com/x", "/\\evil.com", " java\nscript:alert(1)", "", "blob:https://x", "file:///etc/passwd"]) {
      expect(safeHttpUrl(bad, { allowRelative: true })).toBeNull();
    }
    expect(safeHttpUrl("http://a.fr", { httpsOnly: true })).toBeNull();
  });
});

describe("parseVideoUrl", () => {
  it("YouTube sous toutes ses formes → nocookie", () => {
    for (const u of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://m.youtube.com/shorts/dQw4w9WgXcQ"]) {
      const v = parseVideoUrl(u);
      expect(v?.kind).toBe("youtube");
      expect(v && "embedUrl" in v && v.embedUrl.startsWith("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ")).toBe(true);
    }
  });
  it("Vimeo, PeerTube, mp4", () => {
    expect(parseVideoUrl("https://vimeo.com/76979871")).toMatchObject({ kind: "vimeo", id: "76979871" });
    expect(parseVideoUrl("https://tube.exemple.org/w/abcDEF123456")).toMatchObject({ kind: "peertube", embedUrl: "https://tube.exemple.org/videos/embed/abcDEF123456?autoplay=1" });
    expect(parseVideoUrl("https://cdn.exemple.fr/cours/intro.mp4")).toMatchObject({ kind: "file" });
    expect(parseVideoUrl("/uploads/intro.webm")).toMatchObject({ kind: "file" });
  });
  it("refuse les URL dangereuses ou inconnues", () => {
    expect(parseVideoUrl("javascript:alert(1)")).toBeNull();
    expect(parseVideoUrl("https://evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("https://www.youtube.com.evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("https://www.youtube.com/watch?v=\"><script>")).toBeNull();
  });
});

describe("embed", () => {
  it("hôtes de confiance (suffixe exact)", () => {
    expect(isTrustedEmbedHost("codepen.io")).toBe(true);
    expect(isTrustedEmbedHost("evil-codepen.io")).toBe(false);
    expect(isTrustedEmbedHost("codepen.io.evil.com")).toBe(false);
  });
});

describe("texte à trous", () => {
  it("découpe et variantes", () => {
    const seg = parseFillText("Le mot {{def|function}} déclare, puis {{return}}.");
    expect(seg.filter((s) => s.kind === "blank")).toEqual([
      { kind: "blank", index: 0, answers: ["def", "function"] },
      { kind: "blank", index: 1, answers: ["return"] },
    ]);
    expect(seg[0]).toEqual({ kind: "text", text: "Le mot " });
    expect(seg.at(-1)).toEqual({ kind: "text", text: "." });
  });
  it("comparaison", () => {
    expect(matchesBlank(" ÉTÉ ", ["été"])).toBe(true);
    expect(matchesBlank("Print", ["print"], true)).toBe(false);
    expect(matchesBlank("", [""], false)).toBe(false);
  });
});
