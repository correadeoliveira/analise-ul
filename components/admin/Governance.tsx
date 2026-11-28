import { RACI, RACI_KEY, RACI_ROLES, RITUALS, ROADMAP } from "@/lib/org";

export function Raci() {
  return (
    <div className="raci-wrap">
      <table className="raci">
        <thead>
          <tr>
            <th scope="col">Decisão ou processo</th>
            {RACI_ROLES.map((r) => (
              <th key={r} scope="col">
                <span>{r}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RACI.map((row) => (
            <tr key={row.task}>
              <th scope="row">{row.task}</th>
              {row.cells.map((c, i) => (
                <td key={RACI_ROLES[i]}>
                  {c ? (
                    <span className="raci-cell" data-k={c.includes("A") ? "A" : c}>
                      {c.split("").join("·")}
                    </span>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="raci-key">
        {Object.entries(RACI_KEY).map(([k, v]) => (
          <li key={k}>
            <span className="raci-cell" data-k={k}>
              {k}
            </span>
            {v}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Cadence() {
  return (
    <ol className="cadence">
      {RITUALS.map((r) => (
        <li key={r.cadence}>
          <header>
            <i aria-hidden="true" />
            <b>{r.cadence}</b>
          </header>
          {r.items.map((it) => (
            <div key={it.name} className="ritual">
              <b>{it.name}</b>
              <span>{it.who}</span>
              <em>{it.how}</em>
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}

export function Roadmap() {
  return (
    <ol className="roadmap">
      {ROADMAP.map((phase, i) => (
        <li key={phase.window}>
          <div className="roadmap-head">
            <span className="roadmap-n">{i + 1}</span>
            <div>
              <p>{phase.window}</p>
              <h3>{phase.title}</h3>
            </div>
          </div>
          <p className="roadmap-goal">{phase.goal}</p>
          <ul>
            {phase.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export type Kpi = { label: string; base: string; goal: string; why: string };

export function KpiTable({ rows }: { rows: Kpi[] }) {
  return (
    <div className="kpi-wrap">
      <table className="kpi">
        <thead>
          <tr>
            <th scope="col">Indicador</th>
            <th scope="col">Hoje</th>
            <th scope="col">Meta em 6 meses</th>
            <th scope="col">Por que importa</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>{r.base}</td>
              <td className="kpi-goal">{r.goal}</td>
              <td>{r.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
