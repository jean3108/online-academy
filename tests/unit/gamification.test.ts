import { describe, expect, it } from "vitest";
import { BADGES } from "@/lib/gamification/badges";
import { dayKey, levelForXp, previousDayKey, publicName, startOfWeek, xpForLevel } from "@/lib/gamification/levels";

describe("niveaux", () => {
  it("calcule le niveau et la progression", () => {
    expect(levelForXp(0)).toMatchObject({ level: 1, xpInLevel: 0, xpForNext: 100 });
    expect(levelForXp(100).level).toBe(2);
    expect(levelForXp(299).level).toBe(2);
    expect(levelForXp(300).level).toBe(3);
    expect(xpForLevel(4)).toBe(600);
    expect(levelForXp(-5).level).toBe(1);
  });
});

describe("jours (Europe/Paris)", () => {
  it("utilise le jour calendaire de Paris", () => {
    expect(dayKey(new Date("2026-12-10T23:30:00Z"))).toBe("2026-12-11");
    expect(dayKey(new Date("2026-07-10T21:30:00Z"))).toBe("2026-07-10");
    expect(previousDayKey("2026-03-01")).toBe("2026-02-28");
  });
  it("démarre la semaine le lundi à minuit (Paris)", () => {
    const start = startOfWeek(new Date("2026-12-11T10:00:00Z")); // vendredi
    expect(start.toISOString()).toBe("2026-12-06T23:00:00.000Z"); // lundi 7 déc. 00:00 CET
    const summer = startOfWeek(new Date("2026-07-15T10:00:00Z"));
    expect(summer.toISOString()).toBe("2026-07-12T22:00:00.000Z"); // lundi 13 juil. 00:00 CEST
  });
});

describe("noms publics et badges", () => {
  it("affiche prénom + initiale", () => {
    expect(publicName("Camille Dupont-Martin")).toBe("Camille D.");
    expect(publicName("Sam")).toBe("Sam");
    expect(publicName("  ")).toBe("Anonyme");
  });
  it("a un catalogue cohérent", () => {
    expect(new Set(BADGES.map((b) => b.key)).size).toBe(BADGES.length);
    expect(BADGES.length).toBeGreaterThanOrEqual(15);
  });
});
