import Link from "next/link";
import { initials } from "@/lib/dataset";
import { ringLabel, ringOf, shortName } from "@/lib/org";
import type { Person } from "@/lib/types";

export function PersonChip({
  person,
  note,
  strong,
}: {
  person: Person;
  note?: string;
  strong?: boolean;
}) {
  const ring = ringOf(person);
  return (
    <Link
      href={`/membros/${person.id}`}
      className="pchip"
      data-ring={ring}
      data-strong={strong || undefined}
      title={`${person.name} · anel ${ringLabel(ring).toLowerCase()}${note ? ` · ${note}` : ""}`}
    >
      <span className="pchip-av">{initials(person.name)}</span>
      <span className="pchip-name">{shortName(person.name)}</span>
      {note ? <em>{note}</em> : null}
    </Link>
  );
}

export function ChipList({ people, empty = "Ninguém" }: { people: Person[]; empty?: string }) {
  if (people.length === 0) return <p className="chips-empty">{empty}</p>;
  return (
    <div className="chips">
      {people.map((p) => (
        <PersonChip key={p.id} person={p} />
      ))}
    </div>
  );
}

export function RingLegend() {
  return (
    <p className="ring-legend">
      <span>Cor do círculo = anel de engajamento:</span>
      <span data-ring="nucleo">Núcleo</span>
      <span data-ring="ativos">Ativos</span>
      <span data-ring="pontuais">Pontuais</span>
      <span data-ring="acolhida">Acolhida</span>
    </p>
  );
}
