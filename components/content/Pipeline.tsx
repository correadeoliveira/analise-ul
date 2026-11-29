import { ChipList } from "@/components/admin/PersonChip";
import { bottleneck, stageRows } from "@/lib/content";
import { people } from "@/lib/dataset";

export function Pipeline() {
  const rows = stageRows();
  const worst = bottleneck(rows);
  const max = Math.max(1, ...rows.map((r) => r.strong.length + r.medium.length));
  return (
    <div className="pipe">
      <ol className="pipe-list">
        {rows.map((row, i) => (
          <li key={row.id} data-tight={row.strong.length <= 2 || undefined}>
            <div className="pipe-head">
              <span className="pipe-n">{i + 1}</span>
              <div>
                <b>{row.label}</b>
                <span>
                  {row.strong.length} com nota 4 ou 5 · {row.medium.length} com nota 3
                </span>
              </div>
            </div>
            <div className="pipe-bar" aria-hidden="true">
              <i data-k="strong" style={{ width: `${(row.strong.length / max) * 100}%` }} />
              <i data-k="medium" style={{ width: `${(row.medium.length / max) * 100}%` }} />
            </div>
            <ChipList people={row.strong} empty="Ninguém com nota 4 ou 5" />
          </li>
        ))}
      </ol>
      <p className="diagram-key">
        Cada etapa usa a maior nota da pessoa entre as habilidades da etapa. Barra escura: nota 4 ou 5.
        Barra clara: nota 3, quem pode ser formado. Em vermelho, etapas com até duas pessoas prontas. O
        gargalo é {worst.label.toLowerCase()}: {worst.strong.length} de {people.length}.
      </p>
    </div>
  );
}
