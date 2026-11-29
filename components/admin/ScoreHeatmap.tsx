"use client";

import { useState } from "react";
import type { Criterion, ScoreRow } from "@/lib/org";

function mean(row: ScoreRow, criteria: Criterion[]): number {
  return criteria.reduce((s, c) => s + (row.scores[c.id]?.[0] ?? 0), 0) / criteria.length;
}

export function ScoreHeatmap({
  rows,
  criteria,
  rowLabel = "Opção",
  note = "Notas de 1 a 5 dadas pela consultoria a partir dos dados do Formularium. Clique numa célula para ver a justificativa.",
}: {
  rows: ScoreRow[];
  criteria: Criterion[];
  rowLabel?: string;
  note?: string;
}) {
  const [pick, setPick] = useState<{ row: string; crit: string }>({
    row: rows.find((r) => r.recommended)?.id ?? rows[0].id,
    crit: criteria[0].id,
  });
  const row = rows.find((r) => r.id === pick.row);
  const crit = criteria.find((c) => c.id === pick.crit);
  const cell = row?.scores[pick.crit];

  return (
    <div className="score">
      <div className="score-scroll">
        <table className="score-table">
          <thead>
            <tr>
              <th scope="col">{rowLabel}</th>
              {criteria.map((c) => (
                <th key={c.id} scope="col" title={c.detail}>
                  {c.label}
                </th>
              ))}
              <th scope="col">Média</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const m = mean(r, criteria);
              return (
                <tr key={r.id} data-rec={r.recommended || undefined} data-base={r.id === "hoje" || undefined}>
                  <th scope="row">{r.label}</th>
                  {criteria.map((c) => {
                    const [v, note] = r.scores[c.id] ?? [0, ""];
                    const on = pick.row === r.id && pick.crit === c.id;
                    return (
                      <td key={c.id}>
                        <button
                          type="button"
                          className="score-cell"
                          style={{ ["--w" as string]: Math.round(((v - 1) / 4) * 88) }}
                          data-strong={v >= 4 || undefined}
                          data-low={v <= 2 || undefined}
                          data-on={on || undefined}
                          aria-pressed={on}
                          title={note}
                          onClick={() => setPick({ row: r.id, crit: c.id })}
                        >
                          {v}
                        </button>
                      </td>
                    );
                  })}
                  <td className="score-mean">{m.toFixed(1).replace(".", ",")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="score-note" aria-live="polite">
        {row && crit && cell ? (
          <>
            <b>
              {row.label} · {crit.label}: {cell[0]} de 5.
            </b>{" "}
            {cell[1]} <span>Critério: {crit.detail}.</span>
          </>
        ) : null}
      </p>
      <p className="diagram-key">{note}</p>
    </div>
  );
}
