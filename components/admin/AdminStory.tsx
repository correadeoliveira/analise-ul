import Link from "next/link";
import type { ReactNode } from "react";
import { ChapterNav } from "@/components/admin/ChapterNav";
import { CircleChart } from "@/components/admin/CircleChart";
import { DemandFlow } from "@/components/admin/DemandFlow";
import { Cadence, type Kpi, KpiTable, Raci, Roadmap } from "@/components/admin/Governance";
import { HubSpoke } from "@/components/admin/HubSpoke";
import { LeaderSeats } from "@/components/admin/LeaderSeats";
import { MatrixGrid } from "@/components/admin/MatrixGrid";
import { ModelTabs } from "@/components/admin/ModelTabs";
import { type OrgBox, OrgTree } from "@/components/admin/OrgTree";
import { OverlapMatrix } from "@/components/admin/OverlapMatrix";
import { ChipList, RingLegend } from "@/components/admin/PersonChip";
import { RingsChart } from "@/components/admin/RingsChart";
import { ScoreHeatmap } from "@/components/admin/ScoreHeatmap";
import { StarModel } from "@/components/admin/StarModel";
import { Voice } from "@/components/story/MiniCharts";
import { frontById, people } from "@/lib/dataset";
import { insights as I } from "@/lib/insights";
import { formatMean, frontShort } from "@/lib/labels";
import {
  APOSTOLIC_FRONTS,
  corePool,
  CRITERIA,
  frontStats,
  hasFixedCommitment,
  leadershipPool,
  MASSA_CRITICA,
  meanFronts,
  type ModelDef,
  MODELS,
  org,
  PILLARS,
  REAL_FRONTS,
  REFERENCES,
  rings,
  SCORES,
  scoreMean,
  topOverlaps,
  variaCount,
} from "@/lib/org";

const CHAPTERS = [
  { id: "diagnostico", label: "Diagnóstico" },
  { id: "principios", label: "Princípios" },
  { id: "opcoes", label: "Seis opções" },
  { id: "comparacao", label: "Comparação" },
  { id: "recomendacao", label: "Recomendação" },
  { id: "transicao", label: "Transição" },
];

const PRESENCIAL = "Conversas individuais presenciais";

const ADM: OrgBox = {
  id: "adm",
  kicker: "Autoridade espiritual e doutrinal",
  title: "Administrador Apostólico",
  detail: "orienta a vida espiritual e guarda o carisma",
};

function Chapter({
  id,
  n,
  kicker,
  title,
  lede,
  children,
}: {
  id: string;
  n: number;
  kicker: string;
  title: string;
  lede: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="adm-chapter" aria-labelledby={`${id}-title`}>
      <header className="adm-chapter-head">
        <p className="eyebrow">
          Capítulo {n} · {kicker}
        </p>
        <h2 id={`${id}-title`}>{title}</h2>
        <p className="adm-lede">{lede}</p>
      </header>
      {children}
    </section>
  );
}

function Block({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="adm-block">
      <div className="adm-block-head">
        <h3>{title}</h3>
        {note ? <p>{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

function Advice({ label = "Leitura do consultor", children }: { label?: string; children: ReactNode }) {
  return (
    <aside className="advice">
      <p className="advice-k">{label}</p>
      <div>{children}</div>
    </aside>
  );
}

function ModelPanel({ def, children }: { def: ModelDef; children: ReactNode }) {
  return (
    <article className="model">
      <header className="model-head">
        <span className="model-letter">{def.letter}</span>
        <div>
          <h3>{def.name}</h3>
          <p>{def.thesis}</p>
          <p className="model-insp">Inspiração: {def.inspiration}</p>
        </div>
        <div className="model-seats">
          <b>{def.seats}</b>
          <span>{def.seatsNote}</span>
        </div>
      </header>
      <div className="model-diagram">{children}</div>
      <div className="model-cols">
        <section>
          <h4>Funciona porque</h4>
          <ul>
            {def.works.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
        <section data-tone="warn">
          <h4>Riscos</h4>
          <ul>
            {def.risks.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
        <section>
          <h4>Exige da coordenação</h4>
          <ul>
            {def.demands.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
      </div>
      <p className="model-verdict">
        <b>Conselho do consultor.</b> {def.verdict}
      </p>
    </article>
  );
}

function frontsOf(fronts: string[]): string[] {
  return fronts.map((f) => frontShort(f, frontById(f)?.label ?? f));
}

function PillarChart() {
  const { units, leaders, members, unplaced } = org.pillar;
  return (
    <>
      <OrgTree
        root={ADM}
        council={{
          id: "conselho-a",
          kicker: "Mensal",
          title: "Conselho dos pilares",
          detail: "Administrador e quatro coordenadores",
        }}
        units={units.map((u) => ({
          id: u.id,
          kicker: "Pilar",
          title: u.label,
          detail: u.detail,
          lead: leaders[u.id],
          people: members[u.id],
          tags: frontsOf(u.fronts),
        }))}
      />
      {unplaced.length ? (
        <div className="org-aside">
          <b>Ainda sem pilar, em acolhida:</b>
          <ChipList people={unplaced} />
        </div>
      ) : null}
    </>
  );
}

function AsIsChart() {
  return (
    <OrgTree
      root={ADM}
      group={{
        title: `${REAL_FRONTS.length} frentes, cada uma com um coordenador`,
        detail: `${APOSTOLIC_FRONTS.length} apostólicas, mais o apoio operacional e as atividades de grupo. Em vermelho, menos de ${MASSA_CRITICA} interessados.`,
      }}
      units={frontStats.map((f) => ({
        id: f.id,
        kicker: APOSTOLIC_FRONTS.includes(f.id) ? "Frente" : "Apoio",
        title: frontShort(f.id, f.id),
        detail: frontById(f.id)?.detail || undefined,
        tone: f.interested.length < MASSA_CRITICA ? "warn" : "unit",
        footer: (
          <p className="obox-stat">
            <b>{f.interested.length}</b> interessados · <b>{f.pool.length}</b> no grupo de
            liderança
          </p>
        ),
      }))}
    />
  );
}

function HybridChart() {
  const h = org.hybrid;
  const allLeaders = [
    ...h.units.flatMap((u) => (h.leaders[u.id] ? [h.leaders[u.id]!.person] : [])),
    ...h.roles.flatMap((r) => (r.leader ? [r.leader.person] : [])),
  ];
  const tags: Record<string, string[]> = {
    operacoes: ["Apoio operacional", "Atividades de grupo", "Banco de demandas"],
  };
  return (
    <>
      <OrgTree
        root={ADM}
        council={{
          id: "conselho",
          kicker: "Mensal, 1 h 30",
          title: "Conselho de coordenação",
          detail: `${h.seats} pessoas: quatro coordenadores de pilar e três responsáveis transversais`,
          people: allLeaders,
        }}
        units={h.units.map((u) => ({
          id: u.id,
          kicker: "Pilar",
          title: u.label,
          detail: u.detail,
          lead: h.leaders[u.id],
          people: h.members[u.id],
          tags: tags[u.id] ?? frontsOf(u.fronts),
        }))}
        band={{
          title: "Papéis transversais",
          detail: "atravessam os quatro pilares e respondem ao conselho",
          boxes: h.roles.map((r) => ({
            id: r.unit.id,
            kicker: "Transversal",
            title: r.unit.label,
            detail: r.unit.detail,
            lead: r.leader,
            leadLabel: "Responsável",
            people: r.team,
            footer:
              r.unit.id === "t-gestao" && r.team.length < 2 ? (
                <p className="obox-stat obox-warn">
                  Equipe enxuta: quem tem nota alta em finanças e projetos já ocupa outro
                  papel. Formar um segundo nome é prioridade.
                </p>
              ) : undefined,
          })),
        }}
      />
      <div className="org-aside-row">
        <div className="org-aside">
          <b>Sucessão: grupo de liderança sem papel agora</b>
          <span>Reservas naturais dos coordenadores e primeiros a assumir forças-tarefa.</span>
          <ChipList people={h.successors} />
        </div>
        <div className="org-aside">
          <b>Banco de demandas</b>
          <span>
            Operações e Secretaria abre e distribui. Todo membro dos anéis ativo e pontual
            pode assumir uma demanda, de qualquer pilar.
          </span>
        </div>
        {h.toOrient.length ? (
          <div className="org-aside">
            <b>A orientar</b>
            <span>Sem frente marcada além de “ainda não sei”.</span>
            <ChipList people={h.toOrient} />
          </div>
        ) : null}
      </div>
    </>
  );
}

const DIAGRAMS: Record<string, () => ReactNode> = {
  pilares: () => <PillarChart />,
  matriz: () => <MatrixGrid />,
  circulos: () => <CircleChart />,
  celulas: () => <HubSpoke />,
  projetos: () => <DemandFlow />,
  aneis: () => <RingsChart />,
};

export function AdminStory() {
  const n = people.length;
  const presencial = I.acompanhamento.find((r) => r.key === PRESENCIAL)?.n ?? 0;
  const unidade = I.favorecer.find((r) => r.id === "unidade")?.n ?? 0;
  const fixedCount = people.filter(hasFixedCommitment).length;
  const small = frontStats.filter((f) => f.interested.length < MASSA_CRITICA);
  const top3 = topOverlaps
    .slice(0, 3)
    .map((o) => `${frontShort(o.a, o.a)} com ${frontShort(o.b, o.b)}`)
    .join("; ");
  const acolhida = rings.find((r) => r.id === "acolhida")?.people ?? [];
  const pure = SCORES.filter((s) => !s.recommended && s.id !== "hoje").map(scoreMean);
  const fmt = (v: number) => v.toFixed(1).replace(".", ",");
  const hybridMean = scoreMean(SCORES.find((s) => s.recommended)!);
  const todayMean = scoreMean(SCORES.find((s) => s.id === "hoje")!);
  const naoContribuem = I.parou + I.nunca;
  const h = org.hybrid;
  const hybridLeaders = [
    ...Object.values(h.leaders),
    ...h.roles.map((r) => r.leader),
  ].filter((l) => l !== null);
  const hybridInPool = hybridLeaders.filter((l) => l.inPool).length;
  const coreInCouncil = corePool.filter((p) => !h.successors.includes(p)).length;

  const kpis: Kpi[] = [
    {
      label: "Membros com conversa individual no mês",
      base: "não medido",
      goal: `pelo menos ${Math.round(n * 0.8)} de ${n}`,
      why: `${presencial} preferem esse formato de acompanhamento.`,
    },
    {
      label: "Demandas entregues no prazo",
      base: "não há banco de demandas",
      goal: "7 em cada 10",
      why: "Mostra se a direção pedida virou ação.",
    },
    {
      label: "Conteúdos publicados por semana",
      base: "não medido",
      goal: "3 por semana",
      why: `${I.wantDigital.length} querem o Digital: a pauta precisa aparecer.`,
    },
    {
      label: "Contribuintes regulares do donativo",
      base: `${I.regular} de ${n}`,
      goal: `${I.regular + 5} de ${n}`,
      why: `${naoContribuem} não contribuem hoje; as sugestões pedem transparência e ações visíveis.`,
    },
    {
      label: "Membros em acolhida com frente definida",
      base: `0 de ${acolhida.length}`,
      goal: `${acolhida.length} de ${acolhida.length}`,
      why: "Discernimento sem acompanhamento vira afastamento.",
    },
    {
      label: "Maior número de funções numa só pessoa",
      base: `${I.maisCitado?.n ?? 0} na aba Alocação`,
      goal: "até 2 papéis",
      why: "Evita depender de poucos e esgotar o núcleo.",
    },
  ];

  const principles = [
    {
      title: "Desenhe para o tempo que existe",
      data: `${variaCount} de ${n} têm tempo variável; ${fixedCount} aceitam compromisso semanal, quinzenal ou contínuo.`,
      text: "A estrutura precisa funcionar com quem aparece de vez em quando, sem tratar isso como falta de compromisso.",
      ref: "Voluntariado episódico: Macduff (2005); Hustinx e Lammertyn (2003)",
    },
    {
      title: "Poucas cadeiras, bem ocupadas",
      data: `${corePool.length} pessoas juntam vontade de conduzir e compromisso fixo; ${leadershipPool.length} têm uma das duas.`,
      text: "Organizações pequenas pedem estrutura simples. Cada cadeira vazia ou mal ocupada custa mais do que uma cadeira a menos.",
      ref: "Mintzberg, a estrutura simples",
    },
    {
      title: "Subsidiariedade",
      data: "O pedido de autonomia para quem já atua aparece ao lado do pedido de proximidade.",
      text: "O que o pilar resolve, o pilar decide. O conselho decide o que é comum. O Administrador guarda a doutrina e o carisma.",
      ref: "Quadragesimo Anno, n. 79; Compêndio da Doutrina Social da Igreja, nn. 185 a 188",
    },
    {
      title: "Proximidade antes de cobrança",
      data: `${presencial} preferem conversa individual presencial; ${I.espiritual} pedem apoio na vida espiritual.`,
      text: "Antes de distribuir tarefas, cada membro precisa de alguém que o conheça pelo nome e acompanhe sua caminhada.",
      ref: "McChrystal, Team of Teams: confiança antes de coordenação",
    },
    {
      title: "Compartilhe o que é escasso",
      data: `${I.wantDigital.length} querem o Digital; ${I.redesFortes} têm nota 4 ou 5 em redes sociais.`,
      text: "Competências raras não podem ficar presas a uma frente. Elas servem todos e formam novos.",
      ref: "Chapters e guilds: Kniberg e Ivarsson (2012)",
    },
    {
      title: "Um carisma, uma linguagem",
      data: `${unidade} pedem mais unidade e carisma comum para a UL favorecer sua participação.`,
      text: "Menos unidades com nomes claros ajudam todos a contar a mesma história sobre o que a UL é.",
      ref: "Galbraith, Star Model; Laloux, propósito",
    },
  ];

  const pieces = [
    {
      piece: "Quatro pilares",
      answer: `${I.pedemDirecao.length} pedem direção. Cada membro passa a ter uma casa e um coordenador de referência, em vez de várias frentes com coordenadores diferentes.`,
    },
    {
      piece: "Núcleo Digital transversal",
      answer: `${I.wantDigital.length} querem o Digital e só ${I.redesFortes} têm nota alta em redes. O núcleo atende os quatro pilares e forma quem quer aprender.`,
    },
    {
      piece: "Gestão e Transparência",
      answer: `${naoContribuem} não contribuem com o donativo hoje. Prestação de contas em data fixa responde às sugestões de transparência e de ações visíveis.`,
    },
    {
      piece: "Acolhida e Acompanhamento",
      answer: `${acolhida.length} estão em discernimento e ${presencial} preferem conversa presencial. A acolhida tem dono e agenda.`,
    },
    {
      piece: "Anéis e banco de demandas",
      answer: `${variaCount} têm tempo variável. Cada anel pede o que a pessoa pode dar, e o banco transforma esse tempo em entrega com prazo.`,
    },
  ];

  return (
    <main className="adm">
      <section className="hero adm-hero">
        <p className="eyebrow">Administrativo · leitura de consultoria</p>
        <h1>
          Gente dedicada, estrutura pesada: <em>como organizar a UL</em>
        </h1>
        <p className="hero-lede">
          {n} voluntários se espalham por {REAL_FRONTS.length} frentes, e a maioria tem
          tempo que varia. Esta seção lê os dados como um consultor leria: diagnostica a
          estrutura atual, compara seis formas de organizar a UL com cada membro
          posicionado e termina com uma recomendação e um plano de 90 dias.
        </p>
        <div className="hero-figures">
          <div>
            <b>{APOSTOLIC_FRONTS.length}</b>
            <span>cadeiras de coordenação no modelo atual</span>
          </div>
          <div>
            <b>{corePool.length}</b>
            <span>membros com vontade de conduzir e compromisso fixo</span>
          </div>
          <div>
            <b>{formatMean(meanFronts).replace(/0$/, "")}</b>
            <span>frentes marcadas por membro, em média</span>
          </div>
          <div>
            <b>{variaCount}</b>
            <span>dizem que o tempo disponível varia</span>
          </div>
        </div>
      </section>

      <ChapterNav chapters={CHAPTERS} />

      <Chapter
        id="diagnostico"
        n={1}
        kicker="Diagnóstico"
        title="A estrutura de hoje pede mais líderes do que a UL tem"
        lede={
          <>
            Hoje o Administrador Apostólico conduz a UL e cada frente tem um coordenador. É
            o desenho natural de quem cresceu abrindo frentes conforme surgiam vocações. Com{" "}
            {n} membros, porém, ele cobra um preço: muitas cadeiras e pouca gente em cada
            sala.
          </>
        }
      >
        <Block
          title="O organograma atual"
          note={
            <>
              {small.length} frentes têm menos de {MASSA_CRITICA} interessados:{" "}
              {small.map((f) => frontShort(f.id, f.id)).join(", ")}. Sem massa crítica, o
              coordenador acaba coordenando a si mesmo.
            </>
          }
        >
          <AsIsChart />
        </Block>

        <div className="adm-pair">
          <Block
            title="Cadeiras e pessoas"
            note={
              <>
                No papel, o grupo de liderança parece suficiente. Mas só {corePool.length}{" "}
                pessoas juntam a vontade de conduzir e um compromisso fixo, e seriam elas a
                sustentar {APOSTOLIC_FRONTS.length} cadeiras.
              </>
            }
          >
            <LeaderSeats />
          </Block>
          <Block
            title="Os membros já agruparam as frentes"
            note={
              <>
                Cada membro marcou {formatMean(meanFronts).replace(/0$/, "")} frentes em
                média. Os pares mais repetidos ({top3}) mostram afinidades que a estrutura
                ainda não reconhece. Quem está em três frentes responde a três coordenadores.
              </>
            }
          >
            <OverlapMatrix />
          </Block>
        </div>

        <Block title="O que o feedback diz sobre a estrutura">
          <div className="symptoms">
            <div>
              <b>{I.pedemDirecao.length}</b>
              <span>pedem direção: tarefas claras, planejamento, comunicação ou unidade</span>
            </div>
            <div>
              <b>{presencial}</b>
              <span>preferem conversa individual presencial para o acompanhamento</span>
            </div>
            <div>
              <b>{variaCount}</b>
              <span>têm tempo variável e preferem receber demandas conforme podem</span>
            </div>
            <div data-tone="warn">
              <b>
                {I.wantDigital.length} × {I.redesFortes}
              </b>
              <span>querem a Frente Digital × têm nota alta em redes</span>
            </div>
          </div>
          <div className="adm-voices">
            <Voice quote={I.quotes.tarefas} />
            <Voice quote={I.quotes.unidade} />
          </div>
        </Block>

        <Advice>
          <p>
            O problema não é falta de dedicação, é desenho. Uma cadeira por frente faz sentido
            com 60 ou 80 membros. Com {n}, a estrutura espalha os mesmos líderes por salas
            quase vazias, e quem tem tempo variável fica sem saber a quem responder.
          </p>
          <p>
            A boa notícia está nos mesmos dados: a vontade de servir existe. Falta um desenho
            que caiba nela.
          </p>
        </Advice>
      </Chapter>

      <Chapter
        id="principios"
        n={2}
        kicker="Princípios"
        title="Antes do organograma, os critérios"
        lede="Organogramas copiados de empresas falham em organizações de voluntários porque partem de horas contratadas. Aqui o ponto de partida é outro: tempo doado, fé comum e vontade de crescer. São seis princípios, cada um apoiado nos dados e numa referência."
      >
        <ol className="principles">
          {principles.map((p, i) => (
            <li key={p.title}>
              <span className="rec-n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{p.title}</h3>
                <p className="principle-data">{p.data}</p>
                <p>{p.text}</p>
                <p className="principle-ref">{p.ref}</p>
              </div>
            </li>
          ))}
        </ol>
        <Block
          title="Estrutura é uma das cinco pontas"
          note="O Star Model de Jay Galbraith lembra que um organograma novo, sem processos, reconhecimento e cuidado com as pessoas, volta ao antigo em poucos meses."
        >
          <StarModel />
        </Block>
      </Chapter>

      <Chapter
        id="opcoes"
        n={3}
        kicker="Seis opções"
        title={`Seis maneiras de organizar os mesmos ${n} membros`}
        lede="Cada opção é um desenho completo, com os membros posicionados pelo mesmo critério da aba Alocação: notas, frentes marcadas e tempo. Os nomes são ponto de partida para conversa, não nomeação."
      >
        <RingLegend />
        <ModelTabs
          tabs={MODELS.map((m) => ({
            id: m.id,
            letter: m.letter,
            name: m.name,
            content: <ModelPanel def={m}>{DIAGRAMS[m.id]()}</ModelPanel>,
          }))}
        />
        <details className="adm-method">
          <summary>Como os nomes foram escolhidos</summary>
          <p>
            O grupo de liderança reúne quem marcou a motivação “assumir responsabilidades e
            colaborar na condução das iniciativas” ou aceita compromisso semanal, quinzenal,
            contínuo ou de coordenação, e já sabe onde quer servir. Quem ainda discerne fica
            na acolhida, mesmo que queira conduzir.
          </p>
          <p>
            Para cada unidade, o coordenador é quem tem o maior índice combinando as notas
            nas habilidades das frentes da unidade (45%), o interesse nessas frentes (20%), a
            gestão de projetos e a escuta (20%) e o tempo disponível (15%). Cada pessoa
            assume no máximo um papel de liderança por opção, e as unidades com menos gente
            preparada escolhem primeiro.
          </p>
          <p>
            Os demais membros vão para a unidade da frente em que têm as melhores notas. As
            notas são autoavaliação: o desenho é uma proposta para a coordenação revisar.
          </p>
        </details>
      </Chapter>

      <Chapter
        id="comparacao"
        n={4}
        kicker="Comparação"
        title="Lado a lado, nenhuma opção pura resolve tudo"
        lede={
          <>
            O modelo atual tem média {fmt(todayMean)}. As opções puras ficam entre{" "}
            {fmt(Math.min(...pure))} e {fmt(Math.max(...pure))}: cada uma resolve uma dor e
            cria outra. Os anéis cuidam do tempo variável, mas não dizem quem coordena. Os
            pilares dão direção, mas não acolhem quem tem pouco tempo. A combinação chega a{" "}
            {fmt(hybridMean)}.
          </>
        }
      >
        <ScoreHeatmap rows={SCORES} criteria={CRITERIA} />
        <Advice>
          <p>
            Em organização de voluntários, vence a estrutura que precisa de menos reuniões
            para funcionar. Por isso a recomendação junta peças simples de várias opções em
            vez de adotar a mais sofisticada.
          </p>
        </Advice>
      </Chapter>

      <Chapter
        id="recomendacao"
        n={5}
        kicker="Recomendação"
        title="Quatro pilares para pertencer, um banco de demandas para agir"
        lede="O desenho recomendado junta quatro peças. Os pilares dão casa e referência. Os papéis transversais cuidam do que é escasso ou sensível: Digital, transparência e acolhida. Os anéis ajustam o que se pede de cada um. O banco de demandas transforma vontade em entrega."
      >
        <RingLegend />
        <Block
          title="Organograma recomendado"
          note={`${org.hybrid.seats} papéis de liderança, ${hybridInPool === org.hybrid.seats ? "todos" : hybridInPool} ocupados por quem está no grupo de liderança. ${coreInCouncil} dos ${corePool.length} membros com vontade de conduzir e compromisso fixo estão no conselho. O Digital sai do pilar de Evangelização e passa a servir todos.`}
        >
          <HybridChart />
        </Block>

        <Block title="Por que cada peça">
          <ol className="pieces">
            {pieces.map((p) => (
              <li key={p.piece}>
                <b>{p.piece}</b>
                <span>{p.answer}</span>
              </li>
            ))}
          </ol>
        </Block>

        <Block
          title="Quem decide o quê"
          note="Matriz RACI dos processos que mais geram dúvida. Uma letra A por linha: quem responde pelo resultado."
        >
          <Raci />
        </Block>

        <Block
          title="O ritmo que sustenta a estrutura"
          note="Rituais curtos e previsíveis valem mais do que reuniões longas. Quem tem tempo variável sabe com antecedência quando é chamado."
        >
          <Cadence />
        </Block>

        <Advice label="O que evitar">
          <ul>
            <li>
              Anunciar o organograma no grupo antes das conversas individuais. Ninguém deve
              descobrir seu papel por mensagem coletiva.
            </li>
            <li>Criar um cargo sem um ritual. Papel sem agenda vira título.</li>
            <li>
              Cobrar igual quem está em anéis diferentes. A acolhida recebe conversa, não
              tarefa.
            </li>
            <li>
              Extinguir frentes. Elas continuam com o nome do santo, como projetos dentro do
              pilar.
            </li>
          </ul>
        </Advice>
      </Chapter>

      <Chapter
        id="transicao"
        n={6}
        kicker="Transição"
        title="90 dias para mudar sem ruptura"
        lede="Reorganizar voluntários é mais conversa do que decreto. A sequência começa pelas pessoas, depois instala o ritmo e só então ajusta a estrutura."
      >
        <Roadmap />
        <Block
          title="Como saber se funcionou"
          note="Poucos indicadores, medidos no conselho mensal. A base vem do Formularium; o que ainda não é medido passa a ser no primeiro mês."
        >
          <KpiTable rows={kpis} />
        </Block>
        <Advice label="Para fechar">
          <p>
            A UL não precisa de mais estrutura, precisa de estrutura do tamanho certo. Quatro
            pilares, três papéis transversais e um ritmo mensal cabem nas pessoas que já
            estão aqui, e deixam espaço para as que vierem.
          </p>
        </Advice>
        <div className="recs-cta">
          <Link href="/alocacao" className="cta">
            Ver a alocação por função
          </Link>
          <Link href="/membros" className="cta ghost">
            Conhecer cada membro
          </Link>
          <Link href="/" className="cta ghost">
            Voltar à história
          </Link>
        </div>
        <details className="adm-method">
          <summary>Referências</summary>
          <ul>
            {REFERENCES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p>
            Os pilares agrupam as frentes assim:{" "}
            {PILLARS.map((p) => `${p.label} (${frontsOf(p.fronts).join(", ")})`).join("; ")}.
          </p>
        </details>
      </Chapter>
    </main>
  );
}
