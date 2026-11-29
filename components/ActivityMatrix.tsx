import { frontUsesSkill } from "@/lib/activities";
import { meta } from "@/lib/dataset";
import { frontShort, skillShort } from "@/lib/labels";
import type { Person } from "@/lib/types";

function countHigh(people: Person[], frontId: string, skillId: string): number {
  return people.filter(
    (person) =>
      person.frentes.includes(frontId) && (person.skills[skillId] ?? 0) >= 4,
  ).length;
}

function fill(n: number, max: number): string {
  if (n === 0) return "#E8ECE8";
  const t = max === 0 ? 0 : n / max;
  if (t <= 0.34) return "#C5D8D3";
  if (t <= 0.67) return "#7AA39A";
  return "#0E6B5C";
}

export function ActivityMatrix({
  people,
  frontFilter,
  skillFilter,
  onCell,
}: {
  people: Person[];
  frontFilter: string | null;
  skillFilter: string | null;
  onCell: (frontId: string, skillId: string) => void;
}) {
  const skills = meta.skills;
  const fronts = meta.fronts;
  const counts = fronts.map((front) =>
    skills.map((skill) => countHigh(people, front.id, skill.id)),
  );
  const max = Math.max(1, ...counts.flat());

  const labelW = 118;
  const colW = 28;
  const rowH = 26;
  const headH = 92;
  const width = labelW + skills.length * colW + 8;
  const height = headH + fronts.length * rowH + 6;

  let groupX = labelW;
  const groups = meta.skillGroups.map((group) => {
    const count = skills.filter((s) => s.group === group.id).length;
    const g = { ...group, x: groupX, w: count * colW };
    groupX += g.w;
    return g;
  });

  return (
    <div className="heatmap-scroll matrix-scroll">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Número de pessoas de cada frente com nota 4 ou 5 em cada habilidade"
      >
        {groups.map((group) => (
          <g key={group.id}>
            <text x={group.x + 2} y={14} fill="#5A6574" fontSize="11">
              {group.label}
            </text>
            <line
              x1={group.x}
              x2={group.x + group.w - 4}
              y1={18}
              y2={18}
              stroke="#C3CBC2"
            />
          </g>
        ))}
        {skills.map((skill, i) => {
          const cx = labelW + i * colW + colW / 2;
          const cy = 56;
          return (
            <g key={skill.id}>
              <text
                x={cx}
                y={cy}
                fill="#1A2332"
                fontSize="12"
                textAnchor="middle"
                dominantBaseline="middle"
                transform={`rotate(-90 ${cx} ${cy})`}
              >
                {skillShort(skill.id, skill.label)}
              </text>
            </g>
          );
        })}
        {fronts.map((front, r) => {
          const y = headH + r * rowH;
          return (
            <g key={front.id}>
              <rect
                x={0}
                y={y}
                width={width}
                height={rowH - 1}
                fill={frontFilter === front.id ? "#e4ece9" : "transparent"}
              />
              <text x={4} y={y + 17} fontSize="12" fill="#1A2332">
                {frontShort(front.id, front.label)}
              </text>
              {skills.map((skill, i) => {
                const n = counts[r][i];
                const x = labelW + i * colW;
                const relevant = frontUsesSkill(front.id, skill.id);
                const selected =
                  frontFilter === front.id && skillFilter === skill.id;
                return (
                  <g
                    key={skill.id}
                    onClick={() => onCell(front.id, skill.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      className="heat-cell"
                      x={x}
                      y={y + 2}
                      width={colW - 3}
                      height={rowH - 4}
                      fill={fill(n, max)}
                      stroke={selected ? "#1A2332" : relevant ? "#1A2332" : "none"}
                      strokeWidth={selected ? 2 : relevant ? 1 : 0}
                    >
                      <title>
                        {`${front.label}: ${skill.label} — ${n} ${
                          n === 1 ? "pessoa" : "pessoas"
                        } com nota 4 ou 5`}
                      </title>
                    </rect>
                    {n > 0 ? (
                      <text
                        x={x + (colW - 3) / 2}
                        y={y + 16}
                        fontSize="10"
                        textAnchor="middle"
                        fill={n / max > 0.67 ? "#F3F5F1" : "#1A2332"}
                        style={{ pointerEvents: "none" }}
                      >
                        {n}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
