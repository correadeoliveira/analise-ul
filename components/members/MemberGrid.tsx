"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { allocate, bestFunctions } from "@/lib/allocation";
import { initials, meta, people, regionLabel, sortedPeople } from "@/lib/dataset";
import { shortLabel } from "@/lib/labels";
import { SEGMENTS, segmentOf, type SegmentId } from "@/lib/segments";
import { themeLabel, themesOf } from "@/lib/themes";

const allocation = allocate();

function skillLabel(id: string) {
  return meta.skills.find((s) => s.id === id)?.label ?? id;
}

export function MemberGrid() {
  const [q, setQ] = useState("");
  const [segment, setSegment] = useState<SegmentId | null>(null);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return sortedPeople(people).filter((p) => {
      if (segment && segmentOf(p) !== segment) return false;
      if (!needle) return true;
      const hay = `${p.name} ${p.profissao ?? ""} ${p.ocupacao ?? ""}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [q, segment]);

  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Membros</p>
        <h1>Cada membro, suas funções, necessidades e expectativas</h1>
        <p>
          O cartão resume onde a pessoa rende mais, do que precisa e o que espera da UL.
          Clique para abrir o perfil completo.
        </p>
      </header>

      <div className="filters">
        <label>
          Busca
          <input
            className="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nome ou ocupação"
          />
        </label>
        <div className="seg-chips" role="group" aria-label="Perfil">
          <button
            type="button"
            className="chip"
            data-on={segment === null}
            onClick={() => setSegment(null)}
          >
            Todos ({people.length})
          </button>
          {SEGMENTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="chip"
              data-on={segment === s.id}
              title={s.detail}
              onClick={() => setSegment(segment === s.id ? null : s.id)}
            >
              {s.label} ({people.filter((p) => segmentOf(p) === s.id).length})
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="empty">Ninguém com esse recorte.</p>
      ) : (
        <div className="member-grid">
          {rows.map((p) => {
            const slot = allocation.byPerson[p.id];
            const best = bestFunctions(p);
            const expect = themesOf(p, "expectativas")[0];
            const melhora = themesOf(p, "favorecer")[0];
            const seg = segmentOf(p);
            return (
              <Link key={p.id} href={`/membros/${p.id}`} className="member-card" data-seg={seg}>
                <div className="member-top">
                  <span className="avatar big">{initials(p.name)}</span>
                  <div>
                    <b>{p.name}</b>
                    <span>
                      {p.profissao ?? shortLabel(p.ocupacao)} · {regionLabel(p.region)}
                    </span>
                  </div>
                </div>
                <span className="tag" data-tone={seg === "discernimento" ? "warn" : "good"}>
                  {SEGMENTS.find((s) => s.id === seg)?.label}
                </span>
                <dl>
                  <dt>Titular</dt>
                  <dd>{slot.titular.map(skillLabel).join(", ") || "—"}</dd>
                  <dt>Rende mais em</dt>
                  <dd>{best.map((b) => b.skill.label).join(", ")}</dd>
                  <dt>Precisa de</dt>
                  <dd>{p.apoio.slice(0, 2).map((a) => shortLabel(a)).join(", ") || "—"}</dd>
                  <dt>Espera da UL</dt>
                  <dd>{expect ? themeLabel("expectativas", expect) : "—"}</dd>
                  <dt>Pede à UL</dt>
                  <dd>{melhora ? themeLabel("favorecer", melhora) : "—"}</dd>
                </dl>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
