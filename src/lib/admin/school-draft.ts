import type { School } from "@/db/schema";
import type { PresetOption, SchoolDraft } from "@/components/admin/school-editor";
import { DEFAULT_PRESET_ID, THEME_PRESET_LIST } from "@/lib/theme";
import { formFromTheme } from "./theme-builder";

export function presetOptions(): PresetOption[] {
  return THEME_PRESET_LIST.map((p) => {
    const f = formFromTheme({ preset: p.id, ...p.theme });
    return { id: p.id, name: p.name, description: `${p.description} Public : ${p.audience}.`, primary: f.primary, accent: f.accent, radius: f.radius, fontDisplay: f.fontDisplay, fontBody: f.fontBody };
  });
}

export function draftFromSchool(school: School): SchoolDraft {
  return {
    id: school.id,
    name: school.name,
    slug: school.slug,
    shortName: school.shortName ?? "",
    kind: school.kind ?? "",
    sector: school.sector ?? "",
    city: school.city ?? "",
    website: school.website ?? "",
    logoUrl: school.logoUrl ?? "",
    tagline: school.tagline ?? "",
    description: school.description ?? "",
    researchRef: school.researchRef ?? "",
    isPublic: school.isPublic,
    useTheme: Boolean(school.theme),
    brand: formFromTheme(school.theme ?? { preset: DEFAULT_PRESET_ID }),
    source: school.source,
  };
}

export function emptyDraft(overrides: Partial<SchoolDraft> = {}): SchoolDraft {
  return {
    name: "",
    slug: "",
    shortName: "",
    kind: "",
    sector: "",
    city: "",
    website: "",
    logoUrl: "",
    tagline: "",
    description: "",
    researchRef: "",
    isPublic: false,
    useTheme: true,
    brand: formFromTheme({ preset: DEFAULT_PRESET_ID }),
    ...overrides,
  };
}
