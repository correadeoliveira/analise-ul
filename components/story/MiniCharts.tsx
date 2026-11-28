import { meta } from "@/lib/dataset";
import { shortLabel } from "@/lib/labels";
import type { Quote } from "@/lib/themes";

export type MiniRow = { key: string; label: string; n: number; tone?: "on" | "warn" | "quiet" };

export function MiniBars({
  rows,
  max = meta.n,
  unit,
  format,
}: {
  rows: MiniRow[];
  max?: number;
  unit?: string;
  format?: (n: number) => string;
}) {
  return (
    <div className="mini-bars">
      {rows.map((row) => (
        <div key={row.key} className="mini-bar" data-tone={row.tone ?? "on"}>
          <span className="mini-label">{row.label}</span>
          <span className="mini-track">
            <i style={{ width: `${Math.max(3, (row.n / max) * 100)}%` }} />
          </span>
          <b>{format ? format(row.n) : row.n}</b>
        </div>
      ))}
      {unit ? <p className="mini-unit">{unit}</p> : null}
    </div>
  );
}

export function MiniWeek({ grid }: { grid: { day: string; period: string; n: number }[][] }) {
  const max = Math.max(1, ...grid.flat().map((c) => c.n));
  return (
    <div className="mini-week" role="table" aria-label="Pessoas livres por faixa">
      <span />
      {meta.periods.map((p) => (
        <span key={p} className="h">
          {p}
        </span>
      ))}
      {grid.map((row) => (
        <Row key={row[0].day} row={row} max={max} />
      ))}
    </div>
  );
}

function Row({ row, max }: { row: { day: string; period: string; n: number }[]; max: number }) {
  return (
    <>
      <span className="h">{shortLabel(row[0].day)}</span>
      {row.map((cell) => (
        <span
          key={cell.period}
          className="cell"
          style={{ ["--w" as string]: Math.round((cell.n / max) * 100) }}
          data-strong={cell.n / max > 0.6 || undefined}
          title={`${cell.day} ${cell.period.toLowerCase()}: ${cell.n}`}
        >
          {cell.n}
        </span>
      ))}
    </>
  );
}

export function Voice({ quote }: { quote: Quote | null }) {
  if (!quote) return null;
  return (
    <blockquote className="voice">
      <p>“{quote.text}”</p>
      <footer>Um membro</footer>
    </blockquote>
  );
}
