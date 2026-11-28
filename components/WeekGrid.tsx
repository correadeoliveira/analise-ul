import { meta } from "@/lib/dataset";
import { shortLabel } from "@/lib/labels";
import type { Person } from "@/lib/types";
import { weekCounts } from "@/lib/stats";

export function WeekGrid({
  people,
  dia,
  periodo,
  onSelect,
}: {
  people: Person[];
  dia: string | null;
  periodo: string | null;
  onSelect: (day: string, period: string) => void;
}) {
  const cells = weekCounts(people).flat();
  const max = Math.max(1, ...cells.map((c) => c.n));

  return (
    <div className="week" role="grid" aria-label="Disponibilidade na semana">
      <span />
      {meta.days.map((day) => (
        <span key={day} className="h">
          {shortLabel(day)}
        </span>
      ))}
      {meta.periods.map((period) => (
        <PeriodRow
          key={period}
          period={period}
          dayCells={cells.filter((c) => c.period === period)}
          max={max}
          dia={dia}
          periodo={periodo}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

function PeriodRow({
  period,
  dayCells,
  max,
  dia,
  periodo,
  onSelect,
}: {
  period: string;
  dayCells: { day: string; period: string; n: number }[];
  max: number;
  dia: string | null;
  periodo: string | null;
  onSelect: (day: string, period: string) => void;
}) {
  return (
    <>
      <span className="h week-period">{period}</span>
      {meta.days.map((day) => {
        const cell = dayCells.find((c) => c.day === day);
        const n = cell?.n ?? 0;
        const on = dia === day && periodo === period;
        return (
          <button
            key={`${day}-${period}`}
            type="button"
            role="gridcell"
            aria-pressed={on}
            data-on={on}
            style={{ ["--w" as string]: String((n / max) * 70) }}
            onClick={() => onSelect(day, period)}
            title={`${day}, ${period}: ${n} ${n === 1 ? "pessoa" : "pessoas"}`}
          >
            {n}
          </button>
        );
      })}
    </>
  );
}
