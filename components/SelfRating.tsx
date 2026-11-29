import { initials, meta, people as everyone } from "@/lib/dataset";
import { selfRatings } from "@/lib/stats";
import type { Person } from "@/lib/types";

const GAP = 0.6;

function pos(value: number): string {
  return `${((value - 1) / 4) * 100}%`;
}

function fmt(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function SelfRating({
  people,
  selectedId,
  onPerson,
}: {
  people: Person[];
  selectedId: string | null;
  onPerson: (id: string) => void;
}) {
  const all = selfRatings(everyone);
  const groupMean = all.reduce((s, r) => s + r.mean, 0) / Math.max(1, all.length);
  const rows = selfRatings(people);
  const high = all.filter((r) => r.mean >= groupMean + GAP).length;
  const low = all.filter((r) => r.mean <= groupMean - GAP).length;

  return (
    <div className="sr">
      <p className="sr-summary">
        Média do grupo {fmt(groupMean)}. {high} se avaliam bem acima e {low} bem abaixo dela (mais de{" "}
        {fmt(GAP)} ponto de diferença). Ao comparar pessoas, a nota relativa compensa essa diferença de
        régua.
      </p>
      <ul className="sr-list">
        {rows.map((r) => {
          const tone =
            r.mean >= groupMean + GAP ? "alto" : r.mean <= groupMean - GAP ? "baixo" : undefined;
          return (
            <li key={r.person.id}>
              <button
                type="button"
                className="sr-row"
                data-on={selectedId === r.person.id || undefined}
                onClick={() => onPerson(r.person.id)}
                title={`${r.person.name}: média ${fmt(r.mean)}, desvio ${fmt(r.spread)}, ${r.high} notas 4 ou 5, ${r.low} notas 1 ou 2`}
              >
                <span className="avatar">{initials(r.person.name)}</span>
                <span className="sr-name">{r.person.name}</span>
                <span className="sr-track">
                  <i
                    className="sr-spread"
                    style={{
                      left: pos(Math.max(1, r.mean - r.spread)),
                      right: `calc(100% - ${pos(Math.min(5, r.mean + r.spread))})`,
                    }}
                  />
                  <i className="sr-group" style={{ left: pos(groupMean) }} />
                  <i className="sr-dot" data-tone={tone} style={{ left: pos(r.mean) }} />
                </span>
                <b>{fmt(r.mean)}</b>
                <em data-tone={tone}>{tone === "alto" ? "régua alta" : tone === "baixo" ? "régua baixa" : ""}</em>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="diagram-key">
        Ponto: média das {meta.skills.length} notas que a pessoa se deu, de 1 a 5. Faixa: um desvio-padrão para cada lado.
        Traço vertical: média do grupo. Clique para abrir a ficha.
      </p>
    </div>
  );
}
