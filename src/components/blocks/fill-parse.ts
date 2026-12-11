export type FillSegment = { kind: "text"; text: string } | { kind: "blank"; index: number; answers: string[] };

/** Découpe un texte à trous : `{{réponse}}` ou `{{a|b}}` (variantes acceptées). */
export function parseFillText(text: string): FillSegment[] {
  const segments: FillSegment[] = [];
  const re = /\{\{([^{}]+)\}\}/g;
  let last = 0;
  let index = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) segments.push({ kind: "text", text: text.slice(last, m.index) });
    const answers = m[1].split("|").map((a) => a.trim()).filter((a) => a.length > 0);
    segments.push({ kind: "blank", index: index++, answers: answers.length ? answers : [m[1].trim()] });
    last = m.index + m[0].length;
  }
  if (last < text.length) segments.push({ kind: "text", text: text.slice(last) });
  return segments;
}

const clean = (s: string, caseSensitive: boolean) => {
  const t = s.normalize("NFC").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
  return caseSensitive ? t : t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
};

/** Vrai si `given` correspond à l'une des variantes (casse/accents ignorés sauf pour du code). */
export function matchesBlank(given: string, answers: readonly string[], caseSensitive = false): boolean {
  const g = clean(given, caseSensitive);
  return g.length > 0 && answers.some((a) => clean(a, caseSensitive) === g);
}
