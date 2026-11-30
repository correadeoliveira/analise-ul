"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { clusterMembers } from "@/lib/cluster";
import { meta } from "@/lib/dataset";
import { frontShort, skillShort } from "@/lib/labels";
import { formatNota, type Mentoring } from "@/lib/mentoring";
import {
  cellOf,
  frontCell,
  frontPrefCounts,
  PREF_DETAIL,
  PREF_LABEL,
  PREF_ORDER,
  type PrefCategory,
  type PrefCell,
  SKILLED_FRONTS,
  skillPrefCounts,
} from "@/lib/preferences";
import type { Person } from "@/lib/types";

type Column = { id: string; label: string; short: string; group: string };

const SKILL_COLUMNS: Column[] = meta.skillGroups.flatMap((g) =>
  meta.skills
    .filter((s) => s.group === g.id)
    .map((s) => ({ id: s.id, label: s.label, short: skillShort(s.id, s.label), group: g.id })),
);

const FRONT_COLUMNS: Column[] = SKILLED_FRONTS.map((f) => ({
  id: f.id,
  label: f.label,
  short: frontShort(f.id, f.label),
  group: "frentes",
}));

function interestText(cell: PrefCell): string {
  if (cell.interesse === 1) return "quer a frente";
  if (cell.interesse > 0) return "pediu orientação";
  return "não marcou a frente";
}

function topBy(counts: { col: Column; n: Record<PrefCategory, number> }[], cat: PrefCategory) {
  return [...counts]
    .sort((a, b) => b.n[cat] - a.n[cat])
    .slice(0, 3)
    .filter((c) => c.n[cat] > 0);
}

export function PreferenceMatrix({
  k,
  mentoring,
}: {
  k: number;
  /** Duplas de mentoria para marcar na grade; `null` quando a mentoria está desligada. */
  mentoring: Mentoring | null;
}) {
  const [mode, setMode] = useState<"funcoes" | "frentes">("funcoes");
  const clusters = clusterMembers(k);
  const columns = mode === "funcoes" ? SKILL_COLUMNS : FRONT_COLUMNS;
  const cellFor = (p: Person, id: string) => (mode === "funcoes" ? cellOf(p, id) : frontCell(p, id));

  const counts = useMemo(
    () =>
      columns.map((col) => ({
        col,
        n: mode === "funcoes" ? skillPrefCounts(col.id) : frontPrefCounts(col.id),
      })),
    [columns, mode],
  );

  const roleOf = (p: Person, skillId: string): { mark: string; note: string } | null => {
    if (!mentoring || mode !== "funcoes") return null;
    const asMentor = mentoring.pairs.filter((x) => x.mentor.id === p.id && x.skill.id === skillId);
    if (asMentor.length)
      return { mark: "M", note: `mentora ${asMentor.map((x) => x.mentee.name).join(", ")}` };
    const asMentee = mentoring.pairs.find((x) => x.mentee.id === p.id && x.skill.id === skillId);
    if (asMentee)
      return {
        mark: "A",
        note: `aprende com ${asMentee.mentor.name}, nota ${asMentee.notaBase} → ${formatNota(asMentee.notaEfetiva)}`,
      };
    return null;
  };

  const groups =
    mode === "funcoes"
      ? meta.skillGroups.map((g) => ({
          id: g.id,
          label: g.label,
          span: SKILL_COLUMNS.filter((c) => c.group === g.id).length,
        }))
      : [{ id: "frentes", label: "Frentes", span: FRONT_COLUMNS.length }];

  const unit = mode === "funcoes" ? "função" : "frente";

  return (
    <>
      <section className="panel" aria-labelledby="pref-highlights">
        <div className="panel-head">
          <div>
            <h2 id="pref-highlights">Onde o grupo quer e onde evita</h2>
            <p>
              Preferência cruza vontade (marcou uma frente que usa a {unit}) com aptidão (nota
              4 ou 5). Preterência é não marcar a frente e ter nota 1 ou 2.
            </p>
          </div>
          <div className="view-switch" role="tablist" aria-label="Unidade da matriz">
            <button
              type="button"
              role="tab"
              className="chip"
              aria-selected={mode === "funcoes"}
              data-on={mode === "funcoes"}
              onClick={() => setMode("funcoes")}
            >
              Funções
            </button>
            <button
              type="button"
              role="tab"
              className="chip"
              aria-selected={mode === "frentes"}
              data-on={mode === "frentes"}
              onClick={() => setMode("frentes")}
            >
              Frentes
            </button>
          </div>
        </div>
        <div className="pref-highlights">
          {(
            [
              ["preferida", "Mais preferidas"],
              ["desenvolver", "Mais gente querendo aprender"],
              ["latente", "Talento que ninguém pediu"],
              ["preterida", "Mais preteridas"],
            ] as [PrefCategory, string][]
          ).map(([cat, title]) => (
            <div key={cat} data-cat={cat}>
              <h3>{title}</h3>
              <ol>
                {topBy(counts, cat).map((c) => (
                  <li key={c.col.id}>
                    <span>{c.col.label}</span>
                    <b>{c.n[cat]}</b>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="pref-matrix">
        <div className="panel-head">
          <div>
            <h2 id="pref-matrix">Perfil de cada membro por {unit}</h2>
            <p>
              Linhas agrupadas pelos {clusters.length} perfis da aba Clusters. O número é a nota
              {mode === "frentes" ? " média nas funções da frente" : ""}.
              {mentoring && mode === "funcoes"
                ? " M marca o especialista que mentora; A, quem aprende."
                : ""}
            </p>
          </div>
        </div>
        <ul className="pref-legend">
          {PREF_ORDER.map((cat) => (
            <li key={cat} data-cat={cat} title={PREF_DETAIL[cat]}>
              <i />
              <b>{PREF_LABEL[cat]}</b>
              <span>{PREF_DETAIL[cat]}</span>
            </li>
          ))}
        </ul>
        <div className="pref-scroll">
          <table className="pref-table" data-mode={mode}>
            <thead>
              <tr>
                <th scope="col" rowSpan={2} className="pref-corner">
                  Membro
                </th>
                {groups.map((g) => (
                  <th key={g.id} scope="colgroup" colSpan={g.span} className="pref-group">
                    {g.label}
                  </th>
                ))}
              </tr>
              <tr>
                {columns.map((c) => (
                  <th key={c.id} scope="col" title={c.label} className="pref-col">
                    <span>{c.short}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clusters.map((cl) => (
                <Fragment key={cl.id}>
                  <tr className="pref-cluster">
                    <th scope="rowgroup" colSpan={columns.length + 1}>
                      {cl.label} · {cl.tempoLabel} · {cl.people.length}
                    </th>
                  </tr>
                  {cl.people.map((p) => (
                    <tr key={p.id}>
                      <th scope="row">
                        <Link href={`/membros/${p.id}`}>{p.name}</Link>
                      </th>
                      {columns.map((c) => {
                        const cell = cellFor(p, c.id);
                        const role = roleOf(p, c.id);
                        return (
                          <td
                            key={c.id}
                            data-cat={cell.category}
                            data-role={role?.mark}
                            title={`${p.name} · ${c.label}: nota ${cell.nota ? formatNota(Math.round(cell.nota * 10) / 10) : "—"}, ${interestText(cell)}. ${PREF_LABEL[cell.category]}.${role ? ` ${role.note}.` : ""}`}
                          >
                            {role ? role.mark : cell.nota ? Math.round(cell.nota) : "·"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
            <tfoot>
              {(["preferida", "preterida"] as PrefCategory[]).map((cat) => (
                <tr key={cat} data-cat={cat}>
                  <th scope="row">{cat === "preferida" ? "Preferem" : "Preterem"}</th>
                  {counts.map((c) => (
                    <td key={c.col.id}>{c.n[cat] || "·"}</td>
                  ))}
                </tr>
              ))}
            </tfoot>
          </table>
        </div>
      </section>
    </>
  );
}
