"use client";

import Link from "next/link";
import { useMemo } from "react";
import { DotStage } from "@/components/story/DotStage";
import { buildSteps, CHAPTERS } from "@/components/story/steps";
import { useStep } from "@/components/story/useStep";
import { insights as I } from "@/lib/insights";
import { segmentLabel } from "@/lib/segments";

export function Story() {
  const steps = useMemo(() => buildSteps(), []);
  const { active, ref } = useStep(steps.length);
  const current = steps[active];
  const progress = ((active + 1) / steps.length) * 100;

  return (
    <main className="story">
      <div className="story-progress" aria-hidden="true">
        <i style={{ width: `${progress}%` }} />
      </div>

      <section className="hero">
        <p className="eyebrow">Formularium · União e Libertação</p>
        <h1>
          {I.n} membros, uma pergunta: <em>onde cada um serve melhor?</em>
        </h1>
        <p className="hero-lede">
          Uma leitura das respostas sobre fé, talentos, tempo, necessidades e o que os
          membros esperam da UL. Role a página: os círculos são as pessoas, e eles se
          reorganizam a cada capítulo.
        </p>
        <div className="hero-figures">
          <div>
            <b>{I.espiritual}</b>
            <span>pedem apoio para aprofundar a vida espiritual</span>
          </div>
          <div>
            <b>
              {I.wantDigital.length} × {I.redesFortes}
            </b>
            <span>querem a Frente Digital × têm nota alta em redes</span>
          </div>
          <div>
            <b>{I.varia}</b>
            <span>dizem que o tempo disponível varia</span>
          </div>
          <div>
            <b>{I.pedemDirecao.length}</b>
            <span>pedem mais direção da UL</span>
          </div>
        </div>
        <p className="scroll-cue" aria-hidden="true">
          Role para começar
        </p>
      </section>

      <section className="scrolly" aria-label="História em capítulos">
        <div className="steps">
          {steps.map((s, i) => (
            <article
              key={s.id}
              className="step"
              data-step={i}
              data-active={i === active}
              ref={ref(i)}
            >
              <div className="step-card">
                <p className="step-chapter">
                  Capítulo {s.chapter} · {s.chapterTitle}
                </p>
                <h2>{s.title}</h2>
                {s.body}
              </div>
            </article>
          ))}
        </div>

        <div className="stage" aria-hidden="false">
          <div className="stage-head">
            <span>
              Capítulo {current.chapter} de {CHAPTERS.length}
            </span>
            <b>{current.chapterTitle}</b>
          </div>
          <DotStage layout={current.layout} stepKey={current.id} />
          <div className="stage-legend">
            <span data-tone="on">em destaque</span>
            <span data-tone="warn">ponto de atenção</span>
            <span data-tone="quiet">demais</span>
          </div>
          <ol className="chapter-rail">
            {CHAPTERS.map((title, i) => (
              <li key={title} data-on={current.chapter === i + 1} title={title}>
                <span>{i + 1}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Recommendations />
    </main>
  );
}

function Recommendations() {
  const naoContribuem = I.parou + I.nunca;
  const discern = I.segments.find((s) => s.id === "discernimento");
  const pauta = I.conteudo.find((r) => r.id === "pauta")?.n ?? 0;
  const privado = I.comunicados.find((r) => r.key === "No seu privado, WhatsApp")?.n ?? 0;
  const presencial =
    I.acompanhamento.find((r) => r.key === "Conversas individuais presenciais")?.n ?? 0;
  const fragil = I.coverage.fragil.map((f) => f.skill.label.toLowerCase());

  const items = [
    {
      title: "Acompanhar antes de cobrar",
      why: `${I.espiritual} pedem aprofundamento espiritual e ${presencial} preferem conversa individual presencial.`,
      what: "Montar uma escala de conversas individuais presenciais, uma por membro a cada mês, com materiais de estudo como complemento.",
    },
    {
      title: "Uma tarefa concreta, com nome e prazo",
      why: `${I.pedemDirecao.length} pedem direção e ${I.varia} têm tempo variável.`,
      what: "Manter um banco de demandas pontuais com responsável e prazo, distribuídas pela aba Alocação, em vez de chamadas abertas no grupo.",
    },
    {
      title: "Formar a Frente Digital, não só recrutar",
      why: `${I.wantDigital.length} querem a frente, só ${I.redesFortes} têm nota alta em redes. Funções frágeis: ${fragil.join(", ")}.`,
      what: `Uma trilha curta de capacitação conduzida por quem já tem nota alta, e equipes por pauta editorial, ideia sugerida por ${pauta} membros.`,
    },
    {
      title: "Tirar o essencial do grupo de WhatsApp",
      why: `${privado} querem receber no privado; há queixa de mensagens demais no grupo.`,
      what: "Um canal só de avisos e convocações individuais pelo privado. O grupo fica para conversa.",
    },
    {
      title: "Mostrar para onde vai o donativo",
      why: `${naoContribuem} não contribuem hoje. As sugestões pedem ações visíveis, transparência e lembrete.`,
      what: "Prestação de contas mensal com data fixa, ligando cada valor a uma ação concreta da UL.",
    },
    {
      title: "Uma conversa de discernimento para quem ainda não sabe",
      why: `${discern?.n ?? 0} membros estão no perfil "${segmentLabel("discernimento")}".`,
      what: "Convidar cada um para uma conversa sobre dons e frentes, usando o perfil da aba Membros como ponto de partida.",
    },
  ];

  return (
    <section className="recs" aria-labelledby="recs-title">
      <p className="eyebrow">Capítulo 10 · Recomendações</p>
      <h2 id="recs-title">Seis movimentos que os dados sustentam</h2>
      <ol>
        {items.map((item, i) => (
          <li key={item.title}>
            <span className="rec-n">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3>{item.title}</h3>
              <p className="rec-why">{item.why}</p>
              <p>{item.what}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="recs-cta">
        <Link href="/administrativo" className="cta">
          Ver como organizar a UL
        </Link>
        <Link href="/alocacao" className="cta ghost">
          Ver quem vai para cada função
        </Link>
        <Link href="/membros" className="cta ghost">
          Conhecer cada membro
        </Link>
        <Link href="/conteudo" className="cta ghost">
          Ver como produzir conteúdo
        </Link>
        <Link href="/sustentabilidade" className="cta ghost">
          Ver fontes de renda
        </Link>
        <Link href="/painel" className="cta ghost">
          Explorar o painel
        </Link>
      </div>
    </section>
  );
}
