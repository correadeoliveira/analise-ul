import Link from "next/link";
import type { ReactNode } from "react";
import type { DotLayout, Tone } from "@/components/story/DotStage";
import { MiniBars, MiniWeek, Voice } from "@/components/story/MiniCharts";
import { meta, people } from "@/lib/dataset";
import { DIGITAL_SKILLS, DIRECAO_THEMES, insights as I } from "@/lib/insights";
import { formatMean, shortLabel } from "@/lib/labels";
import { SEGMENTS, segmentOf } from "@/lib/segments";
import { weekCounts } from "@/lib/stats";
import { primaryTheme, themesOf } from "@/lib/themes";
import type { Person } from "@/lib/types";

export type Step = {
  id: string;
  chapter: number;
  chapterTitle: string;
  title: string;
  body: ReactNode;
  layout: DotLayout;
};

export const CHAPTERS = [
  "23 vozes",
  "Por que estamos aqui",
  "O que pedimos",
  "Nossos talentos",
  "O paradoxo digital",
  "Tempo real",
  "O que esperam da UL",
  "O que a UL pode melhorar",
  "Donativo",
  "Recomendações",
];

const ALL = [{ key: "all", label: "Todos" }];

const VIDA_CRISTA = "Aprofundar minha vida cristã e viver mais coerentemente minhas convicções";
const MISSAO = "Contribuir para a missão e o apostolado da UL";
const ESPIRITUAL = "Aprofundamento da vida cristã e espiritual";
const PRESENCIAL = "Conversas individuais presenciais";
const GRUPO_WPP = "Grupos do WhatsApp";
const PRIVADO_WPP = "No seu privado, WhatsApp";
const VARIA = "Minha disponibilidade varia; prefiro receber demandas conforme possível";

const CUIDADO = ["proximidade", "vida-espiritual", "formacao", "caridade"];
const ESTRUTURA = ["espaco-eventos", "apoio-conteudo", "autonomia"];

function strongestGroup(p: Person): string {
  let best = meta.skillGroups[0].id;
  let bestMean = -1;
  for (const g of meta.skillGroups) {
    const values = meta.skills
      .filter((s) => s.group === g.id)
      .map((s) => p.skills[s.id] ?? 0);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    if (mean > bestMean) {
      bestMean = mean;
      best = g.id;
    }
  }
  return best;
}

function hasStrongDigital(p: Person): boolean {
  return DIGITAL_SKILLS.some((s) => (p.skills[s] ?? 0) >= 4);
}

function favorecerGroup(p: Person): string {
  const t = themesOf(p, "favorecer");
  if (t.length === 0) return "sem-resposta";
  if (t.some((x) => DIRECAO_THEMES.includes(x))) return "direcao";
  if (t.some((x) => CUIDADO.includes(x))) return "cuidado";
  if (t.some((x) => ESTRUTURA.includes(x))) return "estrutura";
  return "neutro";
}

function comunicacaoGroup(p: Person): string {
  const grupo = p.comunicados.includes(GRUPO_WPP);
  const privado = p.comunicados.includes(PRIVADO_WPP);
  if (grupo && privado) return "ambos";
  if (grupo) return "grupo";
  return "outros";
}

function allocationGroup(p: Person): string {
  const slot = I.allocation.byPerson[p.id];
  if (slot.titular.length >= 2) return "t2";
  if (slot.titular.length === 1) return "t1";
  if (slot.reserva.length > 0) return "reserva";
  return "nenhuma";
}

const toneIf =
  (test: (p: Person) => boolean, other: Tone = "off") =>
  (p: Person): Tone =>
    test(p) ? "on" : other;

function Num({ children }: { children: ReactNode }) {
  return <strong className="num">{children}</strong>;
}

export function buildSteps(): Step[] {
  const n = I.n;
  const ambasMotivacoes = people.filter(
    (p) => p.motivacoes.includes(VIDA_CRISTA) && p.motivacoes.includes(MISSAO),
  ).length;
  const presencial = I.acompanhamento.find((r) => r.key === PRESENCIAL)?.n ?? 0;
  const grupoWpp = I.comunicados.find((r) => r.key === GRUPO_WPP)?.n ?? 0;
  const privadoWpp = I.comunicados.find((r) => r.key === PRIVADO_WPP)?.n ?? 0;
  const naoContribuem = I.parou + I.nunca;
  const segCount = (id: string) => I.segments.find((s) => s.id === id)?.n ?? 0;
  const fragil = I.coverage.fragil;
  const titulares = people.filter((p) => I.allocation.byPerson[p.id].titular.length > 0).length;
  const expectRespond = people.filter((p) => themesOf(p, "expectativas").length > 0).length;
  const wantNoSkill = I.wantDigital.length - I.wantAndCan.length;
  const groupRanking = meta.skillGroups
    .map((g) => ({ ...g, n: people.filter((p) => strongestGroup(p) === g.id).length }))
    .sort((a, b) => b.n - a.n);
  const fixos = people.filter((p) =>
    [
      "Compromisso semanal",
      "Compromisso quinzenal",
      "Coordenação de uma atividade ou projeto",
    ].includes(p.compromisso ?? ""),
  ).length;

  const step = (
    chapter: number,
    id: string,
    title: string,
    body: ReactNode,
    layout: DotLayout,
  ): Step => ({ id, chapter, chapterTitle: CHAPTERS[chapter - 1], title, body, layout });

  return [
    step(
      1,
      "intro",
      `${n} membros responderam ao Formularium`,
      <>
        <p>
          Entre {meta.periodStart.split("-").reverse().join("/")} e{" "}
          {meta.periodEnd.split("-").reverse().join("/")}, <Num>{n}</Num> membros da
          União e Libertação contaram quem são, o que sabem fazer, quanto tempo têm e o
          que esperam do grupo.
        </p>
        <p>
          Cada círculo ao lado é uma pessoa. Ele vai se mover a cada capítulo. Passe o
          mouse para ver o nome; clique para abrir o perfil.
        </p>
      </>,
      { groups: ALL, assign: () => "all", tone: () => "on" },
    ),
    step(
      1,
      "formacao",
      "A maioria ainda está construindo a base",
      <>
        <p>
          <Num>{I.formacao.find((r) => r.key.startsWith("Tenho uma base"))?.n}</Num>{" "}
          dizem ter uma base e querer aprofundá-la, e{" "}
          <Num>{I.formacao.find((r) => r.key === "Estou começando.")?.n}</Num> estão
          começando. Só uma minoria descreve uma formação consistente ou aprofundada.
        </p>
        <p>Formação não é um detalhe: é o pedido que vai voltar ao longo da história.</p>
      </>,
      {
        groups: I.formacao.map((r) => ({ key: r.key, label: shortLabel(r.key) })),
        assign: (p) => p.formacao ?? "",
        tone: toneIf(
          (p) =>
            p.formacao === "Tenho uma base, mas desejo aprofundá-la." ||
            p.formacao === "Estou começando.",
          "quiet",
        ),
      },
    ),
    step(
      1,
      "perfis",
      "Quatro perfis de engajamento",
      <>
        <p>
          Cruzando a situação de cada um nas frentes com o pedido de apoio e o donativo,
          aparecem quatro perfis.
        </p>
        <ul className="defs">
          {SEGMENTS.map((s) => (
            <li key={s.id}>
              <b>
                {s.label} ({segCount(s.id)})
              </b>{" "}
              {s.detail}
            </li>
          ))}
        </ul>
        <p>
          <Num>{segCount("ampliar") + segCount("discernimento")}</Num> pessoas querem
          mais ou ainda não sabem onde servir. É energia disponível esperando direção.
        </p>
      </>,
      {
        groups: SEGMENTS.map((s) => ({ key: s.id, label: s.label })),
        assign: segmentOf,
        tone: (p) => {
          const s = segmentOf(p);
          if (s === "atuantes") return "quiet";
          if (s === "discernimento") return "warn";
          return "on";
        },
      },
    ),
    step(
      2,
      "motivacoes",
      "Vêm pela fé e pela missão, não pela rede de contatos",
      <>
        <p>
          As duas motivações mais citadas empatam: aprofundar a vida cristã e contribuir
          para a missão da UL, com <Num>{I.motivacoes[0]?.n}</Num> marcações cada.{" "}
          <Num>{ambasMotivacoes}</Num> pessoas marcaram as duas.
        </p>
        <MiniBars
          rows={I.motivacoes.slice(0, 6).map((r, i) => ({
            key: r.key,
            label: r.label,
            n: r.n,
            tone: i < 3 ? "on" : "quiet",
          }))}
        />
        <p>
          Ampliar o círculo de relações e assumir responsabilidades de condução ficam no
          fim da lista. Quem chega quer sentido antes de cargo.
        </p>
      </>,
      {
        groups: [
          { key: "ambas", label: "Vida cristã e missão" },
          { key: "uma", label: "Só uma das duas" },
          { key: "nenhuma", label: "Outros motivos" },
        ],
        assign: (p) => {
          const k =
            Number(p.motivacoes.includes(VIDA_CRISTA)) + Number(p.motivacoes.includes(MISSAO));
          return k === 2 ? "ambas" : k === 1 ? "uma" : "nenhuma";
        },
        tone: (p) =>
          p.motivacoes.includes(VIDA_CRISTA) && p.motivacoes.includes(MISSAO) ? "on" : "quiet",
      },
    ),
    step(
      3,
      "apoio",
      "O primeiro pedido é espiritual",
      <>
        <p>
          <Num>{I.espiritual}</Num> de {n} pedem apoio para aprofundar a vida cristã e
          espiritual. Formação intelectual vem em seguida. Logo depois aparece um pedido
          prático: saber de que maneira concreta contribuir.
        </p>
        <MiniBars
          rows={I.apoio
            .filter((r) => !r.key.startsWith("No momento"))
            .map((r, i) => ({
              key: r.key,
              label: r.label,
              n: r.n,
              tone: i === 0 ? "on" : "quiet",
            }))}
        />
      </>,
      {
        groups: [
          { key: "sim", label: "Pedem aprofundamento espiritual" },
          { key: "nao", label: "Outros pedidos" },
        ],
        assign: (p) => (p.apoio.includes(ESPIRITUAL) ? "sim" : "nao"),
        tone: toneIf((p) => p.apoio.includes(ESPIRITUAL), "quiet"),
      },
    ),
    step(
      3,
      "acompanhamento",
      "E querem ser acompanhados de perto, em pessoa",
      <>
        <p>
          O formato preferido é a conversa individual presencial: <Num>{presencial}</Num>{" "}
          pessoas. A chamada de vídeo individual quase não aparece (
          {I.acompanhamento.find((r) => r.key.includes("chamada de vídeo"))?.n ?? 0}).
        </p>
        <MiniBars
          rows={I.acompanhamento.map((r, i) => ({
            key: r.key,
            label: r.label,
            n: r.n,
            tone: i === 0 ? "on" : "quiet",
          }))}
        />
        <p>
          Isso pede presença da coordenação, não só conteúdo. Materiais para estudo
          individual são o segundo formato e servem de complemento.
        </p>
      </>,
      {
        groups: [
          { key: "sim", label: "Querem conversa individual presencial" },
          { key: "nao", label: "Outros formatos" },
        ],
        assign: (p) => (p.acompanhamento.includes(PRESENCIAL) ? "sim" : "nao"),
        tone: toneIf((p) => p.acompanhamento.includes(PRESENCIAL), "quiet"),
      },
    ),
    step(
      4,
      "talentos",
      "O grupo é bom em escutar e em pôr a mão na massa",
      <>
        <p>
          Nas notas de 1 a 5 que cada um se deu, as maiores médias são{" "}
          {I.strongest.map((s, i) => (
            <span key={s.id}>
              {i > 0 ? (i === I.strongest.length - 1 ? " e " : ", ") : ""}
              <b>{s.label.toLowerCase()}</b> ({formatMean(s.mean)})
            </span>
          ))}
          .
        </p>
        <MiniBars
          max={5}
          format={formatMean}
          rows={[
            ...I.strongest.map((s) => ({ key: s.id, label: s.label, n: s.mean, tone: "on" as const })),
            ...I.weakest.map((s) => ({ key: s.id, label: s.label, n: s.mean, tone: "warn" as const })),
          ]}
          unit="Média das notas, de 1 a 5. Em vermelho, as três mais baixas."
        />
        <p>
          Ao lado, cada pessoa está no grupo de habilidades em que tem a maior média.{" "}
          {groupRanking[0].label} ({groupRanking[0].n}) e {groupRanking[1].label.toLowerCase()}{" "}
          ({groupRanking[1].n}) concentram a maior parte; o digital é o ponto forte de
          apenas {groupRanking.find((g) => g.id === "digital")?.n ?? 0}.
        </p>
      </>,
      {
        groups: meta.skillGroups.map((g) => ({ key: g.id, label: g.label })),
        assign: strongestGroup,
        tone: (p) => (strongestGroup(p) === "digital" ? "warn" : "on"),
      },
    ),
    step(
      5,
      "digital-quer",
      "A frente mais desejada é a Digital",
      <>
        <p>
          <Num>{I.wantDigital.length}</Num> pessoas marcaram a Frente Digital, empatada
          como a mais pedida. Muitos também sugerem caminhos para produzir conteúdo toda
          semana.
        </p>
      </>,
      {
        groups: [
          { key: "sim", label: "Querem a Frente Digital" },
          { key: "nao", label: "Não marcaram" },
        ],
        assign: (p) => (p.frentes.includes("digital") ? "sim" : "nao"),
        tone: toneIf((p) => p.frentes.includes("digital"), "quiet"),
      },
    ),
    step(
      5,
      "digital-pode",
      "Mas é onde as habilidades são mais fracas",
      <>
        <p>
          A média das habilidades digitais (redes, edição, foto, design e roteiro) é{" "}
          <Num>{formatMean(I.digitalMean)}</Num>. Só <Num>{I.redesFortes}</Num> pessoas
          se dão nota 4 ou 5 em gestão de redes sociais.
        </p>
        <p>
          Das {I.wantDigital.length} que querem a frente, <Num>{wantNoSkill}</Num> não
          têm nota alta em nenhuma habilidade digital. O desejo existe; falta formação.
        </p>
        <Voice quote={I.quotes.equipes} />
      </>,
      {
        groups: [
          { key: "quer-pode", label: "Querem e têm nota alta" },
          { key: "quer", label: "Querem, sem nota alta" },
          { key: "pode", label: "Têm nota alta, não pediram" },
          { key: "nenhum", label: "Nem um nem outro" },
        ],
        assign: (p) => {
          const quer = p.frentes.includes("digital");
          const pode = hasStrongDigital(p);
          if (quer && pode) return "quer-pode";
          if (quer) return "quer";
          if (pode) return "pode";
          return "nenhum";
        },
        tone: (p) => {
          const quer = p.frentes.includes("digital");
          const pode = hasStrongDigital(p);
          if (quer && !pode) return "warn";
          if (pode) return "on";
          return "off";
        },
      },
    ),
    step(
      6,
      "tempo",
      "O tempo existe, mas é imprevisível",
      <>
        <p>
          <Num>{I.varia}</Num> de {n} dizem que a disponibilidade varia e preferem
          receber demandas conforme possível. Compromissos fixos (semanal, quinzenal ou
          coordenar um projeto) somam só <Num>{fixos}</Num>.
        </p>
        <MiniWeek grid={weekCounts(people)} />
        <p>
          Na semana, o pico é <b>{I.peak.day.toLowerCase()} à {I.peak.period.toLowerCase()}</b>,
          com <Num>{I.peak.n}</Num> pessoas livres. Em média, cada membro marcou{" "}
          {formatMean(I.mediaFaixas)} faixas livres de 21.
        </p>
      </>,
      {
        groups: I.compromisso.map((r) => ({ key: r.key, label: shortLabel(r.key) })),
        assign: (p) => p.compromisso ?? "",
        tone: toneIf((p) => p.compromisso === VARIA, "quiet"),
      },
    ),
    step(
      7,
      "expectativas",
      "Esperam ver a UL crescer, com organização",
      <>
        <p>
          Das {expectRespond} pessoas que descreveram expectativas, o tema mais comum é o
          crescimento do apostolado ({I.expectativas[0]?.n}). Logo atrás vem um pedido de
          estrutura: que a UL se organize e se consolide.
        </p>
        <MiniBars
          rows={I.expectativas.map((r) => ({
            key: r.key,
            label: r.label,
            n: r.n,
            tone: r.neutral ? "quiet" : "on",
          }))}
        />
        <Voice quote={I.quotes.institucional} />
      </>,
      {
        groups: [
          ...I.expectativas.map((r) => ({ key: r.id, label: r.label })),
          { key: "sem-resposta", label: "Não responderam" },
        ],
        assign: (p) => primaryTheme(p, "expectativas") ?? "sem-resposta",
        tone: (p) => {
          const t = primaryTheme(p, "expectativas");
          if (!t || t === "sem-expectativa") return "off";
          return t === "crescimento" || t === "institucional" ? "on" : "quiet";
        },
      },
    ),
    step(
      8,
      "melhorias",
      "O que pedem à UL é direção",
      <>
        <p>
          Quando perguntados como a UL pode favorecer a participação,{" "}
          <Num>{I.pedemDirecao.length}</Num> pedem alguma forma de direção: tarefas
          claras, planejamento com antecedência, comunicação direcionada ou unidade de
          pensamento.
        </p>
        <MiniBars
          rows={I.favorecer.map((r) => ({
            key: r.key,
            label: r.label,
            n: r.n,
            tone: r.neutral ? "quiet" : DIRECAO_THEMES.includes(r.id) ? "on" : "quiet",
          }))}
        />
        <Voice quote={I.quotes.tarefas} />
      </>,
      {
        groups: [
          { key: "direcao", label: "Direção e clareza" },
          { key: "cuidado", label: "Cuidado e formação" },
          { key: "estrutura", label: "Estrutura e autonomia" },
          { key: "neutro", label: "Satisfeitos ou sem opinião" },
          { key: "sem-resposta", label: "Não responderam" },
        ],
        assign: favorecerGroup,
        tone: (p) => {
          const g = favorecerGroup(p);
          if (g === "direcao") return "on";
          if (g === "neutro" || g === "sem-resposta") return "off";
          return "quiet";
        },
      },
    ),
    step(
      8,
      "comunicacao",
      "Todos estão no grupo, mas o recado se perde",
      <>
        <p>
          O grupo de WhatsApp é o canal preferido de <Num>{grupoWpp}</Num> pessoas. Mas{" "}
          <Num>{privadoWpp}</Num> também querem receber no privado. O que é importante
          precisa sair do fluxo do grupo.
        </p>
        <Voice quote={I.quotes.comunicacao} />
      </>,
      {
        groups: [
          { key: "ambos", label: "Grupo e também no privado" },
          { key: "grupo", label: "Só o grupo" },
          { key: "outros", label: "Outros meios" },
        ],
        assign: comunicacaoGroup,
        tone: (p) => (comunicacaoGroup(p) === "ambos" ? "on" : "quiet"),
      },
    ),
    step(
      9,
      "donativo",
      `${I.pct(naoContribuem)}% não contribuem hoje com o donativo`,
      <>
        <p>
          <Num>{I.regular}</Num> contribuem regularmente. <Num>{naoContribuem}</Num> não
          contribuem hoje: {I.parou} já contribuíram e pararam, {I.nunca} ainda não
          começaram.
        </p>
        <p>As sugestões para fortalecer o compromisso pedem, acima de tudo, visibilidade:</p>
        <MiniBars
          rows={I.dmFortalecer.map((r) => ({
            key: r.key,
            label: r.label,
            n: r.n,
            tone: r.neutral ? "quiet" : "on",
          }))}
        />
        <Voice quote={I.quotes.transparencia} />
      </>,
      {
        groups: I.donativo.map((r) => ({ key: r.key, label: shortLabel(r.key) })),
        assign: (p) => p.dmSituacao ?? "",
        tone: (p) => {
          if (p.dmSituacao === "Contribuo regularmente.") return "on";
          if (
            p.dmSituacao === "Já contribuí, mas atualmente não contribuo." ||
            p.dmSituacao === "Ainda não comecei a contribuir."
          )
            return "warn";
          return "quiet";
        },
      },
    ),
    step(
      10,
      "alocacao",
      "Cada função já tem um nome, mas algumas dependem de poucos",
      <>
        <p>
          Tratando cada uma das {meta.skills.length} habilidades como uma função, o
          índice de alocação (nota, interesse na frente e tempo) indica um titular e duas
          reservas, com no máximo duas funções por titular. <Num>{titulares}</Num>{" "}
          membros saem como titulares.
        </p>
        <p>
          <Num>{fragil.length}</Num>{" "}
          {fragil.length === 1 ? "função está frágil" : "funções estão frágeis"}, ou
          seja, dependem de uma ou duas pessoas com nota alta:
        </p>
        <div className="pills">
          {fragil.map((f) => (
            <span key={f.skill.id} className="tag" data-tone="warn">
              {f.skill.label} · {f.fortes} com nota alta
            </span>
          ))}
        </div>
        <p>
          <Link href="/alocacao" className="inline-cta">
            Abrir a alocação completa e ajustar os pesos
          </Link>
        </p>
      </>,
      {
        groups: [
          { key: "t2", label: "Titular em 2 funções" },
          { key: "t1", label: "Titular em 1 função" },
          { key: "reserva", label: "Só reserva" },
          { key: "nenhuma", label: "Sem função indicada" },
        ],
        assign: allocationGroup,
        tone: (p) => {
          const g = allocationGroup(p);
          if (g === "t1" || g === "t2") return "on";
          if (g === "reserva") return "quiet";
          return "off";
        },
      },
    ),
  ];
}