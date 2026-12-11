import { describe, expect, it } from "vitest";
import { themeToCss, sanitizeTokenValue } from "../../src/lib/theme/css";
import { THEME_PRESET_LIST, auditTokens, DEFAULT_DARK, DEFAULT_LIGHT } from "../../src/lib/theme";
import { safeInternalPath } from "../../src/lib/utils";

describe("themeToCss", () => {
  it("rejette les injections CSS", () => {
    const css = themeToCss({
      light: { primary: "red;} body{display:none", bg: "url(javascript:1)", radius: "1px;x:y", "font-body": "Inter, sans-serif;}</style>", shadow: "0 0 0 red) ; @import" },
      dark: { text: "#fff", "bg-subtle": "expression(alert(1))" },
    });
    expect(css).not.toMatch(/display:none|javascript|expression|@import|<\/style>/);
    expect(css).toContain("--text:#fff");
  });
  it("accepte les valeurs légitimes", () => {
    expect(sanitizeTokenValue("primary", "#3a10e5")).toBe("#3a10e5");
    expect(sanitizeTokenValue("shadow", "0 2px 8px rgb(0 0 0 / 0.4)")).not.toBeNull();
    expect(sanitizeTokenValue("font-display", '"Fraunces", ui-serif, Georgia, serif')).not.toBeNull();
  });
  it("tous les préréglages passent l'audit AA", () => {
    for (const p of THEME_PRESET_LIST) {
      expect(auditTokens({ ...DEFAULT_LIGHT, ...p.theme.light })).toEqual([]);
      expect(auditTokens({ ...DEFAULT_DARK, ...p.theme.dark })).toEqual([]);
    }
  });
});

describe("safeInternalPath", () => {
  it("refuse les redirections externes", () => {
    expect(safeInternalPath("//evil.com")).toBe("/");
    expect(safeInternalPath("https://evil.com")).toBe("/");
    expect(safeInternalPath("/\\evil.com")).toBe("/");
    expect(safeInternalPath("/cours?x=1")).toBe("/cours?x=1");
  });
});
