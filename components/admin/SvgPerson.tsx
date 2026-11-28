import { initials } from "@/lib/dataset";
import { ringOf } from "@/lib/org";
import type { Person } from "@/lib/types";

export function around(cx: number, cy: number, r: number, n: number, startDeg = -90) {
  const step = 360 / Math.max(1, n);
  return Array.from({ length: n }, (_, i) => {
    const a = ((startDeg + i * step) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
}

export function SvgPerson({
  person,
  x,
  y,
  r = 17,
  role,
  note,
}: {
  person: Person;
  x: number;
  y: number;
  r?: number;
  role?: "leader" | "rep" | "member";
  note?: string;
}) {
  return (
    <a
      href={`/membros/${person.id}`}
      className="sp"
      data-role={role ?? "member"}
      data-ring={ringOf(person)}
    >
      <title>{note ? `${person.name} · ${note}` : person.name}</title>
      <circle cx={x} cy={y} r={r} />
      <text x={x} y={y} dy="0.35em">
        {initials(person.name)}
      </text>
    </a>
  );
}
