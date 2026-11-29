"use client";

import { useMemo, useRef, useState } from "react";
import { ChipList } from "@/components/admin/PersonChip";
import {
  type CrossCell,
  crosstab,
  DIMENSIONS,
  dimensionById,
  MIN_LIFT,
  MIN_N,
  strongestAssociations,
  SUGGESTED,
} from "@/lib/crosstab";
import type { Person } from "@/lib/types";

const SMALL_BASE = 12;
const GROUPS = [...new Set(DIMENSIONS.map((d) => d.group))];

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function pct(n: number, of: number): string {
  return of ? `${Math.round((n / of) * 100)}%` : "—";
}

function times(lift: number): string {
  return lift.toFixed(1).replace(".", ",");
}

function chance(p: number): string {
  if (p < 0.01) return "menos de 1%";
  return `cerca de ${Math.round(p * 100)}%`;
}

function DimSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="xt-select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {GROUPS.map((group) => (
          <optgroup key={group} label={group}>
            {DIMENSIONS.filter((d) => d.group === group).map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

function bestCell(cells: CrossCell[][]): CrossCell | null {
  const flat = cells.flat().filter((c) => c.n > 0);
  if (!flat.length) return null;
  const strong = flat.filter((c) => c.n >= 3 && c.lift >= 1.5);
  const pool = strong.length ? strong : flat;
  return [...pool].sort((a, b) => a.p - b.p || b.n - a.n)[0];
}

export function Crosstab({ people }: { people: Person[] }) {
  const [ids, setIds] = useState({ a: SUGGESTED[0].a, b: SUGGESTED[0].b });
  const [share, setShare] = useState(false);
  const [pick, setPick] = useState<{ row: string; col: string } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const a = dimensionById(ids.a);
  const b = dimensionById(ids.b);
  const table = useMemo(() => crosstab(a, b, people), [a, b, people]);
  const associations = useMemo(() => strongestAssociations(12), []);

  const choose = (next: { a: string; b: string }, cell?: { row: string; col: string }) => {
    setIds(next);
    setPick(cell ?? null);
  };

  const cell =
    (pick &&
      table.cells.flat().find((c) => c.row === pick.row && c.col === pick.col && c.n > 0)) ||
    bestCell(table.cells);
  const row = cell ? table.rows.find((r) => r.key === cell.row) : null;
  const col = cell ? table.cols.find((c) => c.key === cell.col) : null;

  return (
    <div className="xt">
      <div className="xt-controls" ref={top}>
        <DimSelect label="Linhas" value={ids.a} onChange={(id) => choose({ a: id, b: ids.b })} />
        <button
          type="button"
          className="chip"
          onClick={() => choose({ a: ids.b, b: ids.a }, pick ? { row: pick.col, col: pick.row } : undefined)}
          aria-label="Trocar linhas e colunas"
        >
          ⇄ Trocar
        </button>
        <DimSelect label="Colunas" value={ids.b} onChange={(id) => choose({ a: ids.a, b: id })} />
        <div className="heat-mode" role="group" aria-label="O que mostrar nas células">
          <button
            type="button"
            className="chip"
            data-on={!share}
            aria-pressed={!share}
            onClick={() => setShare(false)}
          >
            Pessoas
          </button>
          <button
            type="button"
            className="chip"
            data-on={share}
            aria-pressed={share}
            onClick={() => setShare(true)}
          >
            % da linha
          </button>
        </div>
      </div>

      <div className="xt-suggest">
        <span>Sugestões:</span>
        {SUGGESTED.map((s) => (
          <button
            key={s.label}
            type="button"
            className="chip"
            data-on={ids.a === s.a && ids.b === s.b}
            onClick={() => choose({ a: s.a, b: s.b })}
          >
            {s.label}
          </button>
        ))}
      </div>

      {ids.a === ids.b ? (
        <p className="xt-warn">Escolha duas perguntas diferentes.</p>
      ) : table.base === 0 ? (
        <p className="xt-warn">Ninguém neste recorte respondeu as duas perguntas.</p>
      ) : (
        <>
          {table.base < SMALL_BASE ? (
            <p className="xt-warn">
              Só {table.base} {table.base === 1 ? "pessoa responde" : "pessoas respondem"} às duas
              perguntas neste recorte. Trate as diferenças como pista, não como conclusão.
            </p>
          ) : null}
          <div className="pm-scroll">
            <table className="pm-table xt-table" aria-label={`${a.label} por ${b.label}`}>
              <thead>
                <tr>
                  <th scope="col">
                    {a.label} <em>× {b.label}</em>
                  </th>
                  {table.cols.map((c) => (
                    <th key={c.key} scope="col" title={`${c.label}: ${c.n}`}>
                      <span>
                        {clip(c.label, 30)} <em>{c.n}</em>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={r.key}>
                    <th scope="row" title={r.label}>
                      {clip(r.label, 44)} <em>{r.n}</em>
                    </th>
                    {table.cells[i].map((c) => {
                      const on = cell?.row === c.row && cell?.col === c.col;
                      const w = r.n ? c.n / r.n : 0;
                      return (
                        <td key={c.col}>
                          <button
                            type="button"
                            className="pm-cell"
                            style={{ ["--w" as string]: Math.round(w * 100) }}
                            data-strong={w > 0.55 || undefined}
                            data-affinity={(c.n >= 3 && c.lift >= 1.5) || undefined}
                            data-on={on || undefined}
                            aria-pressed={on}
                            disabled={c.n === 0}
                            onClick={() => setPick({ row: c.row, col: c.col })}
                          >
                            {c.n ? (share ? pct(c.n, r.n) : c.n) : ""}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {cell && row && col ? (
            <div className="pm-pick" aria-live="polite">
              <p>
                <b>
                  {cell.n} de {row.n} em “{row.label}” também aparecem em “{col.label}” (
                  {pct(cell.n, row.n)}).
                </b>{" "}
                Na base toda são {col.n} de {table.base} ({pct(col.n, table.base)}).{" "}
                {cell.lift >= 1.5 && cell.n >= 3
                  ? `Afinidade ${times(cell.lift)} vezes acima do acaso; a chance de juntar ${cell.n} ou mais por sorte é ${chance(cell.p)}.`
                  : cell.lift <= 0.67
                    ? "Aparecem juntos menos do que o acaso faria esperar."
                    : "Proporção próxima do esperado."}
              </p>
              <ChipList people={cell.people} />
            </div>
          ) : null}
          <p className="diagram-key">
            Cor: parcela da linha que também está na coluna. Contorno escuro: pelo menos 3 pessoas e
            afinidade 1,5 vez acima do que se esperaria se as respostas fossem independentes. Base: quem
            respondeu às duas perguntas ({table.base}). Clique numa célula para ver quem são.
          </p>
        </>
      )}

      <div className="xt-assoc">
        <h3>As associações mais fortes do formulário</h3>
        <p>
          Busca automática em todos os pares de perguntas, na UL inteira: pelo menos {MIN_N} pessoas e
          afinidade {times(MIN_LIFT)} vez acima do acaso, ordenadas pela menor chance de coincidência.
          Com 23 respostas e centenas de comparações, algumas serão sorte: use para decidir o que
          perguntar nas conversas, não para concluir.
        </p>
        <ol>
          {associations.map((x) => (
            <li key={`${x.a.id}-${x.row.key}-${x.b.id}-${x.col.key}`}>
              <button
                type="button"
                onClick={() => {
                  choose({ a: x.a.id, b: x.b.id }, { row: x.row.key, col: x.col.key });
                  top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <span className="xt-assoc-k">
                  {x.a.label} × {x.b.label}
                </span>
                <b>
                  {x.cell.n} de {x.row.n} em “{x.row.label}” também em “{x.col.label}”
                </b>
                <em>
                  {times(x.cell.lift)}× o esperado · acaso {chance(x.cell.p)}
                </em>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
