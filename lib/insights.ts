import { allocate } from "@/lib/allocation";
import { meta, people } from "@/lib/dataset";
import { segmentCounts } from "@/lib/segments";
import { countBy, countMulti, skillMeans, weekCounts } from "@/lib/stats";
import { countThemes, representativeQuote, themesOf } from "@/lib/themes";
import { slotCount } from "@/lib/tiers";

export const DIGITAL_SKILLS = ["redes", "edicao", "foto", "design", "roteiro"];

/** Temas de "o que a UL pode melhorar" que pedem direção e clareza. */
export const DIRECAO_THEMES = ["tarefas", "planejamento", "comunicacao", "unidade"];

const ESPIRITUAL = "Aprofundamento da vida cristã e espiritual";
const VARIA = "Minha disponibilidade varia; prefiro receber demandas conforme possível";

function pct(n: number, total = meta.n): number {
  return Math.round((n / total) * 100);
}

function buildInsights() {
  const n = meta.n;

  const motivacoes = countMulti(people, (p) => p.motivacoes);
  const apoio = countMulti(people, (p) => p.apoio);
  const acompanhamento = countMulti(people, (p) => p.acompanhamento);
  const comunicados = countMulti(people, (p) => p.comunicados);
  const formacao = countBy(people, (p) => p.formacao);
  const compromisso = countBy(people, (p) => p.compromisso);
  const donativo = countBy(people, (p) => p.dmSituacao);

  const skills = skillMeans(people).sort((a, b) => b.mean - a.mean);
  const strongest = skills.slice(0, 3);
  const weakest = [...skills].reverse().slice(0, 3);

  const wantDigital = people.filter((p) => p.frentes.includes("digital"));
  const strongDigital = people.filter((p) =>
    DIGITAL_SKILLS.some((s) => (p.skills[s] ?? 0) >= 4),
  );
  const wantAndCan = wantDigital.filter((p) => strongDigital.includes(p));
  const redesFortes = people.filter((p) => (p.skills.redes ?? 0) >= 4).length;
  const digitalMean =
    skills
      .filter((s) => DIGITAL_SKILLS.includes(s.id))
      .reduce((sum, s) => sum + s.mean, 0) / DIGITAL_SKILLS.length;

  const varia = people.filter((p) => p.compromisso === VARIA).length;
  const slots = people.map(slotCount);
  const mediaFaixas = slots.reduce((a, b) => a + b, 0) / n;
  const week = weekCounts(people).flat();
  const peak = [...week].sort((a, b) => b.n - a.n)[0];

  const expectativas = countThemes(people, "expectativas");
  const favorecer = countThemes(people, "favorecer");
  const dmFortalecer = countThemes(people, "dmFortalecer");
  const crescer = countThemes(people, "crescer");
  const conteudo = countThemes(people, "conteudoSemanal");
  const pedemDirecao = people.filter((p) =>
    themesOf(p, "favorecer").some((t) => DIRECAO_THEMES.includes(t)),
  );

  const allocation = allocate();
  const coverage = {
    coberta: allocation.functions.filter((f) => f.coverage === "coberta"),
    fragil: allocation.functions.filter((f) => f.coverage === "fragil"),
    lacuna: allocation.functions.filter((f) => f.coverage === "lacuna"),
  };

  const presenca = people
    .map((p) => {
      const slot = allocation.byPerson[p.id];
      return { person: p, n: slot.titular.length + slot.reserva.length };
    })
    .sort((a, b) => b.n - a.n);
  const semFuncao = presenca.filter((row) => row.n === 0).map((row) => row.person);

  const transparencia = representativeQuote("dmFortalecer", "transparencia");

  const regular = donativo.find((r) => r.key === "Contribuo regularmente.")?.n ?? 0;
  const parou =
    donativo.find((r) => r.key === "Já contribuí, mas atualmente não contribuo.")?.n ?? 0;
  const nunca = donativo.find((r) => r.key === "Ainda não comecei a contribuir.")?.n ?? 0;

  return {
    n,
    pct,
    motivacoes,
    apoio,
    espiritual: apoio.find((r) => r.key === ESPIRITUAL)?.n ?? 0,
    acompanhamento,
    comunicados,
    formacao,
    compromisso,
    donativo,
    regular,
    parou,
    nunca,
    skills,
    strongest,
    weakest,
    wantDigital,
    strongDigital,
    wantAndCan,
    redesFortes,
    digitalMean,
    varia,
    mediaFaixas,
    peak,
    expectativas,
    favorecer,
    dmFortalecer,
    crescer,
    conteudo,
    pedemDirecao,
    segments: segmentCounts(people),
    allocation,
    coverage,
    maisCitado: presenca[0],
    semFuncao,
    quotes: {
      institucional: representativeQuote("expectativas", "institucional"),
      contribuir: representativeQuote("expectativas", "contribuir"),
      comunicacao: representativeQuote("favorecer", "comunicacao"),
      unidade: representativeQuote("favorecer", "unidade"),
      tarefas: representativeQuote("favorecer", "tarefas"),
      transparencia,
      lembrete: representativeQuote("dmFortalecer", "lembrete"),
      acoes: representativeQuote(
        "dmFortalecer",
        "acoes-visiveis",
        transparencia ? [transparencia.personId] : [],
      ),
      equipes: representativeQuote("conteudoSemanal", "equipes"),
    },
  };
}

export const insights = buildInsights();
export type Insights = typeof insights;
