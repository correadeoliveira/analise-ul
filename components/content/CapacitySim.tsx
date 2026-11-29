"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_HOURS_PER_SLOT,
  DEFAULT_MIX,
  FORMATS,
  piecesPerWeek,
  stageLoads,
} from "@/lib/content";

function hours(value: number): string {
  return `${value.toFixed(1).replace(".", ",").replace(",0", "")} h`;
}

export function CapacitySim({ goal }: { goal: number }) {
  const [mix, setMix] = useState<Record<string, number>>(DEFAULT_MIX);
  const [perSlot, setPerSlot] = useState(DEFAULT_HOURS_PER_SLOT);
  const [includeMedium, setIncludeMedium] = useState(false);

  const loads = useMemo(
    () => stageLoads({ mix, hoursPerSlot: perSlot, includeMedium }),
    [mix, perSlot, includeMedium],
  );
  const pieces = piecesPerWeek(mix);
  const over = loads.filter((l) => l.needed > l.available + 1e-9);
  const scale = Math.max(1, ...loads.map((l) => Math.max(l.available, l.needed)));

  return (
    <div className="sim">
      <div className="sim-controls">
        <fieldset className="sim-mix">
          <legend>Peças por semana</legend>
          {FORMATS.map((f) => (
            <div key={f.id} className="stepper">
              <span>{f.label}</span>
              <button
                type="button"
                aria-label={`Menos ${f.label}`}
                onClick={() => setMix({ ...mix, [f.id]: Math.max(0, (mix[f.id] ?? 0) - 1) })}
              >
                −
              </button>
              <b>{mix[f.id] ?? 0}</b>
              <button
                type="button"
                aria-label={`Mais ${f.label}`}
                onClick={() => setMix({ ...mix, [f.id]: Math.min(7, (mix[f.id] ?? 0) + 1) })}
              >
                +
              </button>
            </div>
          ))}
        </fieldset>
        <label className="sim-range">
          <span>
            Horas de conteúdo por faixa livre <b>{hours(perSlot)}</b>
          </span>
          <input
            type="range"
            min={0.25}
            max={3}
            step={0.25}
            value={perSlot}
            onChange={(e) => setPerSlot(Number(e.target.value))}
          />
        </label>
        <label className="sim-check">
          <input
            type="checkbox"
            checked={includeMedium}
            onChange={(e) => setIncludeMedium(e.target.checked)}
          />
          Incluir quem tem nota 3, com metade do rendimento
        </label>
      </div>

      <div className="sim-out">
        <p className="sim-verdict" data-ok={over.length === 0 || undefined}>
          {pieces === 0
            ? "Escolha ao menos uma peça."
            : over.length === 0
              ? `${pieces} ${pieces === 1 ? "peça cabe" : "peças cabem"} na semana com as pessoas e horas de hoje${pieces >= goal ? ", atingindo a meta" : ""}.`
              : `${pieces} ${pieces === 1 ? "peça não cabe" : "peças não cabem"}: falta gente em ${over
                  .map((l) => l.stage.label.toLowerCase())
                  .join(", ")}.`}
        </p>
        <ul className="sim-bars">
          {loads.map((l) => {
            const short = l.needed > l.available + 1e-9;
            return (
              <li key={l.stage.id} data-short={short || undefined}>
                <span className="sim-label">{l.stage.label}</span>
                <span className="sim-track">
                  <i className="sim-have" style={{ width: `${(l.available / scale) * 100}%` }} />
                  <i className="sim-need" style={{ left: `${Math.min(100, (l.needed / scale) * 100)}%` }} />
                </span>
                <span className="sim-val">
                  {hours(l.needed)} de {hours(l.available)}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="diagram-key">
          Barra: horas por semana que as pessoas com nota 4 ou 5 em cada etapa podem dar, divididas
          igualmente entre as etapas em que são boas. Traço: horas que a grade escolhida exige. Horas por
          peça, somando todas as etapas, são premissas:{" "}
          {FORMATS.map(
            (f) =>
              `${f.label.toLowerCase()} ${hours(Object.values(f.hours).reduce((a, b) => a + (b ?? 0), 0))}`,
          ).join(", ")}
          .
        </p>
      </div>
    </div>
  );
}
