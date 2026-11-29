"use client";

import { useMemo, useState } from "react";
import {
  DM_PARAMS,
  defaultValues,
  formatBRL,
  GOAL_PARAM,
  MODELS,
  monthlyRevenue,
  type Param,
  rankedModels,
  type Values,
} from "@/lib/revenue";

function display(param: Param, value: number): string {
  if (param.unit === "R$") return formatBRL(value);
  if (param.unit === "%") return `${value.toLocaleString("pt-BR")}%`;
  return value.toLocaleString("pt-BR");
}

function Slider({
  param,
  value,
  onChange,
}: {
  param: Param;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="sim-range">
      <span>
        {param.label} <b>{display(param, value)}</b>
      </span>
      <input
        type="range"
        min={param.min}
        max={param.max}
        step={param.step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

const DM_ID = "donativo";
const FIRST_WAVE = 3;

/** Começa com a primeira onda do caminho sugerido e a retomada do donativo. */
function initialOn(): Record<string, boolean> {
  const first = rankedModels.slice(0, FIRST_WAVE).map((m) => m.id);
  return Object.fromEntries([...MODELS.map((m) => [m.id, first.includes(m.id)]), [DM_ID, true]]);
}

export function RevenueSim() {
  const [values, setValues] = useState<Values>(defaultValues);
  const [on, setOn] = useState<Record<string, boolean>>(initialOn);
  const [open, setOpen] = useState<string | null>(rankedModels[0].id);
  const [dm, setDm] = useState<Record<string, number>>(() =>
    Object.fromEntries(DM_PARAMS.map((p) => [p.id, p.value])),
  );
  const [goal, setGoal] = useState(GOAL_PARAM.value);

  const rows = useMemo(() => {
    const models = MODELS.map((m) => ({
      id: m.id,
      label: m.label,
      value: monthlyRevenue(m.id, values[m.id]),
    }));
    return [...models, { id: DM_ID, label: "Retomada do donativo", value: dm.novos * dm.valor }];
  }, [values, dm]);

  const active = rows.filter((r) => on[r.id]);
  const total = active.reduce((s, r) => s + r.value, 0);
  const positive = active.filter((r) => r.value > 0);
  const scale = Math.max(goal, positive.reduce((s, r) => s + r.value, 0), 1);
  const reached = total >= goal;

  const setParam = (modelId: string, paramId: string, value: number) =>
    setValues((prev) => ({ ...prev, [modelId]: { ...prev[modelId], [paramId]: value } }));

  return (
    <div className="sim rsim">
      <div className="sim-controls">
        <p className="sim-group-title">Modelos no cenário</p>
        <ul className="rsim-models">
          {MODELS.map((m) => {
            const row = rows.find((r) => r.id === m.id)!;
            const expanded = open === m.id;
            return (
              <li key={m.id} data-off={!on[m.id] || undefined}>
                <div className="rsim-row">
                  <label className="sim-check">
                    <input
                      type="checkbox"
                      checked={on[m.id]}
                      onChange={(e) => setOn({ ...on, [m.id]: e.target.checked })}
                    />
                    {m.label}
                  </label>
                  <b data-neg={row.value < 0 || undefined}>{formatBRL(row.value)}</b>
                  <button
                    type="button"
                    className="rsim-toggle"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : m.id)}
                  >
                    {expanded ? "Fechar" : "Ajustar"}
                  </button>
                </div>
                {expanded ? (
                  <div className="rsim-params">
                    {m.params.map((p) => (
                      <Slider
                        key={p.id}
                        param={p}
                        value={values[m.id][p.id]}
                        onChange={(v) => setParam(m.id, p.id, v)}
                      />
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
          <li data-off={!on[DM_ID] || undefined}>
            <div className="rsim-row">
              <label className="sim-check">
                <input
                  type="checkbox"
                  checked={on[DM_ID]}
                  onChange={(e) => setOn({ ...on, [DM_ID]: e.target.checked })}
                />
                Retomada do donativo
              </label>
              <b>{formatBRL(dm.novos * dm.valor)}</b>
              <button
                type="button"
                className="rsim-toggle"
                aria-expanded={open === DM_ID}
                onClick={() => setOpen(open === DM_ID ? null : DM_ID)}
              >
                {open === DM_ID ? "Fechar" : "Ajustar"}
              </button>
            </div>
            {open === DM_ID ? (
              <div className="rsim-params">
                {DM_PARAMS.map((p) => (
                  <Slider
                    key={p.id}
                    param={p}
                    value={dm[p.id]}
                    onChange={(v) => setDm({ ...dm, [p.id]: v })}
                  />
                ))}
              </div>
            ) : null}
          </li>
        </ul>
        <Slider param={GOAL_PARAM} value={goal} onChange={setGoal} />
        <button
          type="button"
          className="chip"
          onClick={() => {
            setValues(defaultValues());
            setOn(initialOn());
            setDm(Object.fromEntries(DM_PARAMS.map((p) => [p.id, p.value])));
            setGoal(GOAL_PARAM.value);
          }}
        >
          Voltar às premissas de partida
        </button>
      </div>

      <div className="sim-out">
        <p className="sim-verdict" data-ok={reached || undefined}>
          {formatBRL(total)} por mês no cenário escolhido,{" "}
          {reached
            ? `acima da meta de ${formatBRL(goal)}.`
            : `${formatBRL(goal - total)} abaixo da meta de ${formatBRL(goal)}.`}
        </p>
        <div className="rsim-stack" aria-hidden="true">
          {positive.map((r, i) => (
            <i
              key={r.id}
              data-i={i % 8}
              style={{ width: `${(r.value / scale) * 100}%` }}
              title={`${r.label}: ${formatBRL(r.value)}`}
            />
          ))}
          <em style={{ left: `${(goal / scale) * 100}%` }} />
        </div>
        <ul className="rsim-legend">
          {[...active]
            .sort((a, b) => b.value - a.value)
            .map((r) => (
              <li key={r.id}>
                <i data-i={positive.findIndex((p) => p.id === r.id) % 8} data-neg={r.value <= 0 || undefined} />
                <span>{r.label}</span>
                <b data-neg={r.value < 0 || undefined}>{formatBRL(r.value)}</b>
                <em>{total > 0 && r.value > 0 ? `${Math.round((r.value / total) * 100)}%` : "—"}</em>
              </li>
            ))}
        </ul>
        <p className="diagram-key">
          Valores mensais líquidos. Todas as premissas são hipóteses de partida para conversa, não
          previsões: preço, alcance, conversão e custo precisam ser validados com a coordenação e, quando
          possível, na próxima rodada do formulário. O traço marca a meta.
        </p>
      </div>
    </div>
  );
}
