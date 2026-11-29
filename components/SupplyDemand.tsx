"use client";

import { useState } from "react";
import { ChipList } from "@/components/admin/PersonChip";
import { needRows } from "@/lib/needs";
import type { Person } from "@/lib/types";

function ratioText(demand: number, supply: number): string {
  if (supply === 0) return demand === 0 ? "—" : "ninguém para atender";
  const r = demand / supply;
  return `${r.toFixed(1).replace(".", ",")} ${r >= 0.95 && r < 1.05 ? "pedido" : "pedidos"} por pessoa`;
}

export function SupplyDemand({ people }: { people: Person[] }) {
  const rows = needRows(people);
  const [open, setOpen] = useState<string | null>(null);
  const max = Math.max(1, ...rows.flatMap((r) => [r.demand.length, r.supply.length]));

  return (
    <div className="sd">
      <div className="sd-key" aria-hidden="true">
        <span data-k="demand">Pedem apoio (no recorte)</span>
        <span data-k="supply">Podem atender (UL inteira)</span>
      </div>
      <ul className="sd-list">
        {rows.map((row) => {
          const expanded = open === row.id;
          const tight = row.supply.length === 0 || row.demand.length / row.supply.length >= 2;
          return (
            <li key={row.id} data-tight={tight || undefined}>
              <button
                type="button"
                className="sd-row"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : row.id)}
              >
                <b>{row.label}</b>
                <span className="sd-bars">
                  <i data-k="demand" style={{ width: `${(row.demand.length / max) * 100}%` }}>
                    {row.demand.length}
                  </i>
                  <i data-k="supply" style={{ width: `${(row.supply.length / max) * 100}%` }}>
                    {row.supply.length}
                  </i>
                </span>
                <em>{ratioText(row.demand.length, row.supply.length)}</em>
              </button>
              {expanded ? (
                <div className="sd-detail">
                  <p>
                    <b>Podem atender:</b> {row.supplyLabel}.
                  </p>
                  <ChipList people={row.supply} empty="Ninguém com esse perfil" />
                  <p>
                    <b>Pedem:</b>
                  </p>
                  <ChipList people={row.demand} empty="Ninguém neste recorte" />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
