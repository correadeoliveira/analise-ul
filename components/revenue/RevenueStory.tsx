import Link from "next/link";
import { ChapterNav } from "@/components/admin/ChapterNav";
import { type Kpi, KpiTable } from "@/components/admin/Governance";
import { Advice, Block, Chapter } from "@/components/admin/Layout";
import { ChipList } from "@/components/admin/PersonChip";
import { ScoreHeatmap } from "@/components/admin/ScoreHeatmap";
import { DmCross } from "@/components/revenue/DmCross";
import { RevenueSim } from "@/components/revenue/RevenueSim";
import { MiniBars, Voice } from "@/components/story/MiniCharts";
import { people } from "@/lib/dataset";
import { insights as I } from "@/lib/insights";
import { shortLabel } from "@/lib/labels";
import {
  defaultValues,
  DM,
  dmNecessidade,
  dmPotential,
  dmPrioridades,
  dmSituacao,
  formatBRL,
  languages,
  marketSkills,
  MODELS,
  monthlyRevenue,
  NEXT_QUESTIONS,
  PAYING_PUBLICS,
  professionAreas,
  publicReach,
  rankedModels,
  REVENUE_CRITERIA,
  REVENUE_SCORES,
  teachers,
} from "@/lib/revenue";
import { representativeQuote } from "@/lib/themes";

const CHAPTERS = [
  { id: "donativo", label: "Donativo" },
  { id: "ativos", label: "Ativos" },
  { id: "modelos", label: "Sete modelos" },
  { id: "simulador", label: "Simulador" },
  { id: "caminho", label: "Caminho" },
  { id: "proxima", label: "Próxima rodada" },
];

export function RevenueStory() {
  const n = people.length;
  const count = (key: string) => dmSituacao.find((r) => r.key === key)?.n ?? 0;
  const regular = count(DM.regular);
  const ocasional = count(DM.ocasional);
  const parou = count(DM.parou);
  const nunca = count(DM.nunca);
  const prioridade = (key: string) => dmPrioridades.find((r) => r.key === key)?.n ?? 0;
  const correntes = prioridade("Manutenção das despesas correntes da UL.");
  const conteudo = prioridade("Produção e divulgação de conteúdo.");
  const reserva = prioridade("Constituição de uma reserva financeira para necessidades futuras.");
  const precisam = people.filter(
    (p) =>
      p.dmNecessidade.length > 0 &&
      !p.dmNecessidade.includes("No momento, não tenho nenhuma necessidade financeira a indicar"),
  );
  const skills = marketSkills();
  const paying = publicReach(PAYING_PUBLICS);
  const professionalCount = MODELS.find((m) => m.id === "servicos")?.ready.length ?? 0;
  const values = defaultValues();
  const baseTotal = MODELS.reduce((s, m) => s + monthlyRevenue(m.id, values[m.id]), 0);
  const first = rankedModels.slice(0, 3);
  const later = rankedModels.slice(3);

  const kpis: Kpi[] = [
    {
      label: "Contribuintes regulares do donativo",
      base: `${regular} de ${n}`,
      goal: `${regular + 5} de ${n}`,
      why: `${dmPotential.length} contribuem só às vezes, pararam ou não começaram.`,
    },
    {
      label: "Prestação de contas publicada",
      base: "não há data fixa",
      goal: "todo mês, na mesma data",
      why: "Transparência e ações visíveis são as sugestões mais citadas para o donativo.",
    },
    {
      label: "Fontes de receita além do donativo",
      base: "nenhuma",
      goal: `${first.length} em teste`,
      why: "Reduz a dependência de poucos contribuintes.",
    },
    {
      label: "Receita mensal fora do donativo",
      base: formatBRL(0),
      goal: "a definir com o simulador",
      why: "Meta só depois de validar preço e público na prática.",
    },
  ];

  return (
    <main className="adm">
      <section className="hero adm-hero">
        <p className="eyebrow">Sustentabilidade · donativo e renda externa</p>
        <h1>
          Um donativo que pede transparência, <em>e talentos que podem gerar renda</em>
        </h1>
        <p className="hero-lede">
          Hoje a única receita da UL citada no formulário é o Donativo Mensal. Esta seção mostra o que os
          membros esperam dele, quais profissões e habilidades a UL já tem, sete formas de gerar renda
          externa e um simulador para testar cenários.
        </p>
        <div className="hero-figures">
          <div>
            <b>
              {regular} de {n}
            </b>
            <span>contribuem regularmente com o donativo</span>
          </div>
          <div>
            <b>{dmPotential.length}</b>
            <span>contribuem às vezes, pararam ou ainda não começaram</span>
          </div>
          <div>
            <b>{correntes}</b>
            <span>querem o dinheiro primeiro nas despesas correntes</span>
          </div>
          <div>
            <b>{professionalCount}</b>
            <span>atuam ou estudam em tecnologia, direito, negócios, comunicação ou engenharia</span>
          </div>
        </div>
      </section>

      <ChapterNav chapters={CHAPTERS} />

      <Chapter
        id="donativo"
        n={1}
        kicker="O donativo hoje"
        title={`${regular} de ${n} contribuem com regularidade`}
        lede={
          <>
            {ocasional} contribuem às vezes, {parou} pararam e {nunca} ainda não começaram. Quando
            perguntados onde o dinheiro deve ir, os membros priorizam manter a casa ({correntes}), produzir
            conteúdo ({conteudo}) e formar uma reserva ({reserva}). Só {precisam.length} indicam alguma
            necessidade financeira própria ligada à UL.
          </>
        }
      >
        <div className="adm-pair">
          <Block title="Situação declarada">
            <MiniBars
              rows={dmSituacao.map((r) => ({
                key: r.key,
                label: shortLabel(r.key),
                n: r.n,
                tone: r.key === DM.regular ? "on" : r.key === DM.parou || r.key === DM.nunca ? "warn" : "quiet",
              }))}
            />
          </Block>
          <Block title="Onde querem que o dinheiro vá" note="Pode marcar mais de uma prioridade.">
            <MiniBars
              rows={dmPrioridades.map((r) => ({
                key: r.key,
                label: shortLabel(r.key),
                n: r.n,
                tone: r.key.startsWith("Não tenho") ? "quiet" : "on",
              }))}
            />
          </Block>
        </div>
        <div className="adm-pair">
          <Block
            title="O que pedem para voltar ou começar"
            note="Cada linha é uma situação no donativo; cada coluna, uma sugestão para fortalecê-lo."
          >
            <DmCross />
          </Block>
          <Block title="Necessidades financeiras dos próprios membros" note="Despesas ligadas à participação que gostariam que a coordenação considerasse.">
            <MiniBars
              rows={dmNecessidade.map((r) => ({
                key: r.key,
                label: shortLabel(r.key),
                n: r.n,
                tone: r.key.startsWith("No momento") ? "quiet" : "warn",
              }))}
            />
            <ChipList people={precisam} />
          </Block>
        </div>
        <div className="adm-voices">
          <Voice quote={I.quotes.transparencia} />
          <Voice quote={representativeQuote("dmFortalecer", "consciencia")} />
        </div>
        <Advice>
          <p>
            Antes de buscar renda nova, mostre quanto custa manter a UL. Se {correntes} de {n} acham que o
            dinheiro deve ir primeiro para as despesas correntes, uma prestação de contas mensal simples
            responde ao pedido de transparência e dá motivo concreto para quem parou voltar.
          </p>
          <p>
            Livros e transporte aparecem como necessidades: parte do donativo pode virar bolsa de livros e
            ajuda de transporte, que é também uma ação visível.
          </p>
        </Advice>
      </Chapter>

      <Chapter
        id="ativos"
        n={2}
        kicker="Ativos da UL"
        title="Profissões e habilidades com valor fora da UL"
        lede={
          <>
            O formulário revela um capital que ainda não aparece no apostolado: profissionais de
            tecnologia, direito, negócios e comunicação, gente que sabe prospectar parceiros e{" "}
            {teachers.length} membros que querem ensinar. {paying.length} dialogam com públicos que
            podem pagar por formação ou apoiar projetos: empresários, universitários, acadêmicos e
            lideranças.
          </>
        }
      >
        <div className="adm-pair">
          <Block title="Área profissional" note="Codificada a partir da profissão declarada. Uma pessoa pode ter mais de uma área.">
            <MiniBars
              rows={professionAreas.map((a) => ({
                key: a.key,
                label: a.label,
                n: a.n,
                tone: a.id === "estudante" || a.id === "cuidado" ? "quiet" : "on",
              }))}
            />
          </Block>
          <Block title="Habilidades com valor de mercado" note="Membros com nota 4 ou 5.">
            <ul className="assets">
              {skills.map((s) => (
                <li key={s.id}>
                  <span>
                    <b>{s.label}</b> <em>{s.strong.length}</em>
                  </span>
                  <ChipList people={s.strong} />
                </li>
              ))}
            </ul>
          </Block>
        </div>
        <div className="adm-pair">
          <Block title="Querem ensinar" note="Disseram, nos dons ou na forma de contribuir, que podem dar aulas ou formação.">
            <ChipList people={teachers} />
          </Block>
          <Block title="Línguas" note="Citadas nos dons ou nos recursos ainda não usados.">
            <ChipList people={languages} empty="Ninguém citou línguas" />
          </Block>
        </div>
        <Block title="Dialogam com públicos que podem pagar ou patrocinar">
          <ChipList people={paying} />
        </Block>
      </Chapter>

      <Chapter
        id="modelos"
        n={3}
        kicker="Sete modelos de renda"
        title="Sete formas de gerar renda, com quem já está pronto"
        lede={
          <>
            Cada modelo mostra quem já tem as habilidades para começar e quantos membros dialogam com o
            público que ele atende. Somados com as premissas de partida, os sete chegariam a{" "}
            {formatBRL(baseTotal)} por mês. É uma ordem de grandeza para comparar, não uma previsão.
          </>
        }
      >
        <ol className="models-grid">
          {MODELS.map((m, i) => (
            <li key={m.id}>
              <header>
                <span className="rec-n">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h4>{m.label}</h4>
                  <p>{m.pitch}</p>
                </div>
              </header>
              <p className="lines-stat">
                <b>{m.ready.length}</b> prontos ({m.readyRule}) · <b>{m.reach.length}</b> dialogam com{" "}
                {m.publics.map((p) => shortLabel(p).toLowerCase()).join(", ")}
              </p>
              <ChipList people={m.ready} />
              <p className="models-rev">
                Cenário de partida: <b>{formatBRL(monthlyRevenue(m.id, values[m.id]))}</b> por mês
              </p>
            </li>
          ))}
        </ol>
        <Block
          title="Comparação lado a lado"
          note="Três critérios vêm dos dados (gente pronta, público e receita no cenário de partida) e três são premissas a confirmar pela coordenação (tempo, custo e aderência ao carisma). A linha destacada tem a maior média."
        >
          <ScoreHeatmap
            rows={REVENUE_SCORES}
            criteria={REVENUE_CRITERIA}
            rowLabel="Modelo"
            note="Notas de 1 a 5. Gente pronta, público e receita são calculados a partir do Formularium; tempo, custo e carisma são premissas iniciais. Clique numa célula para ver a justificativa."
          />
        </Block>
      </Chapter>

      <Chapter
        id="simulador"
        n={4}
        kicker="Simulador de cenários"
        title="Teste quanto cada modelo pode render"
        lede="O cenário começa com os três primeiros modelos do caminho sugerido e a retomada do donativo: quantos dos que contribuem às vezes, pararam ou não começaram passariam a contribuir, e com quanto. Ligue e desligue modelos, ajuste preço, público, conversão e custo, e compare o total com uma meta mensal."
      >
        <RevenueSim />
      </Chapter>

      <Chapter
        id="caminho"
        n={5}
        kicker="Caminho sugerido"
        title="Começar pelo que já tem gente e custa pouco"
        lede="A sequência segue a média da comparação. Os primeiros modelos já têm pessoas prontas, pedem pouco investimento e conversam com o apostolado. Os demais entram quando os primeiros estiverem rodando."
      >
        <ol className="principles">
          {first.map((m, i) => (
            <li key={m.id}>
              <span className="rec-n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{m.label}</h3>
                <p className="principle-data">
                  {m.ready.length} prontos · {m.reach.length} dialogam com o público
                </p>
                <p>{m.pitch}</p>
                <p className="principle-ref">{m.premiseNotes.carisma}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="diagram-key">
          Depois: {later.map((m) => m.label.toLowerCase()).join("; ")}.
        </p>
        <Block title="Como saber se funcionou" note="Medidos no conselho mensal, junto com os indicadores do Administrativo.">
          <KpiTable rows={kpis} />
        </Block>
        <Advice label="O que evitar">
          <ul>
            <li>Cobrar por formação sem oferecer bolsa ou valor sugerido a quem não pode pagar.</li>
            <li>Abrir várias fontes ao mesmo tempo com as mesmas poucas pessoas.</li>
            <li>Arrecadar sem mostrar onde o dinheiro foi: a transparência vem antes da renda nova.</li>
          </ul>
        </Advice>
      </Chapter>

      <Chapter
        id="proxima"
        n={6}
        kicker="Próxima rodada do formulário"
        title="O que o formulário ainda não responde"
        lede="Algumas decisões de conteúdo e renda dependem de dados que o Formularium não coletou. Estas perguntas fecham as lacunas mais caras."
      >
        <ol className="questions">
          {NEXT_QUESTIONS.map((q) => (
            <li key={q.q}>
              <b>{q.q}</b>
              <span>{q.why}</span>
            </li>
          ))}
        </ol>
        <div className="recs-cta">
          <Link href="/conteudo" className="cta">
            Ver a aba Conteúdo
          </Link>
          <Link href="/painel" className="cta ghost">
            Explorar no painel
          </Link>
          <Link href="/" className="cta ghost">
            Voltar à história
          </Link>
        </div>
      </Chapter>
    </main>
  );
}
