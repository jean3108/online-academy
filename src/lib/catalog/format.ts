/** Durée en heures lisible : « 4 h », « 2,5 h », « 45 min ». */
export function formatHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return "";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  const rounded = Math.round(hours * 10) / 10;
  return `${String(rounded).replace(".", ",")} h`;
}

/** Accord seul, sans le nombre : `plural(1, "leçon")` → « leçon », `plural(3, "leçon")` → « leçons ». */
export function plural(count: number, singular: string, pluralForm?: string): string {
  return Math.abs(count) >= 2 ? (pluralForm ?? `${singular}s`) : singular;
}
