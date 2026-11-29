"use client";

import { useState } from "react";
import { ChipList } from "@/components/admin/PersonChip";
import { publicFrontMatrix } from "@/lib/content";
import { frontById } from "@/lib/dataset";
import { frontShort, shortLabel } from "@/lib/labels";

const { publics, fronts, cells } = publicFrontMatrix();
const max = Math.max(1, ...cells.flat().map((c) => c.n));

export function PublicMatrix() {
  const top = [...cells.flat()].sort((a, b) => b.n - a.n)[0];
  const [pick, setPick] = useState({ publico: top.publico, front: top.front });
  const cell = cells.flat().find((c) => c.publico === pick.publico && c.front === pick.front);

  return (
    <div className="pm">
      <div className="pm-scroll">
        <table className="pm-table" aria-label="Membros por público e frente">
          <thead>
            <tr>
              <th scope="col">Público</th>
              {fronts.map((f) => (
                <th key={f.id} scope="col" title={frontById(f.id)?.label}>
                  <span>{frontShort(f.id, f.id)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {publics.map((pub, r) => (
              <tr key={pub.label}>
                <th scope="row">
                  {shortLabel(pub.label)} <em>{pub.n}</em>
                </th>
                {cells[r].map((c) => {
                  const on = c.publico === pick.publico && c.front === pick.front;
                  return (
                    <td key={c.front}>
                      <button
                        type="button"
                        className="pm-cell"
                        style={{ ["--w" as string]: Math.round((c.n / max) * 100) }}
                        data-strong={c.n / max > 0.55 || undefined}
                        data-affinity={(c.n >= 3 && c.lift >= 1.5) || undefined}
                        data-on={on || undefined}
                        aria-pressed={on}
                        title={`${c.n} dialogam com ${pub.label.toLowerCase()} e querem ${frontShort(c.front, c.front)}`}
                        onClick={() => setPick({ publico: c.publico, front: c.front })}
                      >
                        {c.n || ""}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cell ? (
        <div className="pm-pick" aria-live="polite">
          <p>
            <b>
              {cell.n} {cell.n === 1 ? "membro dialoga" : "membros dialogam"} com{" "}
              {cell.publico.toLowerCase()} e {cell.n === 1 ? "quer" : "querem"}{" "}
              {frontShort(cell.front, cell.front)}.
            </b>{" "}
            {cell.lift >= 1.5
              ? `Afinidade ${cell.lift.toFixed(1).replace(".", ",")} vezes acima do acaso.`
              : cell.lift > 0
                ? "Afinidade próxima do esperado."
                : ""}
          </p>
          <ChipList people={cell.people} />
        </div>
      ) : null}
      <p className="diagram-key">
        Número de membros que dialogam com o público e marcaram a frente. Contorno escuro: afinidade
        pelo menos 1,5 vez maior do que se público e frente fossem independentes. Clique numa célula
        para ver quem são.
      </p>
    </div>
  );
}
