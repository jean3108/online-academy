"use client";

import { Playground } from "@/components/playground/playground";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PYTHON = `# Modifiez le code puis cliquez sur « Exécuter »
notes = [12, 15, 9, 18, 14]

moyenne = sum(notes) / len(notes)
print(f"Moyenne : {moyenne:.1f}")

for n in notes:
    if n >= moyenne:
        print(n, "→ au-dessus de la moyenne")
`;

const SQL_SETUP = `CREATE TABLE cours (titre TEXT, niveau TEXT, heures INTEGER);
INSERT INTO cours VALUES ('Python : les bases', 'débutant', 12), ('SQL pour tous', 'débutant', 8), ('Algorithmique', 'intermédiaire', 20), ('Réseaux', 'intermédiaire', 16);`;

const SQL = `SELECT niveau, COUNT(*) AS nb_cours, SUM(heures) AS total_heures
FROM cours
GROUP BY niveau
ORDER BY total_heures DESC;`;

const JS = `const mots = ["pratiquer", "comprendre", "progresser"];
console.log(mots.map((m, i) => (i + 1) + ". " + m.toUpperCase()).join("\\n"));`;

/** Démo interactive de l'accueil : du vrai code exécuté dans le navigateur (aucun envoi au serveur). */
export function HomeDemo() {
  return (
    <Tabs defaultValue="python">
      <TabsList aria-label="Choisir un langage">
        <TabsTrigger value="python">Python</TabsTrigger>
        <TabsTrigger value="sql">SQL</TabsTrigger>
        <TabsTrigger value="javascript">JavaScript</TabsTrigger>
      </TabsList>
      <TabsContent value="python">
        <Playground language="python" code={PYTHON} filename="moyenne.py" title="Démo Python" className="my-0" />
      </TabsContent>
      <TabsContent value="sql">
        <Playground language="sql" code={SQL} setup={SQL_SETUP} filename="requete.sql" title="Démo SQL" className="my-0" />
      </TabsContent>
      <TabsContent value="javascript">
        <Playground language="javascript" code={JS} filename="liste.js" title="Démo JavaScript" className="my-0" />
      </TabsContent>
    </Tabs>
  );
}
