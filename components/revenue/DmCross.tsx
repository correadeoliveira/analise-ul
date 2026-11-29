import { dmCross } from "@/lib/revenue";
import { shortLabel } from "@/lib/labels";

export function DmCross() {
  const { rows, themes, cells, totals } = dmCross();
  const max = Math.max(1, ...cells.flat().map((c) => c.people.length));
  return (
    <div className="pm">
      <div className="pm-scroll">
        <table className="pm-table xt-table" aria-label="Situação no donativo por sugestão para fortalecê-lo">
          <thead>
            <tr>
              <th scope="col">Situação no donativo</th>
              {themes.map((t) => (
                <th key={t.id} scope="col">
                  <span>{t.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row}>
                <th scope="row">
                  {shortLabel(row)} <em>{totals[r]}</em>
                </th>
                {cells[r].map((c) => (
                  <td key={c.col}>
                    <span
                      className="pm-cell xt-static"
                      style={{ ["--w" as string]: Math.round((c.people.length / max) * 100) }}
                      data-strong={c.people.length / max > 0.55 || undefined}
                      title={c.people.map((p) => p.name).join(", ")}
                    >
                      {c.people.length || ""}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="diagram-key">
        Quantas pessoas de cada situação deram cada sugestão para fortalecer o donativo. Uma resposta
        pode ter mais de um tema. Passe o mouse para ver os nomes.
      </p>
    </div>
  );
}
