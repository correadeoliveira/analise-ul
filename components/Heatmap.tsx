import { initials, meta, sortedPeople } from "@/lib/dataset";
import { skillShort } from "@/lib/labels";
import { relativeScore, skillMeans } from "@/lib/stats";
import type { Person } from "@/lib/types";

function fill(score: number | null): string {
  if (score == null) return "transparent";
  if (score <= 2) return "#D3E0DC";
  if (score === 3) return "#7AA39A";
  return "#0E6B5C";
}

/** Desvios-padrão em relação à média da própria pessoa. */
function fillRelative(z: number | null): string {
  if (z == null) return "transparent";
  if (z >= 1) return "#0E6B5C";
  if (z >= 0.3) return "#7AA39A";
  if (z > -0.3) return "#D3E0DC";
  return "#EADBD6";
}

function signed(z: number): string {
  const text = Math.abs(z).toFixed(1).replace(".", ",");
  return z >= 0 ? `+${text}` : `−${text}`;
}

export function Heatmap({
  people,
  selectedId,
  skillFilter,
  onPerson,
  onSkill,
  relative = false,
}: {
  people: Person[];
  selectedId: string | null;
  skillFilter: string | null;
  onPerson: (id: string) => void;
  onSkill: (id: string) => void;
  relative?: boolean;
}) {
  const rows = sortedPeople(people);
  const skills = meta.skills;
  const means = skillMeans(people);
  const labelW = 148;
  const colW = 28;
  const rowH = 22;
  const headH = 92;
  const footH = 22;
  const width = labelW + skills.length * colW + 8;
  const height = headH + rows.length * rowH + footH + 6;

  let groupX = labelW;
  const groups = meta.skillGroups.map((group) => {
    const count = skills.filter((s) => s.group === group.id).length;
    const g = { ...group, x: groupX, w: count * colW };
    groupX += g.w;
    return g;
  });

  return (
    <div className="heatmap-scroll">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Notas de habilidade de cada pessoa, de 1 a 5"
      >
        {groups.map((group) => (
          <g key={group.id}>
            <text
              x={group.x + 2}
              y={14}
              fill="#5A6574"
              fontSize="11"
            >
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
            <g
              key={skill.id}
              onClick={() => onSkill(skill.id)}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={labelW + i * colW}
                y={20}
                width={colW}
                height={headH - 22}
                fill={skillFilter === skill.id ? "#e4ece9" : "transparent"}
              />
              <text
                x={cx}
                y={cy}
                fill={skillFilter === skill.id ? "#0E6B5C" : "#1A2332"}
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
        {rows.map((person, r) => {
          const y = headH + r * rowH;
          const shortName =
            person.name.length > 20
              ? `${person.name.slice(0, 18)}…`
              : person.name;
          return (
            <g key={person.id}>
              <rect
                x={0}
                y={y}
                width={width}
                height={rowH - 1}
                fill={selectedId === person.id ? "#e4ece9" : "transparent"}
                onClick={() => onPerson(person.id)}
                style={{ cursor: "pointer" }}
              />
              <rect x={2} y={y + 3} width={16} height={16} fill="#d5e4e0" />
              <text
                x={10}
                y={y + 15}
                fontSize="11"
                textAnchor="middle"
                fill="#1A2332"
                style={{ pointerEvents: "none" }}
              >
                {initials(person.name)}
              </text>
              <text
                x={22}
                y={y + 16}
                fontSize="12"
                fill="#1A2332"
                onClick={() => onPerson(person.id)}
                style={{ cursor: "pointer" }}
              >
                {shortName}
              </text>
              {skills.map((skill, i) => {
                const score = person.skills[skill.id];
                const z = relative ? relativeScore(person, skill.id) : null;
                const x = labelW + i * colW;
                return (
                  <rect
                    key={skill.id}
                    className="heat-cell"
                    x={x}
                    y={y + 2}
                    width={colW - 3}
                    height={rowH - 4}
                    fill={relative ? fillRelative(z) : fill(score)}
                    onClick={() => onPerson(person.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <title>
                      {`${person.name}: ${skill.label} ${score ?? "—"}${
                        z != null ? ` (${signed(z)} desvio da própria média)` : ""
                      }`}
                    </title>
                  </rect>
                );
              })}
            </g>
          );
        })}
        {means.map((skill, i) => (
          <text
            key={skill.id}
            x={labelW + i * colW + colW / 2}
            y={headH + rows.length * rowH + 16}
            fontSize="11"
            textAnchor="middle"
            fill="#5A6574"
          >
            {skill.mean.toFixed(1).replace(".", ",")}
          </text>
        ))}
      </svg>
    </div>
  );
}
