import Link from "next/link";
import type { ReactNode } from "react";
import { PersonChip } from "@/components/admin/PersonChip";
import { allocate, bestFunctions, formatIndex } from "@/lib/allocation";
import { memberClusterOf } from "@/lib/cluster";
import { editorialLines, STAGES, stageLevel, trainingPairs } from "@/lib/content";
import { frontById, initials, meta, people, regionLabel, sortedPeople } from "@/lib/dataset";
import { formatMean, shortLabel } from "@/lib/labels";
import { DEFAULT_GAIN, effectiveNota, formatNota, mentorRoles } from "@/lib/mentoring";
import { menteesOf, mentorOf, type Pairing, unpaired } from "@/lib/needs";
import { profileOf } from "@/lib/preferences";
import { revenueRoles } from "@/lib/revenue";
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

function pairNote(pair: Pairing): string {
  const slots = `${pair.shared} ${pair.shared === 1 ? "faixa livre" : "faixas livres"} em comum`;
  return `${pair.need.label.toLowerCase()} · ${slots}${pair.sameRegion ? " · mesma região" : ""}`;
}

function Mentoring({ person }: { person: Person }) {
  const mentor = mentorOf(person);
  const mentees = menteesOf(person);
  const waiting = unpaired.some((p) => p.id === person.id);
  return (
    <Card title="Acompanhamento">
      <h3>Pode ser acompanhado por</h3>
      {mentor ? (
        <div className="chips">
          <PersonChip person={mentor.mentor} note={pairNote(mentor)} />
        </div>
      ) : (
        <p className="muted">
          {waiting
            ? "Pediu apoio pessoal, mas ainda não há acompanhante com perfil e agenda em comum."
            : "Não pediu acompanhamento pessoal."}
        </p>
      )}
      <h3>Pode acompanhar</h3>
      {mentees.length ? (
        <div className="chips">
          {mentees.map((pair) => (
            <PersonChip key={pair.mentee.id} person={pair.mentee} note={pairNote(pair)} />
          ))}
        </div>
      ) : (
        <p className="muted">Nenhuma dupla sugerida.</p>
      )}
      <p className="muted small">
        Sugestão pelo pedido de apoio, pelas notas e formação de quem acompanha, pela região e
        pelas faixas livres em comum. Cada acompanhante recebe no máximo três pessoas.
      </p>
    </Card>
  );
}

function Preferences({ person }: { person: Person }) {
  const profile = profileOf(person);
  const cluster = memberClusterOf(person);
  const { mentora, aprende } = mentorRoles(person);
  const list = (cat: keyof typeof profile.byCategory) =>
    profile.byCategory[cat].map((x) => x.skill.label);
  return (
    <Card title="Preferências e mentoria">
      {profile.optOut ? (
        <p className="muted">Declarou que não pretende assumir uma frente neste momento.</p>
      ) : null}
      <h3>Preferidas: quer e tem nota 4 ou 5</h3>
      <Pills items={list("preferida")} />
      <h3>Quer desenvolver</h3>
      <Pills items={list("desenvolver")} />
      <h3>Latentes: nota alta sem ter marcado a frente</h3>
      <Pills items={list("latente")} />
      <h3>Preteridas: não marcou a frente e tem nota 1 ou 2</h3>
      <Pills items={list("preterida")} />
      <h3>Perfil</h3>
      <p>{cluster ? `${cluster.label} · ${cluster.tempoLabel}` : "—"}</p>
      {mentora.length ? (
        <>
          <h3>Pode mentorar</h3>
          <div className="chips">
            {mentora.map((p) => (
              <PersonChip key={`${p.skill.id}-${p.mentee.id}`} person={p.mentee} note={p.skill.label.toLowerCase()} />
            ))}
          </div>
        </>
      ) : null}
      {aprende.length ? (
        <>
          <h3>Pode ser mentorado</h3>
          <div className="chips">
            {aprende.map((p) => (
              <PersonChip
                key={p.skill.id}
                person={p.mentor}
                note={`${p.skill.label.toLowerCase()} · nota ${p.notaBase} → ${formatNota(effectiveNota(p, DEFAULT_GAIN))}`}
              />
            ))}
          </div>
        </>
      ) : null}
      <p className="muted small">
        Preferência cruza as frentes marcadas com as notas. Mentoria com ganho padrão de +
        {DEFAULT_GAIN} ponto. <Link href="/alocacao">Ver na aba Alocação</Link>.
      </p>
    </Card>
  );
}

function ContentRoles({ person }: { person: Person }) {
  const stages = STAGES.filter((s) => stageLevel(person, s) >= 4);
  const lines = editorialLines.filter((l) => l.people.some((p) => p.id === person.id));
  const learning = trainingPairs.find((t) => t.learner.id === person.id);
  const teaching = trainingPairs.filter((t) => t.trainer.id === person.id);
  return (
    <Card title="Conteúdo">
      <h3>Etapas da produção com nota 4 ou 5</h3>
      <Pills items={stages.map((s) => s.label)} />
      <h3>Linhas editoriais em que entra</h3>
      {lines.length ? (
        <div className="pills">
          {lines.map((l) => {
            const role = [
              l.voices.some((p) => p.id === person.id) ? "voz" : null,
              l.writers.some((p) => p.id === person.id) ? "texto" : null,
            ]
              .filter(Boolean)
              .join(" e ");
            return (
              <span key={l.id} className="pill">
                {l.topic} para {shortLabel(l.publico).toLowerCase()}
                {role ? ` · ${role}` : ""}
              </span>
            );
          })}
        </div>
      ) : (
        <p className="muted">—</p>
      )}
      {learning ? (
        <>
          <h3>Pode aprender {skillLabel(learning.skill).toLowerCase()} com</h3>
          <div className="chips">
            <PersonChip person={learning.trainer} />
          </div>
        </>
      ) : null}
      {teaching.length ? (
        <>
          <h3>Pode ensinar</h3>
          <div className="chips">
            {teaching.map((t) => (
              <PersonChip key={t.learner.id} person={t.learner} note={skillLabel(t.skill).toLowerCase()} />
            ))}
          </div>
        </>
      ) : null}
      <p className="muted small">
        <Link href="/conteudo">Ver a aba Conteúdo</Link>.
      </p>
    </Card>
  );
}

function RevenueRoles({ person }: { person: Person }) {
  const models = revenueRoles(person);
  return (
    <Card title="Renda">
      <h3>Modelos de renda em que já tem o perfil</h3>
      <Pills items={models.map((m) => m.label)} />
      <h3>Situação no donativo</h3>
      <p>{shortLabel(person.dmSituacao)}</p>
      {person.dmPrioridades.length ? (
        <>
          <h3>Para onde quer que o donativo vá</h3>
          <Pills items={person.dmPrioridades.map((p) => shortLabel(p))} />
        </>
      ) : null}
      <p className="muted small">
        Perfil pelas notas, pela área profissional e pelos públicos com quem dialoga.{" "}
        <Link href="/sustentabilidade">Ver a aba Sustentabilidade</Link>.
      </p>
    </Card>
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

        <Preferences person={person} />
        <Mentoring person={person} />
        <ContentRoles person={person} />
        <RevenueRoles person={person} />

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
