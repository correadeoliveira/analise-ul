import { frontById } from "@/lib/dataset";
import { frontShort } from "@/lib/labels";
import { frontStats, overlapCount, PILLARS, REAL_FRONTS } from "@/lib/org";

function pillarOf(front: string): string {
  return PILLARS.find((p) => p.fronts.includes(front))?.id ?? "";
}

/** Triângulo inferior: quantos membros marcaram as duas frentes. */
export function OverlapMatrix() {
  const max = Math.max(
    1,
    ...REAL_FRONTS.flatMap((a, i) => REAL_FRONTS.slice(0, i).map((b) => overlapCount(a, b))),
  );
  return (
    <div className="ovl-wrap">
      <table className="ovl" aria-label="Membros em comum entre frentes">
        <tbody>
          {REAL_FRONTS.map((a, i) => (
            <tr key={a}>
              <th scope="row" data-pillar={pillarOf(a)} title={frontById(a)?.label}>
                {frontShort(a, a)}
              </th>
              {REAL_FRONTS.slice(0, i + 1).map((b) => {
                if (a === b) {
                  const n = frontStats.find((f) => f.id === a)?.interested.length ?? 0;
                  return (
                    <td key={b} className="ovl-diag" title={`${n} marcaram ${frontShort(a, a)}`}>
                      {n}
                    </td>
                  );
                }
                const n = overlapCount(a, b);
                const same = pillarOf(a) === pillarOf(b);
                return (
                  <td
                    key={b}
                    style={{ ["--w" as string]: Math.round((n / max) * 100) }}
                    data-strong={n / max > 0.6 || undefined}
                    data-same={same || undefined}
                    title={`${n} em ${frontShort(a, a)} e ${frontShort(b, b)}`}
                  >
                    {n || ""}
                  </td>
                );
              })}
            </tr>
          ))}
          <tr className="ovl-foot">
            <th />
            {REAL_FRONTS.map((b) => (
              <th key={b} scope="col" data-pillar={pillarOf(b)}>
                <span>{frontShort(b, b)}</span>
              </th>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="ovl-key">
        Diagonal: quantos marcaram a frente. Demais células: membros em comum. Contorno:
        frentes que caem no mesmo pilar na opção A. Cor do nome: pilar.
      </p>
    </div>
  );
}
