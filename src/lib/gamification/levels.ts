/** Niveaux et fuseau horaire : fonctions pures (importables côté client comme côté serveur). */

/** XP total requis pour atteindre le niveau `level` (niveau 1 = 0 XP). */
export function xpForLevel(level: number): number {
  const l = Math.max(1, Math.floor(level));
  return 50 * (l - 1) * l;
}

export interface LevelInfo {
  level: number;
  /** XP accumulé dans le niveau courant. */
  xpInLevel: number;
  /** XP nécessaire pour passer au niveau suivant. */
  xpForNext: number;
  /** Progression dans le niveau, de 0 à 100. */
  pct: number;
}

export function levelForXp(xp: number): LevelInfo {
  const total = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
  let level = 1;
  while (xpForLevel(level + 1) <= total) level++;
  const start = xpForLevel(level);
  const span = xpForLevel(level + 1) - start;
  const xpInLevel = total - start;
  return { level, xpInLevel, xpForNext: span, pct: Math.min(100, Math.round((xpInLevel / span) * 100)) };
}

export const APP_TIME_ZONE = "Europe/Paris";

const dayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

/** Jour calendaire (YYYY-MM-DD) en Europe/Paris. */
export function dayKey(date: Date = new Date()): string {
  return dayFormatter.format(date);
}

/** Jour précédent (YYYY-MM-DD) d'une clé de jour. */
export function previousDayKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10);
}

/** Début (instant) de la semaine courante : lundi 00:00 Europe/Paris. */
export function startOfWeek(now: Date = new Date()): Date {
  const key = dayKey(now);
  const [y, m, d] = key.split("-").map(Number);
  const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // lundi = 0
  const mondayUtc = Date.UTC(y, m - 1, d - dow);
  // On cherche l'instant correspondant à 00:00 Paris ce jour-là (décalage 1 h ou 2 h).
  for (const offsetHours of [2, 1]) {
    const candidate = new Date(mondayUtc - offsetHours * 3600_000);
    if (dayKey(candidate) === new Date(mondayUtc).toISOString().slice(0, 10) && dayKey(new Date(candidate.getTime() - 1)) !== dayKey(candidate)) return candidate;
  }
  return new Date(mondayUtc - 2 * 3600_000);
}

/** « Camille D. » : prénom + initiale du reste du nom (respect de la vie privée). */
export function publicName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Anonyme";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${Array.from(parts[parts.length - 1])[0]?.toLocaleUpperCase("fr-FR") ?? ""}.`;
}
