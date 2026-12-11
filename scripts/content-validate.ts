/**
 * Valide content/ : `npm run content:validate [-- --course <slug>] [--json] [--root <dossier>]`.
 * Code de sortie 1 s'il y a au moins une erreur (les avertissements ne bloquent pas).
 */
import { loadAllContent } from "../src/lib/content/load";
import { validateContent } from "../src/lib/content/validate";
import { formatIssue, type ContentIssue } from "../src/lib/content/types";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

const content = loadAllContent(arg("root"));
const report = validateContent(content, { course: arg("course") });
const only = arg("course");
const stats = {
  schools: content.schools.length,
  programs: content.programs.length,
  courses: only ? 1 : content.courses.length,
  lessons: content.courses.filter((c) => !only || c.slug === only).reduce((n, c) => n + c.modules.reduce((m, mod) => m + mod.lessons.length, 0), 0),
};

if (flag("json")) {
  console.log(JSON.stringify({ ok: report.errors.length === 0, stats, errors: report.errors, warnings: report.warnings }, null, 2));
  process.exit(report.errors.length ? 1 : 0);
}

const byFile = (list: ContentIssue[]) => [...list].sort((a, b) => a.file.localeCompare(b.file) || (a.line ?? 0) - (b.line ?? 0));
if (report.errors.length) {
  console.log(`\n✖ ${report.errors.length} erreur(s) :\n`);
  for (const i of byFile(report.errors)) console.log(`  ${formatIssue(i)}  [${i.code}]`);
}
if (report.warnings.length && !flag("quiet")) {
  console.log(`\n⚠ ${report.warnings.length} avertissement(s) :\n`);
  for (const i of byFile(report.warnings)) console.log(`  ${formatIssue(i)}`);
}
console.log(
  `\n${report.errors.length ? "✖ Contenu invalide" : "✔ Contenu valide"} — ${stats.schools} école(s), ${stats.programs} parcours, ${stats.courses} cours, ${stats.lessons} leçon(s) ; ${report.errors.length} erreur(s), ${report.warnings.length} avertissement(s).`,
);
process.exit(report.errors.length ? 1 : 0);
