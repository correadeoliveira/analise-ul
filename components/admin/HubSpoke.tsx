import { ChipList, PersonChip } from "@/components/admin/PersonChip";
import { around, SvgPerson } from "@/components/admin/SvgPerson";
import { org } from "@/lib/org";

const HUB = { x: 340, y: 330, r: 82 };
const CELL_R = 100;
const SHORT: Record<string, [string, string]> = {
  "leste-fds": ["Zona Leste", "fim de semana"],
  "leste-semana": ["Zona Leste", "dias úteis"],
  rede: ["ABC, Oeste", "e outras"],
};

/** Coordenação central e células locais. */
export function HubSpoke() {
  const { cells, secretaria } = org.cells;
  const spots = around(HUB.x, HUB.y, 205, cells.length, -90);
  return (
    <div className="hub">
      <svg viewBox="0 0 680 560" className="svg-diagram" role="img" aria-label="Rede de células">
        {spots.map((s, i) => {
          const dx = s.x - HUB.x;
          const dy = s.y - HUB.y;
          const d = Math.hypot(dx, dy);
          return (
            <line
              key={cells[i].id}
              x1={HUB.x + (dx / d) * HUB.r}
              y1={HUB.y + (dy / d) * HUB.r}
              x2={s.x - (dx / d) * CELL_R}
              y2={s.y - (dy / d) * CELL_R}
              className="spoke"
            />
          );
        })}
        <circle cx={HUB.x} cy={HUB.y} r={HUB.r} className="circle-general" />
        <text x={HUB.x} y={HUB.y - 12} className="svg-title">
          Coordenação
        </text>
        <text x={HUB.x} y={HUB.y + 8} className="svg-sub">
          Administrador e
        </text>
        <text x={HUB.x} y={HUB.y + 24} className="svg-sub">
          secretaria central
        </text>
        {cells.map((c, i) => {
          const s = spots[i];
          const ordered = [
            ...(c.leader ? [c.leader.person] : []),
            ...c.members.filter((p) => p.id !== c.leader?.person.id),
          ];
          const pos = around(s.x, s.y, 70, ordered.length, -90);
          const [l1, l2] = SHORT[c.id] ?? [c.label, ""];
          return (
            <g key={c.id}>
              <circle cx={s.x} cy={s.y} r={CELL_R} className="circle-sub" />
              <text x={s.x} y={s.y - 6} className="svg-title">
                {l1}
              </text>
              <text x={s.x} y={s.y + 12} className="svg-sub">
                {l2}
              </text>
              {ordered.map((p, j) => (
                <SvgPerson
                  key={p.id}
                  person={p}
                  x={pos[j].x}
                  y={pos[j].y}
                  role={j === 0 && c.leader ? "leader" : "member"}
                  note={j === 0 && c.leader ? "líder da célula" : undefined}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="hub-cards">
        {secretaria ? (
          <div className="hub-card" data-tone="hub">
            <b>Secretaria central</b>
            <span>agenda comum, materiais e encontro geral trimestral</span>
            <PersonChip person={secretaria.person} strong note="secretaria" />
          </div>
        ) : null}
        {cells.map((c) => (
          <div key={c.id} className="hub-card">
            <b>
              {c.label} · {c.members.length}
            </b>
            <span>{c.detail}</span>
            {c.leader ? (
              <PersonChip
                person={c.leader.person}
                strong
                note={c.leader.inPool ? "líder" : "líder, fora do grupo de liderança"}
              />
            ) : null}
            <ChipList people={c.members.filter((p) => p.id !== c.leader?.person.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
