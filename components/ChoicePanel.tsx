import { BarList } from "@/components/BarList";
import { choiceKey, type ChoiceField } from "@/lib/filters";
import { shortLabel } from "@/lib/labels";
import { countMulti } from "@/lib/stats";
import type { Filters, Person } from "@/lib/types";

const NEUTRAL_PREFIXES = ["No momento", "Não tenho", "Todos"];

export function ChoicePanel({
  id,
  title,
  caption,
  field,
  people,
  filters,
  onSelect,
}: {
  id: string;
  title: string;
  caption: string;
  field: ChoiceField;
  people: Person[];
  filters: Filters;
  onSelect: (key: string) => void;
}) {
  const counted = countMulti(people, (p) => p[field]);
  const rows = counted.map((r) => ({
    key: choiceKey(field, r.key),
    label: shortLabel(r.label),
    n: r.n,
  }));
  const gapKeys = counted
    .filter((r) => NEUTRAL_PREFIXES.some((prefix) => r.key.startsWith(prefix)))
    .map((r) => choiceKey(field, r.key));
  return (
    <section className="panel" aria-labelledby={`choice-${id}`}>
      <div className="panel-head">
        <div>
          <h2 id={`choice-${id}`}>{title}</h2>
          <p>{caption}</p>
        </div>
        <p className="legend">de {people.length}</p>
      </div>
      <BarList
        rows={rows}
        max={Math.max(1, people.length)}
        selected={filters.pedido}
        onSelect={onSelect}
        gapKeys={gapKeys}
      />
    </section>
  );
}
