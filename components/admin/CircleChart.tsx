import { ChipList, PersonChip } from "@/components/admin/PersonChip";
import { around, SvgPerson } from "@/components/admin/SvgPerson";
import { org } from "@/lib/org";
import type { Person } from "@/lib/types";

const C = { x: 340, y: 310, r: 78 };
const SUB_R = 112;
const SLOTS = [
  { x: 160, y: 140 },
  { x: 520, y: 140 },
  { x: 160, y: 480 },
  { x: 520, y: 480 },
];

/** Círculo geral ao centro, círculos de pilar em volta, ligados por elo duplo. */
export function CircleChart() {
  const { circles, outside } = org.circles;
  return (
    <div className="circles">
      <svg viewBox="0 0 680 620" className="svg-diagram" role="img" aria-label="Círculos sociocráticos">
        <defs>
          <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="arrow-teal" />
          </marker>
          <marker id="arrow-brick" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="arrow-brick" />
          </marker>
        </defs>
        {circles.map((c, i) => {
          const s = SLOTS[i];
          const dx = C.x - s.x;
          const dy = C.y - s.y;
          const d = Math.hypot(dx, dy);
          const ux = dx / d;
          const uy = dy / d;
          const nx = -uy * 7;
          const ny = ux * 7;
          const a = { x: s.x + ux * (SUB_R + 6), y: s.y + uy * (SUB_R + 6) };
          const b = { x: C.x - ux * (C.r + 6), y: C.y - uy * (C.r + 6) };
          return (
            <g key={c.unit.id}>
              <line x1={b.x + nx} y1={b.y + ny} x2={a.x + nx} y2={a.y + ny} className="link-lead" markerEnd="url(#arrow-teal)" />
              <line x1={a.x - nx} y1={a.y - ny} x2={b.x - nx} y2={b.y - ny} className="link-rep" markerEnd="url(#arrow-brick)" />
            </g>
          );
        })}
        <circle cx={C.x} cy={C.y} r={C.r} className="circle-general" />
        <text x={C.x} y={C.y - 14} className="svg-title">
          Círculo geral
        </text>
        <text x={C.x} y={C.y + 8} className="svg-sub">
          Administrador,
        </text>
        <text x={C.x} y={C.y + 24} className="svg-sub">
          líderes e representantes
        </text>
        {circles.map((c, i) => {
          const s = SLOTS[i];
          const toCenter = (Math.atan2(C.y - s.y, C.x - s.x) * 180) / Math.PI;
          const ordered: { p: Person; role: "leader" | "rep" | "member" }[] = [
            ...(c.leader ? [{ p: c.leader.person, role: "leader" as const }] : []),
            ...(c.rep ? [{ p: c.rep, role: "rep" as const }] : []),
            ...c.members
              .filter((p) => p.id !== c.leader?.person.id && p.id !== c.rep?.id)
              .map((p) => ({ p, role: "member" as const })),
          ];
          const step = 360 / Math.max(1, ordered.length);
          const pos = around(s.x, s.y, 80, ordered.length, toCenter - step / 2);
          return (
            <g key={c.unit.id}>
              <circle cx={s.x} cy={s.y} r={SUB_R} className="circle-sub" />
              <text x={s.x} y={s.y - 4} className="svg-title">
                {c.unit.label}
              </text>
              <text x={s.x} y={s.y + 14} className="svg-sub">
                {c.members.length} membros
              </text>
              {ordered.map((o, j) => (
                <SvgPerson
                  key={o.p.id}
                  person={o.p}
                  x={pos[j].x}
                  y={pos[j].y}
                  role={o.role}
                  note={o.role === "leader" ? "líder do círculo" : o.role === "rep" ? "representante eleito" : undefined}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="circles-side">
        <p className="diagram-key">
          <span className="key-line" data-tone="lead" /> o líder leva as decisões do círculo geral para o pilar.{" "}
          <span className="key-line" data-tone="rep" /> o representante, eleito pelo círculo, leva a voz dos membros ao círculo geral.
        </p>
        <ul className="circle-list">
          {circles.map((c) => (
            <li key={c.unit.id}>
              <b>{c.unit.label}</b>
              <div className="chips">
                {c.leader ? <PersonChip person={c.leader.person} strong note="líder" /> : null}
                {c.rep ? <PersonChip person={c.rep} note="representante" /> : null}
              </div>
            </li>
          ))}
          {outside.length ? (
            <li>
              <b>Fora dos círculos, em acolhida</b>
              <ChipList people={outside} />
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
