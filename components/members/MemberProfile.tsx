import Link from "next/link";
import type { ReactNode } from "react";
import { allocate, bestFunctions, formatIndex } from "@/lib/allocation";
import { frontById, initials, meta, people, regionLabel, sortedPeople } from "@/lib/dataset";
import { formatMean, shortLabel } from "@/lib/labels";
import { SEGMENTS, segmentOf } from "@/lib/segments";
import { skillMeans } from "@/lib/stats";
import { themeLabel, themesOf, type TextField } from "@/lib/themes";
import { slotCount } from "@/lib/tiers";
import type { Person } from "@/lib/types";

const allocation = allocate();
const groupMeans = Object.fromEntries(skillMeans(people).map((s) => [s.id, s.mean]));
const ordered = sortedPeople(people);

function skillLabel(id: string) {
  return meta.skills.find((s) => s.id === id)?.label ?? id;
}

function Card({
  title,
  children,
  wide,
}: {
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className="profile-card" data-wide={wide || undefined}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Pills({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="muted">—</p>;
  return (
    <div className="pills">
      {items.map((item) => (
        <span key={item} className="pill">
          {item}
        </span>
      ))}
    </div>
  );
}

function Answer({
  person,
  field,
  label,
}: {
  person: Person;
  field: TextField;
  label?: string;
}) {
  const text = person[field];
  const themes = themesOf(person, field);
  return (
    <div className="answer">
      {label ? <h3>{label}</h3> : null}
      {text ? <p>{text}</p> : <p className="muted">Não respondeu.</p>}
      {themes.length ? (
        <div className="pills">
          {themes.map((t) => (
            <span key={t} className="tag">
              {themeLabel(field, t)}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function MemberProfile({ person }: { person: Person }) {
  const slot = allocation.byPerson[person.id];
  const best = bestFunctions(person, undefined, 5);
  const seg = SEGMENTS.find((s) => s.id === segmentOf(person));
  const slots = slotCount(person);
  const index = ordered.findIndex((p) => p.id === person.id);
  const prev = ordered[(index - 1 + ordered.length) % ordered.length];
  const next = ordered[(index + 1) % ordered.length];

  return (
    <div className="page profile">
      <nav className="profile-nav" aria-label="Navegar entre membros">
        <Link href="/membros">← Todos os membros</Link>
        <span>
          <Link href={`/membros/${prev.id}`}>‹ {prev.name.split(" ")[0]}</Link>
          {" · "}
          <Link href={`/membros/${next.id}`}>{next.name.split(" ")[0]} ›</Link>
        </span>
      </nav>

      <header className="profile-head">
        <span className="avatar huge">{initials(person.name)}</span>
        <div>
          <p className="eyebrow">{seg?.label}</p>
          <h1>{person.name}</h1>
          <p>
            {person.profissao ?? shortLabel(person.ocupacao)} · {regionLabel(person.region)}{" "}
            · {person.vertente} ·{" "}
            {person.distintivo ? "já recebeu o distintivo" : "ainda sem distintivo"}
          </p>
          <p className="muted">{seg?.detail}</p>
        </div>
      </header>

      <div className="profile-facts">
        <div>
          <span>Formação</span>
          <b>{shortLabel(person.formacao)}</b>
        </div>
        <div>
          <span>Compromisso</span>
          <b>{shortLabel(person.compromisso)}</b>
        </div>
        <div>
          <span>Faixas livres na semana</span>
          <b>{slots} de 21</b>
        </div>
        <div>
          <span>Situação nas frentes</span>
          <b>{shortLabel(person.situacaoFrentes)}</b>
        </div>
        <div>
          <span>Donativo</span>
          <b>{shortLabel(person.dmSituacao)}</b>
        </div>
      </div>

      <div className="profile-grid">
        <Card title="Onde serve melhor" wide>
          <div className="assign">
            <div>
              <h3>Titular em</h3>
              <Pills items={slot.titular.map(skillLabel)} />
            </div>
            <div>
              <h3>Reserva em</h3>
              <Pills items={slot.reserva.map(skillLabel)} />
            </div>
          </div>
          <h3>As cinco funções de maior índice, e por quê</h3>
          <table className="why">
            <thead>
              <tr>
                <th scope="col">Função</th>
                <th scope="col">Nota</th>
                <th scope="col">Quer a frente</th>
                <th scope="col">Tempo</th>
                <th scope="col">Índice</th>
              </tr>
            </thead>
            <tbody>
              {best.map((b) => (
                <tr key={b.skill.id}>
                  <th scope="row">{b.skill.label}</th>
                  <td>{b.nota}</td>
                  <td>{b.interesse === 1 ? "sim" : b.interesse > 0 ? "quer orientação" : "não"}</td>
                  <td>{formatIndex(b.tempo)}</td>
                  <td>
                    <span className="cand-index">
                      <i style={{ width: `${b.indice * 100}%` }} />
                      <b>{formatIndex(b.indice)}</b>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">
            Pesos padrão: nota 60%, interesse 20%, tempo 20%.{" "}
            <Link href="/alocacao">Ajustar na aba Alocação</Link>.
          </p>
        </Card>

        <Card title="Notas que se deu, comparadas ao grupo" wide>
          <div className="skill-compare">
            {meta.skillGroups.map((g) => (
              <div key={g.id} className="skill-group">
                <h3>{g.label}</h3>
                {meta.skills
                  .filter((s) => s.group === g.id)
                  .map((s) => {
                    const v = person.skills[s.id] ?? 0;
                    const m = groupMeans[s.id] ?? 0;
                    return (
                      <div
                        key={s.id}
                        className="sc-row"
                        title={`${s.label}: ${v} (média do grupo ${formatMean(m)})`}
                      >
                        <span>{s.label}</span>
                        <span className="sc-track">
                          <i
                            data-above={v > m || undefined}
                            style={{ width: `${(v / 5) * 100}%` }}
                          />
                          <em style={{ left: `${(m / 5) * 100}%` }} />
                        </span>
                        <b>{v || "—"}</b>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
          <p className="muted small">
            Barra: nota da pessoa. Traço: média do grupo. Verde-escuro quando está acima da
            média.
          </p>
        </Card>

        <Card title="Necessidades">
          <h3>Onde pede apoio</h3>
          <Pills items={person.apoio.map((a) => shortLabel(a))} />
          {person.apoioExtra ? <p>{person.apoioExtra}</p> : null}
          <h3>Como quer ser acompanhado</h3>
          <Pills items={person.acompanhamento} />
          <h3>O que ocupa seu tempo</h3>
          <Pills items={person.responsabilidades} />
          <h3>Necessidade financeira ligada à UL</h3>
          <Pills items={person.dmNecessidade} />
          {person.consideracao ? (
            <>
              <h3>A coordenação deve considerar</h3>
              <p>{person.consideracao}</p>
            </>
          ) : null}
        </Card>

        <Card title="O que espera da UL">
          <Answer person={person} field="expectativas" />
          <h3>O que o motiva</h3>
          <Pills items={person.motivacoes} />
        </Card>

        <Card title="O que a UL pode melhorar">
          <Answer person={person} field="favorecer" label="Para favorecer sua participação" />
          <Answer person={person} field="dmFortalecer" label="Para fortalecer o donativo" />
          <Answer
            person={person}
            field="conteudoSemanal"
            label="Para produzir conteúdo toda semana"
          />
        </Card>

        <Card title="Caminhada">
          <Answer person={person} field="crescer" label="Onde quer crescer" />
          <h3>Dimensões de maior interesse</h3>
          <Pills items={person.dimensoes} />
        </Card>

        <Card title="Frentes">
          <Pills items={person.frentes.map((id) => frontById(id)?.label ?? id)} />
          <h3>Como gostaria de contribuir</h3>
          <p>{person.contribuir ?? "—"}</p>
          <h3>Públicos com quem dialoga</h3>
          <Pills items={person.publicos} />
        </Card>

        <Card title="Disponibilidade na semana">
          <div className="person-week">
            <span />
            {meta.periods.map((p) => (
              <span key={p} className="h">
                {p}
              </span>
            ))}
            {meta.days.map((day) => (
              <Week key={day} day={day} person={person} />
            ))}
          </div>
          <h3>Comunicados</h3>
          <Pills items={person.comunicados.map((c) => shortLabel(c))} />
        </Card>

        <Card title="Dons e recursos" wide>
          <h3>Dons que oferece</h3>
          <p>{person.dons ?? "—"}</p>
          <Answer person={person} field="recursoNaoUsado" label="Recurso ainda não usado" />
        </Card>
      </div>
    </div>
  );
}

function Week({ day, person }: { day: string; person: Person }) {
  const slots = person.disponibilidade[day] ?? [];
  return (
    <>
      <span className="h">{shortLabel(day)}</span>
      {meta.periods.map((p) => (
        <span
          key={p}
          className="pw-cell"
          data-on={slots.includes(p) || undefined}
          aria-label={`${day} ${p}: ${slots.includes(p) ? "livre" : "ocupado"}`}
        />
      ))}
    </>
  );
}
