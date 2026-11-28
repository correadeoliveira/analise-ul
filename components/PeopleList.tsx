import { initials, meta, regionLabel, sortedPeople } from "@/lib/dataset";
import { shortLabel } from "@/lib/labels";
import type { Person } from "@/lib/types";

export function PeopleList({
  people,
  selectedId,
  onSelect,
}: {
  people: Person[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const rows = sortedPeople(people);

  if (rows.length === 0) {
    return (
      <p className="empty">
        Nenhuma pessoa neste recorte. Tire um filtro para voltar ao registro.
      </p>
    );
  }

  return (
    <div className="people-list">
      {rows.map((person) => {
        const frontCount = person.frentes.length;
        return (
          <button
            key={person.id}
            type="button"
            className="person-row"
            data-on={selectedId === person.id}
            onClick={() => onSelect(person.id)}
          >
            <span className="avatar">
              {initials(person.name)}
            </span>
            <span>
              <b>{person.name}</b>
              <span>
                {person.profissao ?? shortLabel(person.ocupacao)} ·{" "}
                {regionLabel(person.region)}
              </span>
            </span>
            <aside>
              {frontCount} {frontCount === 1 ? "frente" : "frentes"}
              <br />
              {person.distintivo ? "distintivo" : "sem distintivo"}
            </aside>
          </button>
        );
      })}
      <p className="empty" style={{ fontSize: 12 }}>
        {rows.length} de {meta.n}
      </p>
    </div>
  );
}
