import { test, expect } from "@playwright/test";
import { createClient } from "@libsql/client";

const db = () => createClient({ url: process.env.DATABASE_URL ?? "file:./data/local.db" });

async function lastEmailLink(to: string, contains: string): Promise<string> {
  const client = db();
  const rs = await client.execute({ sql: 'select html from email_outbox where "to" = ? order by created_at desc, rowid desc', args: [to] });
  client.close();
  for (const row of rs.rows) {
    const match = /href="(https?:\/\/[^"]+)"/g;
    const html = String(row.html);
    let m: RegExpExecArray | null;
    while ((m = match.exec(html))) if (m[1].includes(contains)) return m[1].replace(/&amp;/g, "&");
  }
  throw new Error("lien introuvable");
}

test("parcours d'authentification complet", async ({ page }) => {
  test.setTimeout(120_000);
  const stamp = Date.now();
  const email = `e2e-${stamp}@example.com`;
  const devEmail = `dev-${stamp}@example.com`;
  const password = "motdepasse-1";
  const newPassword = "nouveau-mdp-2";

  // Inscription
  await page.goto("/inscription?next=/cours");
  await page.getByLabel("Nom complet").fill("Test Playwright");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByLabel(/J.accepte/).check();
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/cours$/);

  // Déconnexion (cookie effacé) puis /parametres redirige vers /connexion
  await page.context().clearCookies();
  await page.goto("/parametres");
  await expect(page).toHaveURL(/\/connexion/);
  await page.goto("/connexion?next=/parametres");

  // Mauvais mot de passe puis bon
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill("faux-faux-faux");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByText("Adresse e-mail ou mot de passe incorrect.")).toBeVisible();
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/parametres$/);
  await expect(page.getByRole("heading", { name: "Paramètres" })).toBeVisible({ timeout: 30_000 });

  // Liaison du fournisseur dev
  await page.getByRole("link", { name: /Lier/ }).click();
  await page.getByLabel("Adresse e-mail").fill(devEmail);
  await page.getByLabel("Nom affiché").fill("Compte Dev");
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page).toHaveURL(/\/parametres\?message=compte_lie/);
  await expect(page.getByText("Lié (")).toBeVisible();
  await page.screenshot({ path: "/tmp/claude-0/s/959989336553/scratchpad/parametres.png", fullPage: true });

  // Déliaison
  await page.getByRole("button", { name: /Délier/ }).click();
  await expect(page.getByText("Le compte a été délié de votre profil.")).toBeVisible();

  // Connexion via le fournisseur dev (nouveau compte)
  await page.context().clearCookies();
  await page.goto("/connexion?next=/mes-cours");
  await page.getByRole("link", { name: /Compte de test/ }).click();
  await page.getByLabel("Adresse e-mail").fill(devEmail);
  await page.getByLabel("Nom affiché").fill("Compte Dev");
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page).toHaveURL(/\/mes-cours$/);

  // Mot de passe oublié → lien lu dans email_outbox
  await page.context().clearCookies();
  await page.goto("/mot-de-passe-oublie");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByRole("button", { name: "Envoyer le lien" }).click();
  await expect(page.getByText("Si un compte correspond")).toBeVisible();
  const link = await lastEmailLink(email, "/reinitialiser/");
  await page.goto(link);
  await page.getByLabel("Nouveau mot de passe").fill(newPassword);
  await page.getByLabel("Confirmer le mot de passe").fill(newPassword);
  await page.getByRole("button", { name: "Changer mon mot de passe" }).click();
  await expect(page).toHaveURL(/\/connexion\?message=mot_de_passe_modifie/);

  // Lien à usage unique
  await page.goto(link);
  await expect(page.getByRole("heading", { name: "Lien invalide" })).toBeVisible();

  // Connexion avec le nouveau mot de passe
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(newPassword);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/tableau-de-bord$/);
});
