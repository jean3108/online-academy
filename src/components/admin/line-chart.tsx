import type { DayPoint } from "@/lib/admin/stats";

/** Courbe simple en SVG (sans dépendance) avec alternative textuelle et tableau masqué pour les lecteurs d'écran. */
export function LineChart({ title, data, unit }: { title: string; data: DayPoint[]; unit: string }) {
  const W = 600;
  const H = 160;
  const pad = { l: 28, r: 8, t: 10, b: 22 };
  const max = Math.max(1, ...data.map((d) => d.value));
  const niceMax = max <= 4 ? max : Math.ceil(max / 4) * 4;
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, data.length - 1);
  const y = (v: number) => pad.t + (1 - v / niceMax) * (H - pad.t - pad.b);
  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(data.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;
  const total = data.reduce((n, d) => n + d.value, 0);
  const ticks = [0, 0.5, 1].map((t) => Math.round(niceMax * t));
  const fmt = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <figure className="space-y-2">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted">
          {total} {unit} sur 30 jours
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title} : ${total} ${unit} sur les 30 derniers jours`} className="h-auto w-full text-primary">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-border" strokeWidth="1" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-muted" fontSize="11">
              {t}
            </text>
          </g>
        ))}
        <path d={area} fill="currentColor" opacity="0.12" />
        <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (d.value > 0 ? <circle key={d.day} cx={x(i)} cy={y(d.value)} r="2.5" fill="currentColor" /> : null))}
        <text x={pad.l} y={H - 5} className="fill-muted" fontSize="11">
          {fmt(data[0].day)}
        </text>
        <text x={W - pad.r} y={H - 5} textAnchor="end" className="fill-muted" fontSize="11">
          {fmt(data[data.length - 1].day)}
        </text>
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Jour</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <td>{fmt(d.day)}</td>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
