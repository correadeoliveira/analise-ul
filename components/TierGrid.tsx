import { frontById, initials, sortedPeople } from "@/lib/dataset";
import { frontShort } from "@/lib/labels";
import {
  classify,
  TIER_IDS,
  TIER_LABEL,
  type TierId,
} from "@/lib/tiers";
import type { Person } from "@/lib/types";

const QUALIDADE_COLS: TierId[] = ["baixo", "medio", "alto"];

export function TierGrid({
  people,
  selectedId,
  tempo,
  qualidade,
  onCell,
  onPerson,
}: {
  people: Person[];
  selectedId: string | null;
  tempo: string | null;
  qualidade: string | null;
  onCell: (tempo: TierId, qualidade: TierId) => void;
  onPerson: (id: string) => void;
}) {
  return (
    <div
      className="tier-board"
      role="grid"
      aria-label="Pessoas por faixa de tempo e de qualidade"
    >
      <div className="tier-corner" aria-hidden="true">
        <span>Tempo</span>
        <span>Qualidade</span>
      </div>
      {QUALIDADE_COLS.map((col) => (
        <div key={col} className="tier-axis" role="columnheader">
          {TIER_LABEL[col]}
        </div>
      ))}
      {TIER_IDS.map((row) => (
        <TierRow
          key={row}
          tempo={row}
          people={people}
          selectedId={selectedId}
          tempoFilter={tempo}
          qualidadeFilter={qualidade}
          onCell={onCell}
          onPerson={onPerson}
        />
      ))}
    </div>
  );
}

function TierRow({
  tempo,
  people,
  selectedId,
  tempoFilter,
  qualidadeFilter,
  onCell,
  onPerson,
}: {
  tempo: TierId;
  people: Person[];
  selectedId: string | null;
  tempoFilter: string | null;
  qualidadeFilter: string | null;
  onCell: (tempo: TierId, qualidade: TierId) => void;
  onPerson: (id: string) => void;
}) {
  return (
    <>
      <div className="tier-axis" role="rowheader">
        {TIER_LABEL[tempo]}
      </div>
      {QUALIDADE_COLS.map((qualidade) => {
        const members = sortedPeople(
          people.filter((person) => {
            const c = classify(person);
            return c.tempo === tempo && c.qualidade === qualidade;
          }),
        );
        const on = tempoFilter === tempo && qualidadeFilter === qualidade;
        return (
          <div
            key={qualidade}
            className="tier-cell"
            role="gridcell"
            tabIndex={0}
            data-on={on}
            aria-pressed={on}
            onClick={() => onCell(tempo, qualidade)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onCell(tempo, qualidade);
              }
            }}
          >
            {members.length === 0 ? (
              <span className="tier-empty">—</span>
            ) : (
              members.map((person) => {
                const frontId = classify(person).frentePrincipal;
                const front = frontById(frontId);
                return (
                  <button
                    key={person.id}
                    type="button"
                    className="tier-chip"
                    data-on={selectedId === person.id}
                    onClick={(event) => {
                      event.stopPropagation();
                      onPerson(person.id);
                    }}
                  >
                    <span className="avatar">{initials(person.name)}</span>
                    <span>
                      <b>{person.name}</b>
                      <span>
                        {frontShort(frontId, front?.label ?? frontId)}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        );
      })}
    </>
  );
}
