"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ClusterView } from "@/components/allocation/ClusterView";
import { MentoringView } from "@/components/allocation/MentoringView";
import { PreferenceMatrix } from "@/components/allocation/PreferenceMatrix";
import {
  allocate,
  bestFunctions,
  COVERAGE_LABEL,
  DEFAULT_WEIGHTS,
  formatIndex,
  MIN_FORTES,
  RESERVAS,
  TITULAR_CAP,
  type Candidate,
  type Coverage,
  type FunctionAllocation,
  type Weights,
} from "@/lib/allocation";
import { DEFAULT_MEMBER_K } from "@/lib/cluster";
import { frontById, initials, meta, people, sortedPeople } from "@/lib/dataset";
import { frontShort } from "@/lib/labels";
import {
  buildMentoring,
  DEFAULT_GAIN,
  formatNota,
  MAX_GAIN,
  MENTOR_CAP,
} from "@/lib/mentoring";
import { segmentLabel, segmentOf } from "@/lib/segments";

const TONE: Record<Coverage, string> = { coberta: "good", fragil: "warn", lacuna: "bad" };

type View = "funcao" | "pessoa" | "preferencias" | "clusters" | "mentoria";

const VIEWS: { id: View; label: string }[] = [
  { id: "funcao", label: "Por função" },
  { id: "pessoa", label: "Por pessoa" },
  { id: "preferencias", label: "Preferências" },
  { id: "clusters", label: "Clusters" },
  { id: "mentoria", label: "Mentoria" },
];

function Delta({ value }: { value: number }) {
  if (!value) return null;
  return (
    <sup className="delta" title="Diferença com a mentoria ligada">
      {value > 0 ? `+${value}` : value}
    </sup>
  );
}

const SLIDERS: { key: keyof Weights; label: string; hint: string }[] = [
  { key: "nota", label: "Nota na função", hint: "A nota de 1 a 5 que a pessoa se deu." },
  {
    key: "interesse",
    label: "Interesse na frente",
    hint: "Se marcou alguma frente que usa a função.",
  },
  { key: "tempo", label: "Tempo e compromisso", hint: "Faixas livres e tipo de compromisso." },
];

function skillLabel(id: string) {
  return meta.skills.find((s) => s.id === id)?.label ?? id;
}

export function AllocationBoard() {
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);
  const [view, setView] = useState<View>("funcao");
  const [comMentoria, setComMentoria] = useState(false);
  const [gain, setGain] = useState(DEFAULT_GAIN);
  const [k, setK] = useState(DEFAULT_MEMBER_K);
  const mentoring = useMemo(() => buildMentoring(gain), [gain]);
  const base = useMemo(() => allocate(weights), [weights]);
  const mentored = useMemo(() => allocate(weights, mentoring.boosts), [weights, mentoring]);
  const allocation = comMentoria ? mentored : base;
  const total = weights.nota + weights.interesse + weights.tempo || 1;

  const byCoverage = (c: Coverage) => allocation.functions.filter((f) => f.coverage === c);
  const delta = (c: Coverage) =>
    comMentoria
      ? byCoverage(c).length - base.functions.filter((f) => f.coverage === c).length
      : 0;
  const titulares = people.filter((p) => allocation.byPerson[p.id].titular.length > 0);
  const presenca = people
    .map((p) => ({
      person: p,
      n: allocation.byPerson[p.id].titular.length + allocation.byPerson[p.id].reserva.length,
    }))
    .sort((a, b) => b.n - a.n);
  const isDefault =
    weights.nota === DEFAULT_WEIGHTS.nota &&
    weights.interesse === DEFAULT_WEIGHTS.interesse &&
    weights.tempo === DEFAULT_WEIGHTS.tempo;

  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Alocação</p>
        <h1>Quem vai para cada uma das {meta.skills.length} funções</h1>
        <p>
          Cada habilidade avaliada de 1 a 5 é tratada como uma função. O índice combina a
          nota, o interesse declarado nas frentes que usam a função e o tempo disponível.
          Cada função recebe um titular e {RESERVAS} reservas; ninguém é titular de mais
          de {TITULAR_CAP} funções. As abas Preferências, Clusters e Mentoria mostram o que
          cada membro quer e evita, os perfis parecidos e quem pode formar quem.
        </p>
      </header>

      <div className="alloc-summary">
        <div data-tone="good">
          <b>
            {byCoverage("coberta").length}
            <Delta value={delta("coberta")} />
          </b>
          <span>funções cobertas{comMentoria ? ", com mentoria" : ""}</span>
        </div>
        <div data-tone="warn">
          <b>
            {byCoverage("fragil").length}
            <Delta value={delta("fragil")} />
          </b>
          <span>frágeis: menos de {MIN_FORTES} pessoas com nota 4 ou 5</span>
        </div>
        <div data-tone="bad">
          <b>
            {byCoverage("lacuna").length}
            <Delta value={delta("lacuna")} />
          </b>
          <span>lacunas: ninguém com nota 3 ou mais</span>
        </div>
        <div>
          <b>{titulares.length}</b>
          <span>membros como titulares</span>
        </div>
        <div>
          <b>{presenca[0]?.n ?? 0}</b>
          <span>
            funções dependem de{" "}
            <Link href={`/membros/${presenca[0]?.person.id}`}>{presenca[0]?.person.name}</Link>{" "}
            (titular ou reserva)
          </span>
        </div>
      </div>

      <section className="panel weights" aria-labelledby="weights-title">
        <div className="panel-head">
          <div>
            <h2 id="weights-title">Pesos do índice</h2>
            <p>Arraste para testar outros critérios. Tudo recalcula na hora.</p>
          </div>
          <button
            type="button"
            className="chip"
            disabled={isDefault}
            onClick={() => setWeights(DEFAULT_WEIGHTS)}
          >
            Voltar ao padrão
          </button>
        </div>
        <div className="weights-grid">
          {SLIDERS.map((s) => (
            <label key={s.key} className="weight">
              <span className="weight-top">
                <b>{s.label}</b>
                <em>{Math.round((weights[s.key] / total) * 100)}%</em>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(weights[s.key] * 100)}
                onChange={(e) =>
                  setWeights({ ...weights, [s.key]: Number(e.target.value) / 100 })
                }
              />
              <span className="weight-hint">{s.hint}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="panel weights mentor-panel" aria-labelledby="mentor-title">
        <div className="panel-head">
          <div>
            <h2 id="mentor-title">Mentoria</h2>
            <p>
              Especialistas (nota 4 ou 5) acompanham membros medianos (nota 2 ou 3) que têm
              tempo. Ligada, a nota de quem é acompanhado sobe e a alocação recalcula.
            </p>
          </div>
          <label className="toggle">
            <input
              type="checkbox"
              checked={comMentoria}
              onChange={(e) => setComMentoria(e.target.checked)}
            />
            <span>Com mentoria</span>
          </label>
        </div>
        <div className="weights-grid">
          <label className="weight">
            <span className="weight-top">
              <b>Ganho na nota</b>
              <em>+{formatNota(gain)}</em>
            </span>
            <input
              type="range"
              min={0}
              max={MAX_GAIN}
              step={0.5}
              value={gain}
              onChange={(e) => setGain(Number(e.target.value))}
            />
            <span className="weight-hint">
              Pontos somados com duas ou mais faixas livres em comum; metade com uma. Nunca
              passa a nota do especialista.
            </span>
          </label>
          <div className="mentor-stats">
            <b>{mentoring.pairs.length}</b>
            <span>
              duplas em {new Set(mentoring.pairs.map((p) => p.skill.id)).size} funções, com{" "}
              {new Set(mentoring.pairs.map((p) => p.mentor.id)).size} especialistas (até{" "}
              {MENTOR_CAP} aprendizes cada)
            </span>
          </div>
          <div className="mentor-stats">
            <b>
              {mentored.functions.filter((f) => f.coverage === "coberta").length -
                base.functions.filter((f) => f.coverage === "coberta").length}
            </b>
            <span>funções a mais ficam cobertas com a mentoria</span>
          </div>
        </div>
      </section>

      <div className="view-switch" role="tablist" aria-label="Visão">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            className="chip"
            aria-selected={view === v.id}
            data-on={view === v.id}
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === "preferencias" ? (
        <PreferenceMatrix k={k} mentoring={comMentoria ? mentoring : null} />
      ) : view === "clusters" ? (
        <ClusterView k={k} onK={setK} />
      ) : view === "mentoria" ? (
        <MentoringView mentoring={mentoring} base={base} mentored={mentored} />
      ) : view === "funcao" ? (
        <>
          <Gaps functions={allocation.functions} />
          {meta.skillGroups.map((g) => (
            <section key={g.id} className="alloc-group" aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="section-title">
                {g.label}
              </h2>
              <div className="fn-grid">
                {allocation.functions
                  .filter((f) => f.skill.group === g.id)
                  .map((f) => (
                    <FunctionCard key={f.skill.id} fn={f} />
                  ))}
              </div>
            </section>
          ))}
        </>
      ) : (
        <ByPerson allocation={allocation} weights={weights} />
      )}

      <section className="panel" aria-labelledby="method-alloc">
        <div className="panel-head">
          <h2 id="method-alloc">Método</h2>
        </div>
        <div className="method">
          <p>
            Índice de 0 a 100 = peso da nota × (nota − 1) ÷ 4 + peso do interesse × (1
            se marcou uma frente que usa a função, 0,5 se pediu para ser orientado, 0
            caso contrário) + peso do tempo × (60% faixas livres na semana, 40% tipo de
            compromisso).
          </p>
          <p>
            A atribuição começa pelas funções com menos pessoas de nota 4 ou 5, para que
            quem é raro não seja usado numa função fácil. Só entra como titular quem tem
            nota 3 ou mais e não declarou que não pretende assumir frente agora.
          </p>
          <p>
            Preferências e preterências cruzam a vontade (marcou uma frente que usa a
            função) com a aptidão (nota). Preferida: quer e tem nota 4 ou 5. Quer
            desenvolver: quer, com nota até 3. Latente: nota 4 ou 5 sem ter marcado a
            frente. Preterida: não marcou e tem nota 1 ou 2. Na visão por frente, a nota é a
            média das funções da frente.
          </p>
          <p>
            Os clusters usam k-means sem sorteio. Cada membro vira um vetor com a afinidade
            média (60% nota, 40% interesse) em cada grupo de funções e o tempo disponível;
            cada função vira um vetor com a afinidade de cada membro. O primeiro centro é o
            vetor mais forte e os seguintes, os mais distantes, então o resultado não muda
            entre visitas.
          </p>
          <p>
            Na mentoria, as funções mais escassas escolhem primeiro. Aprendiz é quem tem
            nota 2 ou 3, tempo alto ou médio e não declarou que não pretende assumir frente;
            quem quer a frente vem antes. O especialista, com nota 4 ou 5, precisa de ao
            menos uma faixa livre em comum e é escolhido pelas faixas em comum, pela mesma
            região e por ter se oferecido para ensinar. A nota efetiva soma o ganho (inteiro
            com duas faixas em comum, metade com uma), sem passar a nota do especialista.
          </p>
          <p>
            As notas são autoavaliação. O índice é um ponto de partida para a conversa
            com cada membro, não uma decisão.
          </p>
        </div>
      </section>
    </div>
  );
}

function CandidateRow({ c, role }: { c: Candidate; role: string }) {
  return (
    <li className="cand">
      <span className="avatar">{initials(c.person.name)}</span>
      <span className="cand-name">
        <Link href={`/membros/${c.person.id}`}>{c.person.name}</Link>
        <small>
          {role} · nota {c.mentorada ? `${c.notaBase} → ${formatNota(c.nota)} com mentoria` : c.nota}
          {c.interesse === 1 ? " · quer a frente" : ""}
        </small>
      </span>
      <span className="cand-index" title="Índice de alocação">
        <i style={{ width: `${c.indice * 100}%` }} />
        <b>{formatIndex(c.indice)}</b>
      </span>
    </li>
  );
}

function FunctionCard({ fn }: { fn: FunctionAllocation }) {
  return (
    <article className="fn" data-coverage={fn.coverage}>
      <header>
        <h3>{fn.skill.label}</h3>
        <span className="tag" data-tone={TONE[fn.coverage]}>
          {COVERAGE_LABEL[fn.coverage]}
        </span>
      </header>
      <p className="fn-meta">
        {fn.fortes} com nota 4 ou 5
        {fn.fortesComMentoria > fn.fortes
          ? ` (+${fn.fortesComMentoria - fn.fortes} com mentoria)`
          : ""}{" "}
        · usada em{" "}
        {fn.fronts.length
          ? fn.fronts.map((id) => frontShort(id, frontById(id)?.label ?? id)).join(", ")
          : "nenhuma frente"}
      </p>
      <ul className="cands">
        {fn.titular ? (
          <CandidateRow c={fn.titular} role="Titular" />
        ) : (
          <li className="empty">Sem titular com nota 3 ou mais.</li>
        )}
        {fn.reservas.map((r) => (
          <CandidateRow key={r.person.id} c={r} role="Reserva" />
        ))}
      </ul>
      {fn.coverage !== "coberta" && fn.formar.length > 0 ? (
        <p className="fn-formar">
          Para formar: {fn.formar.map((p) => p.name.split(" ")[0]).join(", ")} (querem a
          frente, nota 2 ou 3).
        </p>
      ) : null}
      <details>
        <summary>Ranking completo</summary>
        <ol className="ranking">
          {fn.ranking.slice(0, 10).map((c) => (
            <li key={c.person.id}>
              <span>{c.person.name}</span>
              <span>nota {c.mentorada ? `${c.notaBase}→${formatNota(c.nota)}` : c.nota}</span>
              <span>{formatIndex(c.indice)}</span>
            </li>
          ))}
        </ol>
      </details>
    </article>
  );
}

function Gaps({ functions }: { functions: FunctionAllocation[] }) {
  const weak = functions.filter((f) => f.coverage !== "coberta");
  if (weak.length === 0) return null;
  return (
    <section className="panel gaps" aria-labelledby="gaps-title">
      <div className="panel-head">
        <div>
          <h2 id="gaps-title">Onde o grupo está exposto</h2>
          <p>Funções que dependem de uma ou duas pessoas, ou sem ninguém preparado.</p>
        </div>
      </div>
      <ul>
        {weak.map((f) => (
          <li key={f.skill.id}>
            <span className="tag" data-tone={TONE[f.coverage]}>
              {COVERAGE_LABEL[f.coverage]}
            </span>
            <b>{f.skill.label}</b>
            <span>
              {f.fortes} com nota alta.{" "}
              {f.formar.length > 0
                ? `Formar quem já quer a frente: ${f.formar.map((p) => p.name).join(", ")}.`
                : "Ninguém com interesse para formar: buscar fora do grupo."}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ByPerson({
  allocation,
  weights,
}: {
  allocation: ReturnType<typeof allocate>;
  weights: Weights;
}) {
  return (
    <section className="panel" aria-labelledby="by-person">
      <div className="panel-head">
        <div>
          <h2 id="by-person">Onde cada membro rende mais</h2>
          <p>
            Funções atribuídas e as três de maior índice. Em vermelho, quem aparece em
            muitas funções e pode ficar sobrecarregado.
          </p>
        </div>
      </div>
      <div className="cross">
        <table className="by-person">
          <thead>
            <tr>
              <th scope="col">Membro</th>
              <th scope="col">Perfil</th>
              <th scope="col">Titular</th>
              <th scope="col">Reserva</th>
              <th scope="col">Melhores funções pelo índice</th>
            </tr>
          </thead>
          <tbody>
            {sortedPeople(people).map((p) => {
              const slot = allocation.byPerson[p.id];
              const load = slot.titular.length + slot.reserva.length;
              return (
                <tr key={p.id} data-load={load >= 6 || undefined}>
                  <th scope="row">
                    <Link href={`/membros/${p.id}`}>{p.name}</Link>
                  </th>
                  <td>{segmentLabel(segmentOf(p))}</td>
                  <td>{slot.titular.map(skillLabel).join(", ") || "—"}</td>
                  <td>
                    {slot.reserva.length ? (
                      <span data-load={load >= 6 || undefined}>
                        {slot.reserva.map(skillLabel).join(", ")}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {bestFunctions(p, weights)
                      .map((b) => `${b.skill.label} (${formatIndex(b.indice)})`)
                      .join(", ")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
