import { describe, expect, it } from "vitest";
import { hashPassword, needsRehash, verifyPassword } from "../../src/lib/auth/password";
import { generateToken, hashToken, isWellFormedToken } from "../../src/lib/auth/tokens";
import { homeForRole, postLoginRedirect, safeNextPath } from "../../src/lib/auth/redirect";
import { loginSchema, registerSchema, resetPasswordSchema } from "../../src/lib/auth/validation";

describe("mots de passe", () => {
  it("produit un hash auto-descriptif, salé, vérifiable", async () => {
    const a = await hashPassword("correct horse");
    const b = await hashPassword("correct horse");
    expect(a).toMatch(/^scrypt\$N=16384,r=8,p=1\$[\w-]+\$[\w-]+$/);
    expect(a).not.toBe(b);
    expect(await verifyPassword("correct horse", a)).toBe(true);
    expect(await verifyPassword("correct horsE", a)).toBe(false);
    expect(needsRehash(a)).toBe(false);
  });
  it("refuse les hash absents, mal formés ou aux paramètres abusifs", async () => {
    expect(await verifyPassword("x", null)).toBe(false);
    expect(await verifyPassword("x", "n'importe quoi")).toBe(false);
    expect(await verifyPassword("x", "scrypt$N=1073741824,r=8,p=1$aaaaaaaaaaaa$bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb")).toBe(false);
  });
});

describe("jetons", () => {
  it("génère 43 caractères base64url uniques et hache en SHA-256", () => {
    const a = generateToken();
    expect(a).toHaveLength(43);
    expect(isWellFormedToken(a)).toBe(true);
    expect(generateToken()).not.toBe(a);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(a)).not.toContain(a);
  });
  it("rejette les valeurs mal formées", () => {
    for (const bad of [undefined, "", "abc", "a".repeat(44), `${"a".repeat(42)}!`]) expect(isWellFormedToken(bad)).toBe(false);
  });
});

describe("safeNextPath (anti open redirect)", () => {
  it("accepte les chemins internes", () => {
    expect(safeNextPath("/tableau-de-bord")).toBe("/tableau-de-bord");
    expect(safeNextPath("/apprendre/js/intro?x=1#a")).toBe("/apprendre/js/intro?x=1#a");
  });
  it.each([
    "//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "evil.com", "", "/\t/evil.com",
    "/api/auth/google", "/connexion", "/connexion?next=/x", "/reinitialiser/abc", "///evil.com", "/\u0000",
  ])("refuse %j", (value) => {
    expect(safeNextPath(value)).toBeNull();
  });
  it("refuse les non-chaînes et les valeurs trop longues", () => {
    expect(safeNextPath(undefined)).toBeNull();
    expect(safeNextPath(42)).toBeNull();
    expect(safeNextPath(`/${"a".repeat(2000)}`)).toBeNull();
  });
  it("choisit la destination selon le rôle", () => {
    expect(homeForRole("student")).toBe("/tableau-de-bord");
    expect(homeForRole("teacher")).toBe("/enseignant");
    expect(homeForRole("admin")).toBe("/admin");
    expect(postLoginRedirect("admin", "/cours")).toBe("/cours");
    expect(postLoginRedirect("admin", "//evil.com")).toBe("/admin");
  });
});

describe("validation des formulaires", () => {
  it("normalise l'e-mail et impose 8 caractères + CGU", () => {
    const ok = registerSchema.safeParse({ name: "Ada Lovelace", email: "  Ada@Example.COM ", password: "12345678", terms: "on" });
    expect(ok.success && ok.data.email).toBe("ada@example.com");
    expect(registerSchema.safeParse({ name: "Ada", email: "a@b.fr", password: "1234567", terms: "on" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "Ada", email: "a@b.fr", password: "12345678", terms: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "pas-un-mail", password: "x" }).success).toBe(false);
  });
  it("exige deux mots de passe identiques à la réinitialisation", () => {
    expect(resetPasswordSchema.safeParse({ token: "t", password: "12345678", confirm: "12345679" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ token: "t", password: "12345678", confirm: "12345678" }).success).toBe(true);
  });
});
