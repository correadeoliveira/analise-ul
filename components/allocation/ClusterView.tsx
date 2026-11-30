"use client";

import { useState } from "react";
import { PersonChip } from "@/components/admin/PersonChip";
import {
  clusterFunctions,
  clusterMembers,
  DEFAULT_FUNCTION_K,
  K_OPTIONS,
  MEMBER_DIMS,
} from "@/lib/cluster";
import { formatIndex } from "@/lib/allocation";

function KPicker({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (k: number) => void;
  label: string;
}) {
  return (
    <div className="view-switch" role="tablist" aria-label={label}>
      {K_OPTIONS.map((k) => (
        <button
          key={k}
          type="button"
          role="tab"
          className="chip"
          aria-selected={value === k}
          data-on={value === k}
          onClick={() => onChange(k)}
        >
          {k}
        </button>
      ))}
    </div>
  );
}

export function ClusterView({ k, onK }: { k: number; onK: (k: number) => void }) {
  const [fk, setFk] = useState(DEFAULT_FUNCTION_K);
  const members = clusterMembers(k);
  const families = clusterFunctions(fk);

  return (
    <>
      <section className="panel" aria-labelledby="clusters-members">
        <div className="panel-head">
          <div>
            <h2 id="clusters-members">Perfis de membros</h2>
            <p>
              Membros agrupados pela afinidade com cada grupo de funções e pelo tempo
              disponível. Escolha quantos perfis separar; a matriz de preferências segue a
              mesma divisão.
            </p>
          </div>
          <KPicker value={k} onChange={onK} label="Número de perfis" />
        </div>
        <div className="cluster-grid">
          {members.map((c) => (
            <article key={c.id} className="cluster">
              <header>
                <h3>{c.label}</h3>
                <span className="tag">{c.tempoLabel}</span>
              </header>
              <p className="fn-meta">
                {c.people.length} {c.people.length === 1 ? "membro" : "membros"}
              </p>
              <ul className="centroid">
                {MEMBER_DIMS.map((d, i) => (
                  <li key={d.id} data-dim={d.id}>
                    <span>{d.label}</span>
                    <span className="cand-index">
                      <i style={{ width: `${c.centroid[i] * 100}%` }} />
                      <b>{formatIndex(c.centroid[i])}</b>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="chips">
                {c.people.map((p) => (
                  <PersonChip key={p.id} person={p} />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="clusters-functions">
        <div className="panel-head">
          <div>
            <h2 id="clusters-functions">Famílias de funções</h2>
            <p>
              Funções que costumam ficar com as mesmas pessoas. Uma família pode virar um papel
              só, assumido por quem combina com todas.
            </p>
          </div>
          <KPicker value={fk} onChange={setFk} label="Número de famílias" />
        </div>
        <ul className="families">
          {families.map((f) => (
            <li key={f.id}>
              <b>{f.label}</b>
              <div className="pills">
                {f.skills.map((s) => (
                  <span key={s.id} className="pill">
                    {s.label}
                  </span>
                ))}
              </div>
              <div className="chips">
                {f.people.map((p) => (
                  <PersonChip key={p.id} person={p} />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
