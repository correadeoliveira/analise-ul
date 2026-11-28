import { ChipList } from "@/components/admin/PersonChip";
import { around, SvgPerson } from "@/components/admin/SvgPerson";
import { rings } from "@/lib/org";

const CX = 300;
const CY = 300;
const BANDS = [
  { id: "nucleo", outer: 78, dots: 34 },
  { id: "ativos", outer: 152, dots: 116 },
  { id: "pontuais", outer: 226, dots: 190 },
  { id: "acolhida", outer: 292, dots: 260 },
];
/** Espaço livre no topo de cada anel para o rótulo. */
const LABEL_GAP = 46;

export function RingsChart() {
  return (
    <div className="rings">
      <svg viewBox="0 0 600 600" className="svg-diagram" role="img" aria-label="Anéis de engajamento">
        {[...BANDS].reverse().map((b) => (
          <circle key={b.id} cx={CX} cy={CY} r={b.outer} className="ring-band" data-ring={b.id} />
        ))}
        {BANDS.map((b, i) => {
          const ring = rings.find((r) => r.id === b.id);
          if (!ring) return null;
          const n = ring.people.length;
          const inner = i === 0 ? 0 : BANDS[i - 1].outer;
          const labelY = CY - (i === 0 ? 0 : (inner + b.outer) / 2);
          const span = i === 0 ? 360 : 360 - LABEL_GAP * 2;
          const start = i === 0 ? 90 : -90 + LABEL_GAP;
          const step = span / (i === 0 ? Math.max(1, n) : Math.max(1, n - 1));
          const pos =
            i === 0
              ? around(CX, CY + 14, b.dots, n, start)
              : Array.from({ length: n }, (_, j) => {
                  const a = ((start + j * step) * Math.PI) / 180;
                  return { x: CX + b.dots * Math.cos(a), y: CY + b.dots * Math.sin(a) };
                });
          return (
            <g key={b.id}>
              <text x={CX} y={i === 0 ? CY - 44 : labelY} dy="0.35em" className="ring-label">
                {ring.label} · {n}
              </text>
              {ring.people.map((p, j) => (
                <SvgPerson key={p.id} person={p} x={pos[j].x} y={pos[j].y} r={16} />
              ))}
            </g>
          );
        })}
      </svg>
      <ol className="ring-cards">
        {rings.map((r) => (
          <li key={r.id} data-ring={r.id}>
            <header>
              <b>{r.label}</b>
              <span>{r.people.length}</span>
            </header>
            <p>{r.detail}</p>
            <p className="ring-ask">{r.ask}</p>
            <ChipList people={r.people} />
          </li>
        ))}
      </ol>
    </div>
  );
}
