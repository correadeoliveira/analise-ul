import { SEGMENTS, segmentOf } from "@/lib/segments";
import { countMulti } from "@/lib/stats";
import type { Person } from "@/lib/types";

/**
 * Tabela cruzada: em cada perfil de engajamento, a parcela que marcou cada
 * pedido de apoio. Percentual dentro da coluna, para comparar perfis de
 * tamanhos diferentes.
 */
export function NeedsCross({
  people,
  perfil,
  onPerfil,
}: {
  people: Person[];
  perfil: string | null;
  onPerfil: (id: string) => void;
}) {
  const rows = countMulti(people, (p) => p.apoio).filter(
    (r) => !r.key.startsWith("No momento"),
  );
  const columns = SEGMENTS.map((seg) => ({
    ...seg,
    members: people.filter((p) => segmentOf(p) === seg.id),
  }));

  if (rows.length === 0) return <p className="empty">Nada neste recorte.</p>;

  return (
    <div className="cross">
      <table>
        <thead>
          <tr>
            <th scope="col">Pedido de apoio</th>
            <th scope="col">Total</th>
            {columns.map((c) => (
              <th key={c.id} scope="col">
                <button
                  type="button"
                  data-on={perfil === c.id}
                  onClick={() => onPerfil(c.id)}
                  title={c.detail}
                >
                  {c.label} ({c.members.length})
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              <td className="num">{row.n}</td>
              {columns.map((c) => {
                const n = c.members.filter((p) => p.apoio.includes(row.key)).length;
                const share = c.members.length ? n / c.members.length : 0;
                const w = Math.round(share * 85);
                return (
                  <td
                    key={c.id}
                    className="num"
                    style={{ ["--w" as string]: w }}
                    data-strong={share >= 0.6 || undefined}
                    title={`${n} de ${c.members.length}`}
                  >
                    {c.members.length ? `${Math.round(share * 100)}%` : "—"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
