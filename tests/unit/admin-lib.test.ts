import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/admin/csv";
import { buildSchoolTheme, contrastWarnings, formFromTheme } from "@/lib/admin/theme-builder";
import { loadResearch } from "@/lib/admin/research";
import { THEME_PRESET_LIST } from "@/lib/theme";

describe("csv", () => {
  it("échappe les guillemets et neutralise les formules", () => {
    expect(csvCell('a "b"')).toBe('"a ""b"""');
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell(null)).toBe("");
    expect(toCsv(["a"], [["x,y"]])).toContain('"x,y"');
  });
});

describe("theme-builder", () => {
  it("produit un thème sans avertissement obligatoire à partir d'un préréglage et de couleurs arbitraires", () => {
    for (const preset of ["", THEME_PRESET_LIST[0].id]) {
      const theme = buildSchoolTheme({ preset, primary: "#ffcc00", accent: "#00ccff", radius: 6, fontDisplay: "Fraunces", fontBody: "" });
      expect(contrastWarnings(theme).filter((w) => w.level === "required")).toEqual([]);
      const form = formFromTheme(theme);
      expect(form.radius).toBe(6);
      expect(form.fontDisplay).toBe("Fraunces");
    }
  });
  it("ignore les valeurs invalides", () => {
    const theme = buildSchoolTheme({ preset: "inconnu", primary: "rouge;}", accent: "x", radius: 999, fontDisplay: "a;b{", fontBody: "" });
    expect(JSON.stringify(theme)).not.toContain(";}");
  });
});

describe("research", () => {
  it("lit l'étude de marché sans lever d'exception", () => {
    const all = loadResearch();
    expect(Array.isArray(all)).toBe(true);
    for (const e of all) expect(e.ref).toBe(`${e.region}/${e.slug}`);
  });
});
