import { stageLevel, STAGES } from "@/lib/content";
import { meta, people } from "@/lib/dataset";
import { offersToTeach, hasSolidFormation } from "@/lib/needs";
import type { Criterion, ScoreRow } from "@/lib/org";
import { countBy, countMulti } from "@/lib/stats";
import { countThemes, themesOf, type TextField } from "@/lib/themes";
import type { Person } from "@/lib/types";

const score = (p: Person, id: string) => p.skills[id] ?? 0;
const byName = (a: Person, b: Person) => a.name.localeCompare(b.name, "pt-BR");

// ------------------------------------------------------------------
// Donativo
// ------------------------------------------------------------------

export const DM = {
  regular: "Contribuo regularmente.",
  ocasional: "Contribuo ocasionalmente, sem regularidade definida.",
  parou: "Já contribuí, mas atualmente não contribuo.",
  nunca: "Ainda não comecei a contribuir.",
  privado: "Prefiro tratar desse assunto com o Administrador Apostólico",
};

export const DM_ORDER = [DM.regular, DM.ocasional, DM.parou, DM.nunca, DM.privado];

export const dmSituacao = countBy(people, (p) => p.dmSituacao);
export const dmPrioridades = countMulti(people, (p) => p.dmPrioridades);
export const dmNecessidade = countMulti(people, (p) => p.dmNecessidade);

/** Quem pode passar a contribuir ou contribuir com regularidade. */
export const dmPotential = people.filter((p) =>
  [DM.ocasional, DM.parou, DM.nunca].includes(p.dmSituacao ?? ""),
);

export type CrossCell = { row: string; col: string; people: Person[] };

/** Situação no donativo por tema de "como fortalecer o donativo". */
export function dmCross() {
  const themes = countThemes(people, "dmFortalecer").filter((t) => !t.neutral);
  const rows = DM_ORDER.filter((s) => people.some((p) => p.dmSituacao === s));
  const cells: CrossCell[][] = rows.map((row) =>
    themes.map((t) => ({
      row,
      col: t.id,
      people: people.filter((p) => p.dmSituacao === row && themesOf(p, "dmFortalecer").includes(t.id)),
    })),
  );
  const totals = rows.map((row) => people.filter((p) => p.dmSituacao === row).length);
  return { rows, themes, cells, totals };
}

// ------------------------------------------------------------------
// Ativos
// ------------------------------------------------------------------

export const professionAreas = countThemes(people, "profissao");

export const MARKET_SKILLS = [
  "prospeccao",
  "projetos",
  "programacao",
  "financeiro",
  "oratoria",
  "eventos",
  "teologia",
  "design",
  "juridico",
  "edicao",
];

export function marketSkills() {
  return MARKET_SKILLS.map((id) => {
    const skill = meta.skills.find((s) => s.id === id)!;
    return {
      id,
      label: skill.label,
      strong: people.filter((p) => score(p, id) >= 4).sort(byName),
    };
  }).sort((a, b) => b.strong.length - a.strong.length);
}

const hasTheme = (p: Person, field: TextField, id: string) => themesOf(p, field).includes(id);

export const languages = people
  .filter((p) => hasTheme(p, "dons", "linguas") || hasTheme(p, "recursoNaoUsado", "linguas"))
  .sort(byName);

export const teachers = people.filter(offersToTeach).sort(byName);

export const PAYING_PUBLICS = [
  "Empresários e profissionais",
  "Universitários",
  "Acadêmicos",
  "Lideranças institucionais",
];

export function publicReach(publics: string[]): Person[] {
  return people.filter((p) => p.publicos.some((pub) => publics.includes(pub))).sort(byName);
}

// ------------------------------------------------------------------
// Modelos de renda
// ------------------------------------------------------------------

export type Param = {
  id: string;
  label: string;
  unit: "R$" | "%" | "n";
  min: number;
  max: number;
  step: number;
  value: number;
};

export type Premises = { tempo: number; custo: number; carisma: number };

export type ModelDef = {
  id: string;
  label: string;
  pitch: string;
  readyRule: string;
  ready: Person[];
  publics: string[];
  reach: Person[];
  premises: Premises;
  premiseNotes: Record<keyof Premises, string>;
  params: Param[];
};

const contentProducer = (p: Person) =>
  STAGES.some((s) => s.id !== "pauta" && stageLevel(p, s) >= 4);

const PROFESSIONAL_AREAS = ["tecnologia", "juridico", "negocios", "comunicacao", "engenharia"];

function model(def: Omit<ModelDef, "ready" | "reach"> & { canDo: (p: Person) => boolean }): ModelDef {
  const { canDo, ...rest } = def;
  return {
    ...rest,
    ready: people.filter(canDo).sort(byName),
    reach: publicReach(def.publics),
  };
}

export const MODELS: ModelDef[] = [
  model({
    id: "curso",
    label: "Curso ou formação aberta",
    pitch: "Turmas curtas, online ou presenciais, sobre os temas basilares da formação da UL.",
    readyRule: "teologia ou filosofia com nota 4 ou 5, e formação sólida ou disposição para ensinar",
    canDo: (p) =>
      (score(p, "teologia") >= 4 || score(p, "filosofia") >= 4) &&
      (hasSolidFormation(p) || offersToTeach(p)),
    publics: ["Católicos", "Universitários", "Jovens", "Acadêmicos"],
    premises: { tempo: 3, custo: 5, carisma: 4 },
    premiseNotes: {
      tempo: "Preparar e dar 4 aulas por turma pede algumas horas por semana de duas ou três pessoas.",
      custo: "Começa com plataforma gratuita de vídeo e uma página de inscrição.",
      carisma: "Formação é missão da UL; cobrar exige cuidado com quem não pode pagar (bolsa ou valor sugerido).",
    },
    params: [
      { id: "preco", label: "Preço por aluno", unit: "R$", min: 0, max: 600, step: 10, value: 150 },
      { id: "alunos", label: "Alunos por turma", unit: "n", min: 0, max: 100, step: 1, value: 20 },
      { id: "turmas", label: "Turmas por ano", unit: "n", min: 0, max: 12, step: 1, value: 3 },
      { id: "custo", label: "Custo por turma", unit: "R$", min: 0, max: 3000, step: 50, value: 300 },
    ],
  }),
  model({
    id: "encontros",
    label: "Palestras e encontros com ingresso",
    pitch: "Encontros abertos com palestra, momento de oração e convivência.",
    readyRule: "organização de eventos com nota 4 ou 5, ou oratória e teologia com nota 4 ou 5",
    canDo: (p) => score(p, "eventos") >= 4 || (score(p, "oratoria") >= 4 && score(p, "teologia") >= 4),
    publics: ["Católicos", "Famílias", "Jovens", "Universitários"],
    premises: { tempo: 2, custo: 3, carisma: 5 },
    premiseNotes: {
      tempo: "Cada encontro mobiliza uma equipe por algumas semanas.",
      custo: "Espaço, som e lanche antes do ingresso entrar.",
      carisma: "Apostolado presencial, o formato preferido pelos membros.",
    },
    params: [
      { id: "ingresso", label: "Ingresso", unit: "R$", min: 0, max: 200, step: 5, value: 40 },
      { id: "publico", label: "Público por encontro", unit: "n", min: 0, max: 400, step: 5, value: 60 },
      { id: "eventos", label: "Encontros por ano", unit: "n", min: 0, max: 12, step: 1, value: 4 },
      { id: "custo", label: "Custo por encontro", unit: "R$", min: 0, max: 10000, step: 100, value: 1200 },
    ],
  }),
  model({
    id: "apoiadores",
    label: "Apoiadores recorrentes do conteúdo",
    pitch: "Financiamento coletivo mensal para quem acompanha o conteúdo da UL nas redes.",
    readyRule: "nota 4 ou 5 em alguma etapa de produção de conteúdo",
    canDo: contentProducer,
    publics: ["Católicos", "Jovens", "Pessoas sem religião"],
    premises: { tempo: 3, custo: 5, carisma: 5 },
    premiseNotes: {
      tempo: "Depende de publicar com regularidade; o custo de tempo está na aba Conteúdo.",
      custo: "Plataformas de apoio recorrente cobram só uma taxa sobre o arrecadado.",
      carisma: "O apoiador financia o apostolado, sem vender nada.",
    },
    params: [
      { id: "seguidores", label: "Pessoas alcançadas", unit: "n", min: 0, max: 50000, step: 500, value: 3000 },
      { id: "conversao", label: "Parcela que apoia", unit: "%", min: 0, max: 5, step: 0.1, value: 1 },
      { id: "valor", label: "Valor médio mensal", unit: "R$", min: 0, max: 100, step: 1, value: 15 },
    ],
  }),
  model({
    id: "loja",
    label: "Loja de livros e materiais",
    pitch: "Livros indicados na formação, terços, materiais de estudo e itens com a identidade da UL.",
    readyRule: "curadoria, design ou gestão financeira com nota 4 ou 5",
    canDo: (p) => score(p, "curadoria") >= 4 || score(p, "design") >= 4 || score(p, "financeiro") >= 4,
    publics: ["Católicos", "Famílias"],
    premises: { tempo: 3, custo: 2, carisma: 4 },
    premiseNotes: {
      tempo: "Estoque, envio e caixa pedem um responsável fixo.",
      custo: "Exige comprar estoque antes de vender.",
      carisma: "Livros de formação servem ao apostolado; cuidado com o excesso de produtos.",
    },
    params: [
      { id: "vendas", label: "Itens vendidos por mês", unit: "n", min: 0, max: 300, step: 5, value: 20 },
      { id: "margem", label: "Margem por item", unit: "R$", min: 0, max: 100, step: 1, value: 15 },
    ],
  }),
  model({
    id: "servicos",
    label: "Serviços profissionais com repasse",
    pitch: "Membros prestam serviços da própria profissão e repassam uma parte à UL.",
    readyRule: "área profissional em tecnologia, jurídico, negócios, comunicação ou engenharia",
    canDo: (p) => themesOf(p, "profissao").some((t) => PROFESSIONAL_AREAS.includes(t)),
    publics: ["Empresários e profissionais", "Lideranças institucionais"],
    premises: { tempo: 2, custo: 5, carisma: 3 },
    premiseNotes: {
      tempo: "Concorre com o trabalho de cada um e com o próprio apostolado.",
      custo: "Não exige investimento; usa o que o membro já sabe fazer.",
      carisma: "Fonte legítima, mas afastada do apostolado; pede regras claras de repasse.",
    },
    params: [
      { id: "horas", label: "Horas vendidas por mês", unit: "n", min: 0, max: 200, step: 1, value: 10 },
      { id: "hora", label: "Valor da hora", unit: "R$", min: 0, max: 500, step: 10, value: 120 },
      { id: "repasse", label: "Repasse à UL", unit: "%", min: 0, max: 100, step: 5, value: 30 },
    ],
  }),
  model({
    id: "parcerias",
    label: "Parcerias e patrocínio institucional",
    pitch: "Empresas, paróquias e instituições católicas apoiam projetos específicos da UL.",
    readyRule: "prospecção com nota 4 ou 5, ou diálogo com empresários ou lideranças",
    canDo: (p) =>
      score(p, "prospeccao") >= 4 ||
      p.publicos.includes("Empresários e profissionais") ||
      p.publicos.includes("Lideranças institucionais"),
    publics: ["Empresários e profissionais", "Lideranças institucionais", "Sacerdotes / religiosos"],
    premises: { tempo: 3, custo: 4, carisma: 3 },
    premiseNotes: {
      tempo: "Prospectar e prestar contas aos parceiros toma tempo de quem conduz.",
      custo: "Basta um projeto bem apresentado e uma prestação de contas.",
      carisma: "Pede critério sobre com quem a UL se associa.",
    },
    params: [
      { id: "parceiros", label: "Parceiros ativos", unit: "n", min: 0, max: 20, step: 1, value: 2 },
      { id: "valor", label: "Apoio mensal por parceiro", unit: "R$", min: 0, max: 5000, step: 50, value: 300 },
    ],
  }),
  model({
    id: "campanhas",
    label: "Campanhas pontuais e bazar",
    pitch: "Campanhas com meta e prazo para um projeto visível, e bazares com doações.",
    readyRule: "trabalho manual, eventos ou transporte com nota 4 ou 5",
    canDo: (p) => score(p, "manual") >= 4 || score(p, "eventos") >= 4 || score(p, "transporte") >= 4,
    publics: ["Católicos", "Famílias"],
    premises: { tempo: 4, custo: 5, carisma: 4 },
    premiseNotes: {
      tempo: "Esforço concentrado em poucas semanas por ano.",
      custo: "Doações e trabalho voluntário; quase nenhum custo inicial.",
      carisma: "Projetos visíveis respondem ao pedido de transparência no donativo.",
    },
    params: [
      { id: "campanhas", label: "Campanhas por ano", unit: "n", min: 0, max: 12, step: 1, value: 2 },
      { id: "valor", label: "Arrecadação por campanha", unit: "R$", min: 0, max: 20000, step: 100, value: 2000 },
    ],
  }),
];

export type Values = Record<string, Record<string, number>>;

export function defaultValues(): Values {
  return Object.fromEntries(
    MODELS.map((m) => [m.id, Object.fromEntries(m.params.map((p) => [p.id, p.value]))]),
  );
}

/** Receita líquida mensal de cada modelo, em reais. */
export function monthlyRevenue(id: string, v: Record<string, number>): number {
  switch (id) {
    case "curso":
      return ((v.preco * v.alunos - v.custo) * v.turmas) / 12;
    case "encontros":
      return ((v.ingresso * v.publico - v.custo) * v.eventos) / 12;
    case "apoiadores":
      return v.seguidores * (v.conversao / 100) * v.valor;
    case "loja":
      return v.vendas * v.margem;
    case "servicos":
      return v.horas * v.hora * (v.repasse / 100);
    case "parcerias":
      return v.parceiros * v.valor;
    case "campanhas":
      return (v.campanhas * v.valor) / 12;
    default:
      return 0;
  }
}

export const DM_PARAMS: Param[] = [
  {
    id: "novos",
    label: "Membros que passam a contribuir com regularidade",
    unit: "n",
    min: 0,
    max: dmPotential.length,
    step: 1,
    value: Math.min(5, dmPotential.length),
  },
  { id: "valor", label: "Valor médio do donativo", unit: "R$", min: 0, max: 300, step: 5, value: 50 },
];

export const GOAL_PARAM: Param = {
  id: "meta",
  label: "Meta de receita mensal",
  unit: "R$",
  min: 0,
  max: 10000,
  step: 100,
  value: 2000,
};

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

// ------------------------------------------------------------------
// Comparação
// ------------------------------------------------------------------

export const REVENUE_CRITERIA: Criterion[] = [
  { id: "gente", label: "Gente pronta", detail: "membros que já têm as habilidades do modelo (dado)" },
  { id: "publico", label: "Público ao alcance", detail: "membros que dialogam com o público do modelo (dado)" },
  { id: "receita", label: "Receita no cenário base", detail: "receita mensal com as premissas de partida do simulador" },
  { id: "tempo", label: "Cabe no tempo", detail: "5 = pede pouco tempo (premissa)" },
  { id: "custo", label: "Custo para começar", detail: "5 = quase sem investimento (premissa)" },
  { id: "carisma", label: "Aderência ao carisma", detail: "5 = é apostolado em si (premissa, a decidir pela coordenação)" },
];

function bucket(value: number, steps: number[]): number {
  return 1 + steps.filter((s) => value >= s).length;
}

function buildScores(): ScoreRow[] {
  const values = defaultValues();
  const rows: ScoreRow[] = MODELS.map((m) => {
    const revenue = monthlyRevenue(m.id, values[m.id]);
    return {
      id: m.id,
      label: m.label,
      scores: {
        gente: [bucket(m.ready.length, [4, 7, 10, 13]), `${m.ready.length} membros: ${m.readyRule}.`],
        publico: [
          bucket(m.reach.length / people.length, [0.3, 0.5, 0.7, 0.85]),
          `${m.reach.length} de ${people.length} dialogam com ${m.publics.join(", ").toLowerCase()}.`,
        ],
        receita: [bucket(revenue, [200, 400, 600, 900]), `${formatBRL(revenue)} por mês com as premissas de partida.`],
        tempo: [m.premises.tempo, m.premiseNotes.tempo],
        custo: [m.premises.custo, m.premiseNotes.custo],
        carisma: [m.premises.carisma, m.premiseNotes.carisma],
      },
    };
  });
  const mean = (r: ScoreRow) =>
    REVENUE_CRITERIA.reduce((s, c) => s + (r.scores[c.id]?.[0] ?? 0), 0) / REVENUE_CRITERIA.length;
  const best = [...rows].sort((a, b) => mean(b) - mean(a))[0];
  best.recommended = true;
  return rows;
}

export const REVENUE_SCORES = buildScores();

export function revenueMean(row: ScoreRow): number {
  return REVENUE_CRITERIA.reduce((s, c) => s + (row.scores[c.id]?.[0] ?? 0), 0) / REVENUE_CRITERIA.length;
}

/** Modelos ordenados pela média da comparação, para sugerir a sequência. */
export const rankedModels = [...MODELS].sort(
  (a, b) =>
    revenueMean(REVENUE_SCORES.find((r) => r.id === b.id)!) -
    revenueMean(REVENUE_SCORES.find((r) => r.id === a.id)!),
);

/** Em quais modelos e etapas de conteúdo a pessoa já está pronta. */
export function revenueRoles(person: Person): ModelDef[] {
  return MODELS.filter((m) => m.ready.some((p) => p.id === person.id));
}

export const NEXT_QUESTIONS = [
  {
    q: "Quanto o senhor contribui hoje com o Donativo Mensal, ou quanto poderia contribuir?",
    why: "Sem o valor, o simulador do donativo trabalha com média hipotética.",
  },
  {
    q: "Pagaria por um curso de formação da UL aberto ao público? Até quanto?",
    why: "Calibra o preço e a demanda do modelo de curso.",
  },
  {
    q: "Quantas pessoas o senhor alcança nas suas redes sociais?",
    why: "Dá a base real de alcance para conteúdo e apoiadores recorrentes.",
  },
  {
    q: "Quais equipamentos o senhor tem e poderia emprestar (câmera, microfone, tripé, luz, carro, espaço)?",
    why: "Um membro já ofereceu equipamentos; falta o inventário completo.",
  },
  {
    q: "Quantas horas por semana pode dedicar ao apostolado, em média?",
    why: "As faixas livres dizem quando, não quanto. O simulador de conteúdo depende disso.",
  },
  {
    q: "Conhece empresas, paróquias ou instituições que poderiam apoiar um projeto da UL?",
    why: "Transforma o diálogo com empresários e lideranças em lista de prospecção.",
  },
  {
    q: "Que línguas fala e em que nível?",
    why: "Abre a possibilidade de conteúdo e tradução para outros públicos.",
  },
];
