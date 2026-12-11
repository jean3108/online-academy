/** Durée en heures lisible : « 4 h », « 2,5 h », « 45 min ». */
export function formatHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return "";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  const rounded = Math.round(hours * 10) / 10;
  return `${String(rounded).replace(".", ",")} h`;
}
