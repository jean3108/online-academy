/**
 * Importe content/ en base : `npm run content:sync [-- --force] [--course <slug>] [--dry-run] [--root <dossier>]`.
 * Idempotent. Code de sortie 1 si une erreur de validation ou d'écriture est survenue.
 */
import { formatIssue } from "../src/lib/content/types";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // fichier absent : on continue avec l'environnement existant
  }
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

async function main() {
  const { syncContent } = await import("../src/lib/content/sync");
  const { client } = await import("../src/db");
  const summary = await syncContent({ root: arg("root"), course: arg("course"), force: flag("force"), dryRun: flag("dry-run") });
  const label: Record<string, string> = { created: "créé", updated: "mis à jour", unchanged: "inchangé", skipped: "ignoré", error: "ERREUR" };
  const kind: Record<string, string> = { school: "école", course: "cours", program: "parcours" };
  for (const it of summary.items) {
    if (it.status === "unchanged" && !flag("verbose")) continue;
    const st = it.stats ? ` (${it.stats.lessons} leçons, ${it.stats.quizzes} quiz, ${it.stats.faqs} FAQ${it.stats.removedLessons ? `, ${it.stats.removedLessons} leçon(s) supprimée(s)` : ""})` : "";
    console.log(`  ${label[it.status].padEnd(11)} ${kind[it.kind].padEnd(8)} ${it.slug}${st}${it.reason ? ` — ${it.reason}` : ""}`);
  }
  const errors = summary.issues.filter((i) => i.level === "error");
  if (errors.length) {
    console.log(`\n✖ ${errors.length} erreur(s) de validation :`);
    for (const i of errors) console.log(`  ${formatIssue(i)}`);
  }
  if (summary.missingFromFiles.length) console.log(`\nℹ ${summary.missingFromFiles.length} cours importés auparavant n'existent plus dans content/ (conservés en base) : ${summary.missingFromFiles.join(", ")}`);
  const c = summary.counts;
  console.log(`\n${summary.dryRun ? "[simulation] " : ""}Récapitulatif : ${c.created} créé(s), ${c.updated} mis à jour, ${c.unchanged} inchangé(s), ${c.skipped} ignoré(s), ${c.error} en erreur — ${summary.batches} transaction(s), ${(summary.durationMs / 1000).toFixed(1)} s.`);
  client.close();
  process.exit(c.error > 0 || errors.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
