import Link from "next/link";
import { ChapterNav } from "@/components/admin/ChapterNav";
import { type Kpi, KpiTable } from "@/components/admin/Governance";
import { Advice, Block, Chapter } from "@/components/admin/Layout";
import { ChipList, PersonChip } from "@/components/admin/PersonChip";
import { CapacitySim } from "@/components/content/CapacitySim";
import { EditorialLines, EditorialWeek } from "@/components/content/Editorial";
import { Pipeline } from "@/components/content/Pipeline";
import { PublicMatrix } from "@/components/content/PublicMatrix";
import { MiniBars, Voice } from "@/components/story/MiniCharts";
import {
  bottleneck,
  editorialLines,
  latentTrainers,
  learners,
  publicCounts,
  stageRows,
  trainers,
  trainingPairs,
  volunteers,
} from "@/lib/content";
import { people, skillById } from "@/lib/dataset";
import { insights as I } from "@/lib/insights";
import { shortLabel } from "@/lib/labels";
import { countThemes, quotes } from "@/lib/themes";

const CHAPTERS = [
  { id: "publico", label: "Para quem" },
  { id: "producao", label: "Quem produz" },
  { id: "capacidade", label: "Quanto dá" },
  { id: "ideias", label: "Ideias" },
  { id: "formacao", label: "Quem forma" },
  { id: "semana", label: "Semana editorial" },
];

const GOAL = 3;

export function ContentStory() {
  const n = people.length;
  const publics = publicCounts();
  const count = (label: string) => publics.find((p) => p.label === label)?.n ?? 0;
  const semReligiao = count("Pessoas sem religião");
  const catolicos = count("Católicos");
  const jovens = count("Jovens");
  const universitarios = count("Universitários");
  const foraDaIgreja = people.filter((p) =>
    p.publicos.some((pub) =>
      [
        "Pessoas sem religião",
        "Pessoas de outras tradições religiosas",
        "Evangélicos / protestantes",
        "Ortodoxos",
      ].includes(pub),
    ),
  ).length;

  const stages = stageRows();
  const stage = (id: string) => stages.find((s) => s.id === id)!;
  const worst = bottleneck(stages);
  const finishing = ["captacao", "edicao", "publicacao"].map(stage);
  const front = ["pauta", "apresentacao"].map(stage);

  const ideas = countThemes(people, "conteudoSemanal");
  const ideaQuotes = [
    ...quotes(people, "conteudoSemanal", "formatos").slice(0, 2),
    ...quotes(people, "conteudoSemanal", "capacitacao").slice(0, 1),
    ...quotes(people, "conteudoSemanal", "equipes").slice(0, 1),
  ].filter((q, i, all) => all.findIndex((x) => x.personId === q.personId) === i);

  const kpis: Kpi[] = [
    {
      label: "Peças publicadas por semana",
      base: "não medido",
      goal: `${GOAL} por semana`,
      why: `${I.wantDigital.length} querem a frente Digital; a meta do Administrativo é ${GOAL} por semana.`,
    },
    {
      label: "Linhas editoriais com responsável",
      base: "nenhuma formalizada",
      goal: `${editorialLines.length} de ${editorialLines.length}`,
      why: "Cada linha nasce de um público com quem os membros já conversam.",
    },
    {
      label: "Pessoas com nota 4 ou 5 em edição",
      base: `${stage("edicao").strong.length}`,
      goal: `${stage("edicao").strong.length + 2}`,
      why: "Edição é o que mais pesa no vídeo e tem menos gente.",
    },
    {
      label: "Responsáveis por publicação, com reserva",
      base: `${stage("publicacao").strong.length}`,
      goal: "2 titulares e 1 reserva",
      why: "Sem quem publica, o conteúdo pronto não sai.",
    },
    {
      label: "Membros da frente Digital em formação",
      base: `0 de ${learners.length}`,
      goal: `${learners.length} de ${learners.length}`,
      why: "Querem servir no Digital e ainda não têm nota alta.",
    },
  ];

  return (
    <main className="adm">
      <section className="hero adm-hero">
        <p className="eyebrow">Conteúdo · apostolado digital</p>
        <h1>
          Muita gente para falar, <em>pouca para finalizar</em>
        </h1>
        <p className="hero-lede">
          A UL quer produzir mais conteúdo na internet. Esta seção cruza com quem os membros conversam,
          o que sabem fazer em cada etapa da produção e quanto tempo têm, e termina com uma semana
          editorial possível com as pessoas de hoje.
        </p>
        <div className="hero-figures">
          <div>
            <b>{foraDaIgreja}</b>
            <span>dialogam bem com quem está fora da Igreja Católica</span>
          </div>
          <div>
            <b>{stage("apresentacao").strong.length}</b>
            <span>podem apresentar ou falar em vídeo, com nota 4 ou 5</span>
          </div>
          <div>
            <b>{stage("edicao").strong.length}</b>
            <span>editam vídeo com nota 4 ou 5</span>
          </div>
          <div>
            <b>{volunteers.length}</b>
            <span>se ofereceram para produzir conteúdo</span>
          </div>
        </div>
      </section>

      <ChapterNav chapters={CHAPTERS} />

      <Chapter
        id="publico"
        n={1}
        kicker="Para quem falamos"
        title="Os membros conversam com quem está fora da Igreja"
        lede={
          <>
            Católicos são o público mais citado ({catolicos} de {n}), mas {semReligiao} dialogam bem com
            pessoas sem religião, {jovens} com jovens e {universitarios} com universitários. O conteúdo
            pode nascer dessas conversas, não de um público genérico.
          </>
        }
      >
        <div className="adm-pair">
          <Block title="Com quem cada membro dialoga" note="Pode marcar mais de um público.">
            <MiniBars
              rows={publics.map((p, i) => ({
                key: p.label,
                label: shortLabel(p.label),
                n: p.n,
                tone: i === 0 ? "quiet" : "on",
              }))}
            />
          </Block>
          <Block
            title="Público por frente"
            note="Onde o público com quem a pessoa conversa encontra a frente em que ela quer servir."
          >
            <PublicMatrix />
          </Block>
        </div>
        <Block
          title="Linhas editoriais que saem dos dados"
          note="Os pares de público e frente com mais gente e afinidade acima do acaso, sem repetir frente nem público. Cada linha já tem quem fala e quem escreve."
        >
          <EditorialLines />
        </Block>
        <Advice>
          <p>
            Uma linha editorial forte é uma conversa que já acontece. Comece pelas linhas com mais gente e
            com voz e texto dentro do próprio grupo, e deixe as demais para quando a produção estiver
            rodando.
          </p>
        </Advice>
      </Chapter>

      <Chapter
        id="producao"
        n={2}
        kicker="Quem produz"
        title="A produção trava na finalização"
        lede={
          <>
            Há gente para pensar a pauta ({front[0].strong.length}) e para aparecer ou falar (
            {front[1].strong.length}). Mas foto e filmagem, edição e publicação somam{" "}
            {finishing.reduce((s, f) => s + f.strong.length, 0)} pessoas com nota alta. O gargalo é{" "}
            {worst.label.toLowerCase()}.
          </>
        }
      >
        <Pipeline />
        <Advice>
          <p>
            Mais pautas não aumentam a publicação. Formar dois editores e ter um responsável por publicar,
            com reserva, rende mais do que qualquer outra ação neste momento.
          </p>
          <p>
            Quem tem nota 3 nas etapas finais é o primeiro grupo a formar: já tem base e só precisa de
            prática guiada.
          </p>
        </Advice>
      </Chapter>

      <Chapter
        id="capacidade"
        n={3}
        kicker="Quanto dá para publicar"
        title="Quantas peças cabem na semana"
        lede={
          <>
            O simulador junta as faixas livres de cada pessoa, as etapas em que ela é boa e as horas que
            cada formato exige. A meta definida no Administrativo é {GOAL} peças por semana. Ajuste os
            números para ver onde a grade quebra.
          </>
        }
      >
        <CapacitySim goal={GOAL} />
        <details className="adm-method">
          <summary>Como o cálculo funciona</summary>
          <p>
            As horas de cada pessoa são as faixas livres marcadas na semana multiplicadas pelas horas de
            conteúdo por faixa. Essas horas são divididas igualmente entre as etapas em que a pessoa tem
            nota 4 ou 5. Quem não tem nota alta em nenhuma etapa não entra, a menos que se inclua quem tem
            nota 3.
          </p>
          <p>
            As faixas livres dizem quando a pessoa pode, não quanto. A próxima rodada do formulário pode
            perguntar as horas reais por semana.
          </p>
        </details>
      </Chapter>

      <Chapter
        id="ideias"
        n={4}
        kicker="Ideias dos membros"
        title="Os membros já sugeriram como fazer"
        lede={
          <>
            Perguntados como produzir conteúdo toda semana, os membros pedem pauta e linha editorial,
            equipes com responsáveis e capacitação. {volunteers.length} se ofereceram para produzir.
          </>
        }
      >
        <div className="adm-pair">
          <Block title="O que propõem">
            <MiniBars
              rows={ideas.map((r) => ({
                key: r.key,
                label: r.label,
                n: r.n,
                tone: r.neutral ? "quiet" : "on",
              }))}
            />
          </Block>
          <Block title="Quem se ofereceu para produzir" note="Ofereceram-se na pergunta sobre conteúdo ou disseram que querem contribuir produzindo.">
            <ChipList people={volunteers} />
          </Block>
        </div>
        <div className="adm-voices">
          {ideaQuotes.map((q) => (
            <Voice key={q.personId} quote={q} />
          ))}
        </div>
      </Chapter>

      <Chapter
        id="formacao"
        n={5}
        kicker="Quem forma e quem aprende"
        title={`${learners.length} querem o Digital e ainda não têm nota alta`}
        lede={
          <>
            Eles marcaram a frente Digital, mas não se dão nota 4 ou 5 em roteiro, design, foto, edição ou
            redes. {trainers.length === 1 ? "Só uma pessoa" : `${trainers.length} pessoas`} com nota
            alta se {trainers.length === 1 ? "ofereceu" : "ofereceram"} para ensinar ou capacitar.
          </>
        }
      >
        <div className="adm-pair">
          <Block title="Querem aprender">
            <ChipList people={learners} />
          </Block>
          <Block title="Podem ensinar" note="Têm nota alta em digital e se ofereceram para ensinar ou capacitar.">
            <ChipList people={trainers} empty="Ninguém se ofereceu" />
            {latentTrainers.length ? (
              <>
                <p className="sub-k">
                  Vale convidar: também têm nota alta em digital, mas não se ofereceram
                </p>
                <ChipList people={latentTrainers} />
              </>
            ) : null}
          </Block>
        </div>
        <Block
          title="Duplas sugeridas"
          note="Cada aprendiz com quem tem a maior nota na habilidade em que ele está mais perto de chegar, desempatando pelas faixas livres em comum."
        >
          <ul className="pairs">
            {trainingPairs.map((pair) => (
              <li key={pair.learner.id}>
                <PersonChip person={pair.learner} />
                <span className="pairs-arrow" aria-hidden="true">
                  →
                </span>
                <PersonChip person={pair.trainer} strong />
                <em>
                  {skillById(pair.skill)?.label ?? pair.skill} · {pair.shared}{" "}
                  {pair.shared === 1 ? "faixa livre" : "faixas livres"} em comum
                </em>
              </li>
            ))}
          </ul>
        </Block>
        {trainers.length <= 1 ? (
          <Advice label="Risco">
            <p>
              A formação digital depende de uma pessoa. Antes de distribuir aprendizes, convide quem tem
              nota alta e ainda não se ofereceu, para dividir as turmas.
            </p>
          </Advice>
        ) : null}
      </Chapter>

      <Chapter
        id="semana"
        n={6}
        kicker="Semana editorial"
        title="Uma semana possível com as pessoas de hoje"
        lede="Cada linha editorial vai para um dia com mais produtores livres, num formato que combina com a frente. Os nomes são ponto de partida para conversa, distribuídos para que ninguém acumule papéis."
      >
        <EditorialWeek />
        <Block
          title="Como saber se funcionou"
          note="Poucos indicadores, medidos no conselho mensal."
        >
          <KpiTable rows={kpis} />
        </Block>
        <div className="recs-cta">
          <Link href="/sustentabilidade" className="cta">
            Ver a sustentabilidade da UL
          </Link>
          <Link href="/painel" className="cta ghost">
            Explorar no painel
          </Link>
          <Link href="/administrativo" className="cta ghost">
            Voltar ao Administrativo
          </Link>
        </div>
      </Chapter>
    </main>
  );
}
