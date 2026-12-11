import { StatCard } from "@/components/ui/stat-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert } from "@/components/ui/alert";
import { formatNumber } from "@/lib/utils";
import { summarizePrompt } from "./helpers";
import type { EditorQuiz, QuizStats } from "./types";

const pct = (v: number | null) => (v === null ? "—" : `${formatNumber(Math.round(v))} %`);

export function StatsPanel({ stats, quiz, dirty }: { stats: QuizStats; quiz: EditorQuiz; dirty: boolean }) {
  if (stats.attempts === 0) {
    return <Alert variant="info">Aucun étudiant n&apos;a encore passé ce quiz. Les statistiques apparaîtront après les premières tentatives.</Alert>;
  }
  const mins = stats.avgDurationSec === null ? "—" : `${Math.floor(stats.avgDurationSec / 60)} min ${String(Math.round(stats.avgDurationSec % 60)).padStart(2, "0")} s`;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Tentatives" value={formatNumber(stats.attempts)} hint={`${formatNumber(stats.students)} étudiant(s)`} />
        <StatCard label="Score moyen" value={pct(stats.avgScore)} />
        <StatCard label="Taux de réussite" value={pct(stats.passRate)} />
        <StatCard label="Durée moyenne" value={mins} />
      </div>
      {dirty ? <Alert variant="warning">Des modifications non enregistrées sont en cours : les statistiques portent sur les questions enregistrées.</Alert> : null}
      <Table caption="Taux de réussite par question">
        <TableHeader>
          <TableRow>
            <TableHead>Question</TableHead>
            <TableHead className="text-right">Réponses</TableHead>
            <TableHead className="text-right">Réussite</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quiz.questions.map((q, i) => {
            const st = stats.perQuestion[q.id];
            return (
              <TableRow key={q.id}>
                <TableCell>
                  <span className="text-muted">{i + 1}.</span> {summarizePrompt(q, 90)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{st ? formatNumber(st.answered) : "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{st ? pct(st.successRate) : "—"}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
