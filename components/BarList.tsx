type Row = { key: string; label: string; n: number };

export function BarList({
  rows,
  max,
  selected,
  onSelect,
  gapKeys,
}: {
  rows: Row[];
  max: number;
  selected?: string | null;
  onSelect: (key: string) => void;
  gapKeys?: string[];
}) {
  const ceiling = Math.max(max, 1);
  return (
    <div className="bars">
      {rows.length === 0 ? (
        <p className="empty">Nada neste recorte.</p>
      ) : (
        rows.map((row) => {
          const width = Math.max(6, (row.n / ceiling) * 100);
          const gap = gapKeys?.includes(row.key);
          return (
            <button
              key={row.key}
              type="button"
              className="bar-row"
              data-on={selected === row.key}
              data-gap={gap || undefined}
              onClick={() => onSelect(row.key)}
              aria-pressed={selected === row.key}
            >
              <b>{row.label}</b>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${width}%` }} />
              </span>
              <em>{row.n}</em>
            </button>
          );
        })
      )}
    </div>
  );
}
