"use client";

import Link from "next/link";
import { PersonChip } from "@/components/admin/PersonChip";
import {
  type Allocation,
  COVERAGE_LABEL,
  type Coverage,
  type FunctionAllocation,
} from "@/lib/allocation";
import { meta } from "@/lib/dataset";
import {
  formatNota,
  idleExperts,
  MENTEE_CAP,
  MENTOR_CAP,
  type Mentoring,
  PER_FUNCTION,
  unmatchedLearners,
} from "@/lib/mentoring";
import type { Person } from "@/lib/types";

const TONE: Record<Coverage, string> = { coberta: "good", fragil: "warn", lacuna: "bad" };

function firstName(p: Person) {
  return p.name.split(" ")[0];
}

function changeText(before: FunctionAllocation, after: FunctionAllocation): string {
  const parts: string[] = [];
  if (after.fortesComMentoria > before.fortesComMentoria) {
    parts.push(`${before.fortesComMentoria} → ${after.fortesComMentoria} com nota 4 ou mais`);
  }
  const was = before.titular?.person;
  const now = after.titular?.person;
  if (was?.id !== now?.id) {
    parts.push(
      now
        ? `titular passa a ser ${now.name}${was ? ` (antes ${was.name})` : ""}`
        : "fica sem titular",
    );
  }
  return parts.join(" · ");
}

export function MentoringView({
  mentoring,
  base,
  mentored,
}: {
  mentoring: Mentoring;
  base: Allocation;
  mentored: Allocation;
}) {
  const bySkill = new Map(meta.skills.map((s) => [s.id, mentoring.pairs.filter((p) => p.skill.id === s.id)]));
  const changes = meta.skills
    .map((s, i) => ({ skill: s, before: base.functions[i], after: mentored.functions[i] }))
    .filter(
      ({ before, after }) =>
        before.coverage !== after.coverage ||
        before.titular?.person.id !== after.titular?.person.id ||
        after.fortesComMentoria > before.fortesComMentoria,
    );

  const mentors = [...new Set(mentoring.pairs.map((p) => p.mentor.id))]
    .map((id) => mentoring.pairs.filter((p) => p.mentor.id === id))
    .sort((a, b) => b.length - a.length || a[0].mentor.name.localeCompare(b[0].mentor.name, "pt-BR"));
  const mentees = new Set(mentoring.pairs.map((p) => p.mentee.id));

  return (
    <>
      <div className="alloc-summary mentor-summary">
        <div>
          <b>{mentoring.pairs.length}</b>
          <span>duplas de mentoria sugeridas</span>
        </div>
        <div>
          <b>{mentors.length}</b>
          <span>especialistas mentorando, até {MENTOR_CAP} aprendizes cada</span>
        </div>
        <div>
          <b>{mentees.size}</b>
          <span>membros medianos com tempo, até {MENTEE_CAP} funções cada</span>
        </div>
        <div>
          <b>{changes.filter((c) => c.before.coverage !== c.after.coverage).length}</b>
          <span>funções que mudam de cobertura com a mentoria</span>
        </div>
        <div>
          <b>{idleExperts.length}</b>
          <span>querem ensinar e ainda estão sem aprendiz</span>
        </div>
      </div>

      <section className="panel gaps mentor-changes" aria-labelledby="mentor-changes">
        <div className="panel-head">
          <div>
            <h2 id="mentor-changes">O que a mentoria muda na alocação</h2>
            <p>
              Comparação entre a alocação com as notas da autoavaliação e com as notas efetivas
              de quem recebe mentoria, usando os pesos e o ganho atuais.
            </p>
          </div>
        </div>
        {changes.length ? (
          <ul>
            {changes.map(({ skill, before, after }) => (
              <li key={skill.id}>
                <span className="mentor-flow">
                  <span className="tag" data-tone={TONE[before.coverage]}>
                    {COVERAGE_LABEL[before.coverage]}
                  </span>
                  {before.coverage !== after.coverage ? (
                    <>
                      {" → "}
                      <span className="tag" data-tone={TONE[after.coverage]}>
                        {COVERAGE_LABEL[after.coverage]}
                      </span>
                    </>
                  ) : null}
                </span>
                <b>{skill.label}</b>
                <span>{changeText(before, after)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-note">Com o ganho atual, nenhuma função muda.</p>
        )}
      </section>

      <section className="alloc-group" aria-labelledby="mentor-pairs">
        <h2 id="mentor-pairs" className="section-title">
          Duplas por função
        </h2>
        <p className="muted small">
          No máximo {PER_FUNCTION} aprendizes por função. As funções mais escassas escolhem
          primeiro.
        </p>
        {meta.skillGroups.map((g) => (
          <div key={g.id} className="fn-grid">
            {meta.skills
              .filter((s) => s.group === g.id)
              .map((s) => {
                const pairs = bySkill.get(s.id) ?? [];
                const waiting = unmatchedLearners(s.id);
                const fn = mentored.functions.find((f) => f.skill.id === s.id);
                return (
                  <article key={s.id} className="fn" data-coverage={fn?.coverage}>
                    <header>
                      <h3>{s.label}</h3>
                      {fn ? (
                        <span className="tag" data-tone={TONE[fn.coverage]}>
                          {COVERAGE_LABEL[fn.coverage]}
                        </span>
                      ) : null}
                    </header>
                    {pairs.length ? (
                      <ul className="mentor-pairs">
                        {pairs.map((p) => (
                          <li key={p.mentee.id}>
                            <PersonChip person={p.mentor} note={`nota ${p.notaMentor}`} strong />
                            <span aria-hidden="true">→</span>
                            <PersonChip person={p.mentee} />
                            <small>
                              nota {p.notaBase} → {formatNota(p.notaEfetiva)} · {p.shared}{" "}
                              {p.shared === 1 ? "faixa" : "faixas"} em comum
                              {p.sameRegion ? " · mesma região" : ""}
                              {p.quer ? " · quer a frente" : ""}
                            </small>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="fn-meta">
                        Sem dupla: ninguém mediano com tempo e especialista com agenda em comum.
                      </p>
                    )}
                    {waiting.length ? (
                      <p className="fn-meta">
                        Também podem aprender: {waiting.map(firstName).join(", ")}.
                      </p>
                    ) : null}
                  </article>
                );
              })}
          </div>
        ))}
      </section>

      <section className="panel" aria-labelledby="mentor-load">
        <div className="panel-head">
          <div>
            <h2 id="mentor-load">Carga de cada especialista</h2>
            <p>Quem mentora, em quais funções e quantas pessoas acompanha.</p>
          </div>
        </div>
        <div className="cross">
          <table className="by-person">
            <thead>
              <tr>
                <th scope="col">Especialista</th>
                <th scope="col">Aprendizes</th>
                <th scope="col">Funções e pessoas</th>
              </tr>
            </thead>
            <tbody>
              {mentors.map((list) => (
                <tr key={list[0].mentor.id} data-load={list.length >= MENTOR_CAP || undefined}>
                  <th scope="row">
                    <Link href={`/membros/${list[0].mentor.id}`}>{list[0].mentor.name}</Link>
                  </th>
                  <td>{list.length}</td>
                  <td>
                    {list.map((p) => `${p.skill.label} → ${firstName(p.mentee)}`).join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {idleExperts.length ? (
          <div className="mentor-idle">
            <h3>Querem ensinar e ainda estão sem aprendiz</h3>
            <div className="chips">
              {idleExperts.map((p) => (
                <PersonChip key={p.id} person={p} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
