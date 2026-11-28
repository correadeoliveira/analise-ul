import { FRONT_SKILLS } from "@/lib/activities";
import { timeScore } from "@/lib/allocation";
import { meta, people } from "@/lib/dataset";
import { segmentOf } from "@/lib/segments";
import type { Person } from "@/lib/types";

export const LEAD_MOTIVE = "Assumir responsabilidades e colaborar na condução das iniciativas";
export const FIXED_COMMITMENTS = [
  "Compromisso semanal",
  "Responsabilidade contínua",
  "Compromisso quinzenal",
  "Coordenação de uma atividade ou projeto",
];
const OPT_OUT = "Não pretendo assumir uma frente neste momento.";
const VARIA = "Minha disponibilidade varia; prefiro receber demandas conforme possível";

export function wantsToLead(p: Person): boolean {
  return p.motivacoes.includes(LEAD_MOTIVE);
}

export function hasFixedCommitment(p: Person): boolean {
  return p.compromisso !== null && FIXED_COMMITMENTS.includes(p.compromisso);
}

export function optedOut(p: Person): boolean {
  return p.situacaoFrentes === OPT_OUT;
}

export function discerning(p: Person): boolean {
  return segmentOf(p) === "discernimento";
}

/** Quem quer conduzir ou já aceita um compromisso fixo, e já sabe onde servir. */
export const leadershipPool = people.filter(
  (p) => !optedOut(p) && !discerning(p) && (wantsToLead(p) || hasFixedCommitment(p)),
);
/** Querem conduzir, mas ainda discernem onde. */
export const leadWhileDiscerning = people.filter((p) => wantsToLead(p) && discerning(p));
/** Quem tem as duas coisas: vontade de conduzir e compromisso fixo. */
export const corePool = leadershipPool.filter((p) => wantsToLead(p) && hasFixedCommitment(p));
export const variaCount = people.filter((p) => p.compromisso === VARIA).length;

// ------------------------------------------------------------------
// Estrutura atual
// ------------------------------------------------------------------

export const SUPPORT_FRONTS = ["operacional", "atividades-grupo"];
export const APOSTOLIC_FRONTS = meta.fronts
  .filter((f) => f.id !== "orientar" && !SUPPORT_FRONTS.includes(f.id))
  .map((f) => f.id);
export const REAL_FRONTS = [...APOSTOLIC_FRONTS, ...SUPPORT_FRONTS];

/** Abaixo disso a frente não tem gente para ter coordenador e equipe. */
export const MASSA_CRITICA = 5;

export type FrontStat = {
  id: string;
  interested: Person[];
  pool: Person[];
  fixed: Person[];
};

export const frontStats: FrontStat[] = REAL_FRONTS.map((id) => {
  const interested = people.filter((p) => p.frentes.includes(id));
  return {
    id,
    interested,
    pool: interested.filter((p) => leadershipPool.includes(p)),
    fixed: interested.filter(hasFixedCommitment),
  };
});

export const meanFronts =
  people.reduce((n, p) => n + p.frentes.filter((f) => REAL_FRONTS.includes(f)).length, 0) /
  people.length;

export function overlapCount(a: string, b: string): number {
  return people.filter((p) => p.frentes.includes(a) && p.frentes.includes(b)).length;
}

export const topOverlaps = REAL_FRONTS.flatMap((a, i) =>
  REAL_FRONTS.slice(i + 1).map((b) => ({ a, b, n: overlapCount(a, b) })),
)
  .filter((row) => row.n > 0)
  .sort((x, y) => y.n - x.n);

// ------------------------------------------------------------------
// Unidades e escolha de líderes
// ------------------------------------------------------------------

export type Unit = {
  id: string;
  label: string;
  detail: string;
  fronts: string[];
  skills: string[];
};

function skillsOf(fronts: string[]): string[] {
  return [...new Set(fronts.flatMap((f) => FRONT_SKILLS[f] ?? []))];
}

function unit(id: string, label: string, detail: string, fronts: string[], skills?: string[]): Unit {
  return { id, label, detail, fronts, skills: skills ?? skillsOf(fronts) };
}

export const PILLARS: Unit[] = [
  unit("formacao", "Formação", "estudo, doutrina e consagração", [
    "montfort",
    "hugo-ricci",
    "tradicao-acao",
  ]),
  unit("evangelizacao", "Evangelização", "anúncio ao público católico, evangélico e digital", [
    "carlo-acutis",
    "profeta-elias",
    "digital",
  ]),
  unit("caridade", "Caridade e Vida", "rua, famílias e defesa da vida", [
    "foucauld",
    "pro-vida",
    "espirito-familia",
  ]),
  unit(
    "operacoes",
    "Operações",
    "secretaria, logística e atividades de grupo",
    SUPPORT_FRONTS,
    ["projetos", "financeiro", "eventos", "juridico", "transporte", "manual"],
  ),
];

/** No desenho recomendado o Digital sai do pilar e passa a servir todos. */
export const HYBRID_PILLARS: Unit[] = PILLARS.map((p) =>
  p.id === "evangelizacao"
    ? unit("evangelizacao", "Evangelização", "anúncio ao público católico e evangélico", [
        "carlo-acutis",
        "profeta-elias",
      ])
    : p.id === "operacoes"
      ? { ...p, label: "Operações e Secretaria", detail: "logística e banco de demandas" }
      : p,
);

export const CORES: Unit[] = [
  unit(
    "digital",
    "Comunicação e Digital",
    "redes, vídeo, design e texto",
    ["digital"],
    ["roteiro", "design", "foto", "edicao", "redes", "programacao", "cameras", "redacao", "persuasiva"],
  ),
  unit(
    "palavra",
    "Formação e Palavra",
    "teologia, pesquisa e oratória",
    ["hugo-ricci", "tradicao-acao", "profeta-elias", "montfort", "carlo-acutis"],
    ["teologia", "filosofia", "analise", "pesquisa", "oratoria"],
  ),
  unit(
    "gestao",
    "Gestão e Parcerias",
    "projetos, eventos, finanças e jurídico",
    ["operacional", "pro-vida", "atividades-grupo"],
    ["eventos", "financeiro", "projetos", "juridico", "prospeccao"],
  ),
  unit(
    "maos",
    "Mãos e Acolhimento",
    "escuta, trabalho manual e transporte",
    ["foucauld", "espirito-familia", "atividades-grupo"],
    ["escuta", "manual", "transporte", "curadoria"],
  ),
];

export const TRANSVERSAL: Unit[] = [
  { ...CORES[0], id: "t-digital", label: "Núcleo Digital", detail: "pauta editorial e produção para todos os pilares" },
  unit(
    "t-gestao",
    "Gestão e Transparência",
    "donativo, prestação de contas e parcerias",
    ["operacional"],
    ["financeiro", "projetos", "juridico", "prospeccao"],
  ),
  unit(
    "t-acolhida",
    "Acolhida e Acompanhamento",
    "conversa individual mensal e discernimento",
    ["montfort", "espirito-familia", "carlo-acutis"],
    ["escuta", "teologia", "oratoria"],
  ),
];

function norm(value: number | null | undefined): number {
  return value && value > 0 ? (value - 1) / 4 : 0;
}

export function skillFit(p: Person, skills: string[]): number {
  if (skills.length === 0) return 0;
  return skills.reduce((sum, id) => sum + norm(p.skills[id]), 0) / skills.length;
}

/** Gestão de projetos e escuta: o mínimo para coordenar voluntários. */
function careScore(p: Person): number {
  return (norm(p.skills.projetos) + norm(p.skills.escuta)) / 2;
}

export function leaderScore(p: Person, u: Unit): number {
  const interest = u.fronts.some((f) => p.frentes.includes(f))
    ? 1
    : p.frentes.includes("orientar")
      ? 0.5
      : 0;
  return 0.45 * skillFit(p, u.skills) + 0.2 * interest + 0.2 * careScore(p) + 0.15 * timeScore(p);
}

export type Leader = { person: Person; score: number; inPool: boolean };

const byName = (a: Person, b: Person) => a.name.localeCompare(b.name, "pt-BR");

/** Primeiro e último nome: há quatro Guilhermes. */
export function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const last = parts[parts.length - 1];
  return `${parts[0]} ${last.charAt(0).toUpperCase()}${last.slice(1)}`;
}

/**
 * Um líder por unidade, no máximo um papel por pessoa. As unidades com menos
 * gente preparada escolhem primeiro. Quando o grupo de liderança se esgota, a
 * escolha cai em quem não está nele e fica marcada.
 */
export function pickLeaders(units: Unit[], taken: Iterable<string> = []): Record<string, Leader | null> {
  const used = new Set(taken);
  const eligible = people.filter((p) => !optedOut(p) && !discerning(p));
  const prepared = (u: Unit) =>
    leadershipPool.filter((p) => !used.has(p.id) && skillFit(p, u.skills) >= 0.5).length;
  const order = [...units].sort((a, b) => prepared(a) - prepared(b));
  const best = (list: Person[], u: Unit) =>
    list
      .filter((p) => !used.has(p.id))
      .map((p) => ({ person: p, score: leaderScore(p, u) }))
      .sort((a, b) => b.score - a.score || byName(a.person, b.person))[0];

  const out: Record<string, Leader | null> = {};
  for (const u of order) {
    const fromPool = best(leadershipPool, u);
    const fallback = fromPool ? null : best(eligible, u);
    const pick = fromPool
      ? { ...fromPool, inPool: true }
      : fallback
        ? { ...fallback, inPool: false }
        : null;
    if (pick) used.add(pick.person.id);
    out[u.id] = pick;
  }
  return out;
}

function frontMean(p: Person, front: string): number {
  const values = (FRONT_SKILLS[front] ?? [])
    .map((s) => p.skills[s])
    .filter((v): v is number => typeof v === "number");
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

/** A frente marcada, entre as permitidas, em que a pessoa tem as melhores notas. */
export function primaryFront(p: Person, allowed: string[]): string | null {
  const marked = p.frentes.filter((f) => allowed.includes(f));
  if (marked.length === 0) return null;
  return marked.reduce((best, f) => (frontMean(p, f) > frontMean(p, best) ? f : best));
}

function homeUnits(
  units: Unit[],
  leaders: Record<string, Leader | null>,
): { members: Record<string, Person[]>; unplaced: Person[] } {
  const allowed = units.flatMap((u) => u.fronts);
  const leaderOf = new Map<string, string>();
  for (const [uid, l] of Object.entries(leaders)) if (l) leaderOf.set(l.person.id, uid);
  const members: Record<string, Person[]> = Object.fromEntries(units.map((u) => [u.id, []]));
  const unplaced: Person[] = [];
  for (const p of people) {
    const led = leaderOf.get(p.id);
    if (led) {
      members[led].push(p);
      continue;
    }
    const front = primaryFront(p, allowed);
    const home = front ? units.find((u) => u.fronts.includes(front)) : undefined;
    if (home) members[home.id].push(p);
    else unplaced.push(p);
  }
  for (const list of Object.values(members)) list.sort(byName);
  return { members, unplaced: unplaced.sort(byName) };
}

// ------------------------------------------------------------------
// Anéis de engajamento
// ------------------------------------------------------------------

export type RingId = "nucleo" | "ativos" | "pontuais" | "acolhida";

export const RINGS: { id: RingId; label: string; detail: string; ask: string }[] = [
  {
    id: "nucleo",
    label: "Núcleo",
    detail: "Querem conduzir e já aceitam compromisso fixo.",
    ask: "Sustentam a estrutura: coordenam e formam sucessores.",
  },
  {
    id: "ativos",
    label: "Ativos",
    detail: "Querem conduzir ou já aceitam compromisso fixo.",
    ask: "Assumem um papel com responsabilidade contínua.",
  },
  {
    id: "pontuais",
    label: "Pontuais",
    detail: "Servem com o tempo que têm, que costuma variar.",
    ask: "Recebem demandas com dono, prazo e entrega.",
  },
  {
    id: "acolhida",
    label: "Acolhida",
    detail: "Ainda discernem onde servir ou não querem frente agora.",
    ask: "Recebem conversa e acompanhamento, não tarefa.",
  },
];

export function ringOf(p: Person): RingId {
  if (wantsToLead(p) && hasFixedCommitment(p)) return "nucleo";
  if (discerning(p)) return "acolhida";
  if (wantsToLead(p) || hasFixedCommitment(p)) return "ativos";
  return "pontuais";
}

export function ringLabel(id: RingId): string {
  return RINGS.find((r) => r.id === id)?.label ?? id;
}

export const rings = RINGS.map((r) => ({
  ...r,
  people: people.filter((p) => ringOf(p) === r.id).sort(byName),
}));

// ------------------------------------------------------------------
// Opções de organograma
// ------------------------------------------------------------------

function buildPillarModel() {
  const leaders = pickLeaders(PILLARS);
  const { members, unplaced } = homeUnits(PILLARS, leaders);
  return { units: PILLARS, leaders, members, unplaced };
}

function buildMatrixModel(pillar: ReturnType<typeof buildPillarModel>) {
  const taken = Object.values(pillar.leaders).flatMap((l) => (l ? [l.person.id] : []));
  const coreLeaders = pickLeaders(CORES, taken);
  const coreLeaderOf = new Map<string, string>();
  for (const [cid, l] of Object.entries(coreLeaders)) if (l) coreLeaderOf.set(l.person.id, cid);

  const homeCore = (p: Person): string =>
    coreLeaderOf.get(p.id) ??
    CORES.reduce((best, c) => (skillFit(p, c.skills) > skillFit(p, best.skills) ? c : best)).id;
  const homePillar = (p: Person): string => {
    for (const [uid, list] of Object.entries(pillar.members)) if (list.includes(p)) return uid;
    return "acolhida";
  };

  const rows = [
    ...PILLARS.map((u) => ({ id: u.id, label: u.label, leader: pillar.leaders[u.id] })),
    ...(pillar.unplaced.length
      ? [{ id: "acolhida", label: "A orientar", leader: null as Leader | null }]
      : []),
  ];
  const cells: Record<string, Person[]> = {};
  for (const p of people) {
    const key = `${homePillar(p)}:${homeCore(p)}`;
    (cells[key] ??= []).push(p);
  }
  for (const list of Object.values(cells)) list.sort(byName);
  return { rows, cores: CORES, coreLeaders, cells };
}

function buildCircleModel(pillar: ReturnType<typeof buildPillarModel>) {
  const repScore = (p: Person) =>
    0.5 * norm(p.skills.escuta) + 0.3 * timeScore(p) + 0.2 * (wantsToLead(p) ? 1 : 0);
  const circles = PILLARS.map((u) => {
    const leader = pillar.leaders[u.id];
    const members = pillar.members[u.id];
    const rep =
      members
        .filter((p) => p.id !== leader?.person.id && !optedOut(p))
        .sort((a, b) => repScore(b) - repScore(a) || byName(a, b))[0] ?? null;
    return { unit: u, leader, rep, members };
  });
  return { circles, outside: pillar.unplaced };
}

const WEEKEND = ["Sábado", "Domingo"];

function weekendShare(p: Person): number {
  const total = Object.values(p.disponibilidade).reduce((n, s) => n + s.length, 0);
  if (total === 0) return 0;
  const we = WEEKEND.reduce((n, d) => n + (p.disponibilidade[d]?.length ?? 0), 0);
  return we / total;
}

function buildCellModel() {
  const leste = people
    .filter((p) => p.region === "zona-leste")
    .sort((a, b) => weekendShare(b) - weekendShare(a) || byName(a, b));
  const half = Math.ceil(leste.length / 2);
  const groups = [
    {
      id: "leste-fds",
      label: "Zona Leste · fim de semana",
      detail: "quem tem mais horários livres no sábado e no domingo",
      members: leste.slice(0, half),
    },
    {
      id: "leste-semana",
      label: "Zona Leste · dias úteis",
      detail: "quem tem mais horários livres durante a semana",
      members: leste.slice(half),
    },
    {
      id: "rede",
      label: "Rede ABC, Oeste e outras",
      detail: "encontros híbridos, com um presencial por mês",
      members: people.filter((p) => p.region !== "zona-leste"),
    },
  ];
  const cellUnit: Unit = unit("celula", "Célula", "", [], ["escuta", "projetos", "eventos"]);
  const used = new Set<string>();
  const cells = groups.map((g) => {
    const rank = (list: Person[]) =>
      list
        .filter((p) => !used.has(p.id) && !optedOut(p))
        .map((p) => ({ person: p, score: leaderScore(p, cellUnit) }))
        .sort((a, b) => b.score - a.score || byName(a.person, b.person))[0];
    const fromPool = rank(g.members.filter((p) => leadershipPool.includes(p)));
    const pick = fromPool
      ? { ...fromPool, inPool: true }
      : (() => {
          const r = rank(g.members.filter((p) => !discerning(p)));
          return r ? { ...r, inPool: false } : null;
        })();
    if (pick) used.add(pick.person.id);
    return { ...g, members: [...g.members].sort(byName), leader: pick as Leader | null };
  });
  const secretaria = pickLeaders([PILLARS[3]], used)[PILLARS[3].id];
  return { cells, secretaria };
}

export type TaskForce = {
  id: string;
  label: string;
  cadence: string;
  delivery: string;
  skills: string[];
};

export const TASK_FORCES: TaskForce[] = [
  {
    id: "pauta",
    label: "Pauta editorial do mês",
    cadence: "toda segunda",
    delivery: "4 posts e 1 vídeo curto",
    skills: ["roteiro", "redes", "design", "edicao"],
  },
  {
    id: "encontro",
    label: "Encontro de formação",
    cadence: "1 por mês",
    delivery: "tema, palestrante, local e divulgação",
    skills: ["eventos", "teologia", "oratoria"],
  },
  {
    id: "caridade",
    label: "Ação de caridade de rua",
    cadence: "1 por mês",
    delivery: "rota, doações e transporte",
    skills: ["manual", "transporte", "escuta"],
  },
  {
    id: "contas",
    label: "Prestação de contas do donativo",
    cadence: "dia 10 de cada mês",
    delivery: "uma página: entrou, saiu, para quê",
    skills: ["financeiro", "projetos"],
  },
  {
    id: "estudo",
    label: "Material de estudo",
    cadence: "a cada 15 dias",
    delivery: "uma leitura comentada por pilar",
    skills: ["pesquisa", "redacao", "teologia"],
  },
];

const MAX_VOLUNTEERS = 3;

function buildProjectModel() {
  const fixed = people.filter((p) => hasFixedCommitment(p) && !optedOut(p)).sort(byName);
  const onDemand = people
    .filter((p) => !hasFixedCommitment(p) && !optedOut(p) && !discerning(p))
    .sort(byName);
  const invited = people.filter((p) => !hasFixedCommitment(p) && (optedOut(p) || discerning(p)));
  const usedOwner = new Set<string>();
  const forces = TASK_FORCES.map((t) => {
    const owner =
      fixed
        .filter((p) => !usedOwner.has(p.id))
        .sort((a, b) => skillFit(b, t.skills) - skillFit(a, t.skills) || byName(a, b))[0] ?? null;
    if (owner) usedOwner.add(owner.id);
    return { ...t, owner, volunteers: [] as Person[] };
  });
  // Rodadas: cada força-tarefa escolhe uma pessoa por vez, para dividir o grupo.
  const free = new Set(onDemand.map((p) => p.id));
  for (let round = 0; round < MAX_VOLUNTEERS && free.size > 0; round++) {
    for (const f of forces) {
      const pick = onDemand
        .filter((p) => free.has(p.id))
        .sort((a, b) => skillFit(b, f.skills) - skillFit(a, f.skills) || byName(a, b))[0];
      if (!pick) break;
      f.volunteers.push(pick);
      free.delete(pick.id);
    }
  }
  return {
    fixed,
    onDemand,
    forces,
    invited: invited.sort(byName),
    reserve: onDemand.filter((p) => free.has(p.id)),
  };
}

function buildHybridModel() {
  const leaders = pickLeaders(HYBRID_PILLARS);
  const taken = Object.values(leaders).flatMap((l) => (l ? [l.person.id] : []));
  const transversal = pickLeaders(TRANSVERSAL, taken);
  const transversalOf = new Map<string, string>();
  for (const [tid, l] of Object.entries(transversal)) if (l) transversalOf.set(l.person.id, tid);
  const { members, unplaced } = homeUnits(HYBRID_PILLARS, leaders);

  const digitalLead = transversal["t-digital"]?.person;
  const gestaoLead = transversal["t-gestao"]?.person;
  const acolhidaLead = transversal["t-acolhida"]?.person;
  const gestaoUnit = TRANSVERSAL[1];
  const allLeaders = new Set([
    ...taken,
    ...Object.values(transversal).flatMap((l) => (l ? [l.person.id] : [])),
  ]);
  const digitalTeam = people.filter(
    (p) => p.frentes.includes("digital") && p.id !== digitalLead?.id,
  );
  const roles = TRANSVERSAL.map((t) => {
    const lead = transversal[t.id];
    let team: Person[] = [];
    if (t.id === "t-digital") {
      team = digitalTeam;
    } else if (t.id === "t-gestao") {
      // Quem já está no Digital ou lidera algo fica fora, para não acumular.
      team = people
        .filter(
          (p) =>
            !allLeaders.has(p.id) &&
            !digitalTeam.includes(p) &&
            !discerning(p) &&
            skillFit(p, gestaoUnit.skills) >= 0.4,
        )
        .sort((a, b) => skillFit(b, gestaoUnit.skills) - skillFit(a, gestaoUnit.skills))
        .slice(0, 4);
    } else {
      team = rings
        .find((r) => r.id === "acolhida")!
        .people.filter((p) => p.id !== acolhidaLead?.id);
    }
    return { unit: t, leader: lead, team: team.sort(byName) };
  });

  // Quem não tem frente fora do Digital continua visível no núcleo.
  const onlyDigital = unplaced.filter((p) => p.frentes.includes("digital"));
  const toOrient = unplaced.filter((p) => !p.frentes.includes("digital"));
  const placedElsewhere = (p: Person) => transversalOf.has(p.id);
  for (const uid of Object.keys(members)) {
    members[uid] = members[uid].filter((p) => !placedElsewhere(p) || leaders[uid]?.person.id === p.id);
  }

  const leaderIds = allLeaders;
  return {
    units: HYBRID_PILLARS,
    leaders,
    members,
    roles,
    onlyDigital: onlyDigital.filter((p) => !placedElsewhere(p)),
    toOrient: toOrient.filter((p) => !placedElsewhere(p) && ringOf(p) !== "acolhida"),
    seats: leaderIds.size,
    successors: leadershipPool.filter((p) => !leaderIds.has(p.id)).sort(byName),
  };
}

const pillarModel = buildPillarModel();

export const org = {
  pillar: pillarModel,
  matrix: buildMatrixModel(pillarModel),
  circles: buildCircleModel(pillarModel),
  cells: buildCellModel(),
  projects: buildProjectModel(),
  hybrid: buildHybridModel(),
};

export type ModelId = "pilares" | "matriz" | "circulos" | "celulas" | "projetos" | "aneis";

export type ModelDef = {
  id: ModelId;
  letter: string;
  name: string;
  thesis: string;
  inspiration: string;
  seats: number;
  seatsNote: string;
  works: string[];
  risks: string[];
  demands: string[];
  verdict: string;
};

const pillarSeats = Object.values(org.pillar.leaders).filter(Boolean).length;
const coreSeats = Object.values(org.matrix.coreLeaders).filter(Boolean).length;

export const MODELS: ModelDef[] = [
  {
    id: "pilares",
    letter: "A",
    name: "Funcional por pilares",
    thesis: "Agrupar as frentes afins sob quatro coordenadores. Cada frente vira um projeto do pilar e mantém o nome do seu santo.",
    inspiration: "Departamentalização por missão (Mintzberg, estrutura simples evoluindo para divisional)",
    seats: pillarSeats,
    seatsNote: "coordenadores de pilar",
    works: [
      "As frentes de cada pilar já dividem as mesmas pessoas: os pares que mais se repetem caem no mesmo pilar.",
      "Quatro cadeiras cabem no grupo de liderança, com sobra para reservas.",
      "Dá uma porta de entrada clara: cada membro sabe a quem recorrer.",
    ],
    risks: [
      "O coordenador de pilar vira gargalo se tentar decidir tudo.",
      "Frentes pequenas podem sentir que perderam identidade.",
      "O Digital continua preso a um pilar, embora todos precisem dele.",
    ],
    demands: [
      "Encontro quinzenal por pilar e conselho mensal com o Administrador.",
      "Cada frente com um responsável de projeto, não um coordenador.",
    ],
    verdict:
      "Bom ponto de partida: reduz as cadeiras e dá uma referência a cada membro. Sozinho, não resolve o tempo variável.",
  },
  {
    id: "matriz",
    letter: "B",
    name: "Matricial leve",
    thesis: "A missão fica nas linhas (pilares) e as competências nas colunas (núcleos). O pilar decide o quê; o núcleo decide como.",
    inspiration: "Organização matricial (Galbraith) e squads e chapters (Kniberg e Ivarsson, 2012)",
    seats: pillarSeats + coreSeats,
    seatsNote: "coordenadores de pilar e líderes de núcleo",
    works: [
      "Uma competência escassa, como redes sociais, passa a servir todos os pilares.",
      "Quem tem nota alta forma quem está começando dentro do núcleo.",
      "Mostra quem é o par técnico de cada pessoa.",
    ],
    risks: [
      "Dois chefes para um voluntário com pouco tempo geram confusão.",
      `${pillarSeats + coreSeats} cadeiras de liderança esgotam o grupo de liderança.`,
      "Exige maturidade de gestão que a UL ainda está construindo.",
    ],
    demands: [
      "Regra explícita de prioridade entre pilar e núcleo.",
      "Reunião de núcleo mensal, curta e técnica.",
    ],
    verdict:
      "Use a ideia, não o modelo inteiro: um núcleo Digital que serve todos, sim; dupla chefia para todos, não.",
  },
  {
    id: "circulos",
    letter: "C",
    name: "Círculos sociocráticos",
    thesis: "Cada pilar é um círculo com autonomia. O líder leva as decisões para baixo e um representante eleito leva a voz para cima (elo duplo).",
    inspiration: "Sociocracia (Endenburg), Sociocracia 3.0 e holacracia",
    seats: pillarSeats * 2,
    seatsNote: "líderes e representantes de círculo",
    works: [
      "Responde ao pedido de unidade e de voz: todos participam das decisões do seu círculo.",
      "Papéis com prazo trocam de mãos sem drama.",
      "O representante leva ao conselho o que os membros não diriam no grupo.",
    ],
    risks: [
      `Decidir por consentimento pede reuniões, e ${variaCount} membros têm tempo variável.`,
      "Curva de aprendizado alta para facilitar círculos.",
      "Num apostolado católico, a autoridade doutrinal e espiritual não é votada: o consentimento vale para o operacional.",
    ],
    demands: [
      "Facilitador treinado em cada círculo.",
      "Ata de decisões e eleição de papéis a cada semestre.",
    ],
    verdict:
      "Adote os rituais, não a estrutura: rodada de escuta e representante eleito cabem em qualquer desenho.",
  },
  {
    id: "celulas",
    letter: "D",
    name: "Rede de células",
    thesis: "Pequenos grupos locais rezam, estudam e servem juntos. Um centro enxuto coordena e as frentes viram atividades das células.",
    inspiration: "Modelo de células dos movimentos eclesiais e Team of Teams (McChrystal, 2015)",
    seats: org.cells.cells.length + 1,
    seatsNote: "líderes de célula e secretaria central",
    works: [
      "Proximidade e fraternidade: a maioria prefere conversa individual presencial.",
      "A Zona Leste concentra a maior parte dos membros, o que permite encontros fáceis.",
      "Grupos de 7 a 8 pessoas são o tamanho ideal para acompanhamento.",
    ],
    risks: [
      "Células podem virar grupos fechados.",
      "As frentes temáticas (Pró-Vida, Profeta Elias) se dispersam entre as células.",
      "A célula de fora da Zona Leste é a mais frágil: poucos, distantes e híbridos.",
    ],
    demands: [
      "Líder de célula com escuta e encontro geral a cada trimestre.",
      "Uma pauta comum para as células não se afastarem do carisma.",
    ],
    verdict:
      "Forte para a fraternidade, prematuro para a missão. Vale retomar quando a Zona Leste passar de 25 membros.",
  },
  {
    id: "projetos",
    letter: "E",
    name: "Projetos e forças-tarefa",
    thesis: "Um núcleo fixo pequeno abre demandas com dono, prazo e entrega. Quem tem tempo variável entra e sai das forças-tarefa.",
    inspiration: "Adhocracia (Mintzberg) e voluntariado episódico (Macduff, 2005; Hustinx e Lammertyn, 2003)",
    seats: TASK_FORCES.length,
    seatsNote: "donos de força-tarefa, todos do núcleo fixo",
    works: [
      "Feito para quem tem tempo variável: aceita uma demanda quando pode.",
      "Responde ao pedido de tarefas claras e planejamento.",
      "Mostra entregas, o que ajuda a explicar o donativo.",
    ],
    risks: [
      "O pertencimento enfraquece: \"só me chamam para tarefa\".",
      "O núcleo fixo se sobrecarrega e esgota.",
      "A vida espiritual e a formação ficam fora do desenho.",
    ],
    demands: [
      "Banco de demandas vivo, com triagem semanal.",
      "Fechamento de cada demanda com agradecimento público.",
    ],
    verdict:
      "Indispensável como mecanismo, insuficiente como estrutura: vira o banco de demandas do desenho recomendado.",
  },
  {
    id: "aneis",
    letter: "F",
    name: "Anéis de engajamento",
    thesis: "Cada membro está num anel, do núcleo à acolhida, e recebe pedidos proporcionais ao anel. É uma camada que se combina com qualquer outra opção.",
    inspiration: "Modelo cebola de participação, usado em comunidades abertas e na gestão de voluntariado",
    seats: rings.find((r) => r.id === "nucleo")?.people.length ?? 0,
    seatsNote: "pessoas no anel central",
    works: [
      "Torna explícito o que se espera de cada um, sem cobrar igual de todos.",
      "Dá um caminho de crescimento: da acolhida ao núcleo.",
      "Separa quem precisa de tarefa de quem precisa de conversa.",
    ],
    risks: [
      "O anel pode soar como hierarquia de valor: ele mede tempo disponível agora, não mérito.",
      "Sozinho não diz quem coordena o quê.",
    ],
    demands: [
      "Combinar o anel em conversa individual e revisar a cada semestre.",
    ],
    verdict:
      "Adote já: custa uma conversa por membro e muda o tom de toda cobrança.",
  },
];

// ------------------------------------------------------------------
// Matriz comparativa
// ------------------------------------------------------------------

export type Criterion = { id: string; label: string; detail: string };

export const CRITERIA: Criterion[] = [
  { id: "lideres", label: "Cabe nos líderes que existem", detail: `${leadershipPool.length} no grupo de liderança, ${corePool.length} com vontade e compromisso fixo` },
  { id: "tempo", label: "Acomoda tempo variável", detail: `${variaCount} dizem que o tempo varia` },
  { id: "direcao", label: "Dá direção e tarefas claras", detail: "o pedido mais frequente de melhoria" },
  { id: "proximidade", label: "Gera proximidade", detail: "conversa individual presencial é a preferida" },
  { id: "digital", label: "Fortalece o Digital", detail: "a frente mais desejada e a menos preparada" },
  { id: "unidade", label: "Preserva unidade e carisma", detail: "pedido explícito no feedback" },
  { id: "simples", label: "Simples de implantar", detail: "voluntários, sem equipe de gestão dedicada" },
];

export type ScoreRow = {
  id: string;
  label: string;
  recommended?: boolean;
  scores: Record<string, [number, string]>;
};

export const SCORES: ScoreRow[] = [
  {
    id: "hoje",
    label: "Hoje: uma coordenação por frente",
    scores: {
      lideres: [1, `${APOSTOLIC_FRONTS.length} cadeiras de coordenação para ${corePool.length} pessoas no núcleo.`],
      tempo: [2, "Cada frente pede presença regular, que poucos podem dar."],
      direcao: [2, "Membros marcam quase três frentes e ninguém sabe a quem responder."],
      proximidade: [3, "Frentes pequenas são próximas, mas sem acompanhamento pessoal."],
      digital: [2, "O Digital disputa as mesmas pessoas que as demais frentes."],
      unidade: [2, `${REAL_FRONTS.length} frentes puxam para lados diferentes.`],
      simples: [4, "Já existe, não exige mudança."],
    },
  },
  {
    id: "pilares",
    label: "A. Funcional por pilares",
    scores: {
      lideres: [4, "Quatro coordenadores cabem no grupo de liderança."],
      tempo: [2, "Não resolve sozinho o tempo variável."],
      direcao: [4, "Uma referência clara por pilar."],
      proximidade: [3, "Depende de o coordenador acompanhar as pessoas."],
      digital: [3, "O Digital fica num pilar só."],
      unidade: [4, "Quatro pilares são fáceis de explicar e lembrar."],
      simples: [4, "Reagrupa o que existe, sem conceitos novos."],
    },
  },
  {
    id: "matriz",
    label: "B. Matricial leve",
    scores: {
      lideres: [3, `${pillarSeats + coreSeats} cadeiras: esgota o grupo de liderança.`],
      tempo: [3, "Núcleos permitem contribuir com a competência, sem frente fixa."],
      direcao: [2, "Dupla referência confunde quem tem pouco tempo."],
      proximidade: [2, "Ninguém é responsável pela pessoa como um todo."],
      digital: [5, "O núcleo Digital serve todos e forma novos."],
      unidade: [3, "Neutro."],
      simples: [2, "Exige regras de prioridade e maturidade."],
    },
  },
  {
    id: "circulos",
    label: "C. Círculos sociocráticos",
    scores: {
      lideres: [3, `Líderes mais representantes: ${pillarSeats * 2} papéis.`],
      tempo: [2, "Consentimento pede reuniões regulares."],
      direcao: [2, "Decisões mais lentas; papéis claros, prioridades nem tanto."],
      proximidade: [4, "Todos têm voz no círculo."],
      digital: [3, "Neutro."],
      unidade: [5, "O elo duplo liga cada membro ao conselho."],
      simples: [1, "Método novo, exige facilitação treinada."],
    },
  },
  {
    id: "celulas",
    label: "D. Rede de células",
    scores: {
      lideres: [4, `${org.cells.cells.length} líderes de célula e uma secretaria.`],
      tempo: [3, "Encontros perto de casa e no dia em que a pessoa pode."],
      direcao: [3, "Clareza local; as frentes perdem dono."],
      proximidade: [5, "Grupos de 7 a 8 com líder que acompanha."],
      digital: [2, "Competências escassas ficam espalhadas."],
      unidade: [3, "Risco de grupos fechados."],
      simples: [3, "Exige líderes de célula preparados."],
    },
  },
  {
    id: "projetos",
    label: "E. Projetos e forças-tarefa",
    scores: {
      lideres: [4, `${TASK_FORCES.length} donos, todos com compromisso fixo.`],
      tempo: [5, "Feito para quem tem tempo variável."],
      direcao: [5, "Cada demanda tem dono, prazo e entrega."],
      proximidade: [2, "Relação por tarefa, não por pessoa."],
      digital: [4, "A pauta editorial vira força-tarefa permanente."],
      unidade: [2, "Pertencimento fraco."],
      simples: [3, "Exige disciplina para manter o banco vivo."],
    },
  },
  {
    id: "aneis",
    label: "F. Anéis de engajamento",
    scores: {
      lideres: [5, "Não cria cadeiras: organiza expectativas."],
      tempo: [5, "Cada anel pede só o que a pessoa pode dar."],
      direcao: [3, "Clareza sobre quanto, não sobre o quê."],
      proximidade: [4, "A acolhida recebe conversa, não cobrança."],
      digital: [2, "Neutro."],
      unidade: [4, "Todos pertencem, em anéis diferentes."],
      simples: [4, "Uma conversa por membro."],
    },
  },
  {
    id: "hibrido",
    label: "Recomendado: pilares, núcleos, anéis e banco de demandas",
    recommended: true,
    scores: {
      lideres: [4, `${org.hybrid.seats} papéis de liderança, todos do grupo de liderança.`],
      tempo: [5, "Anéis e banco de demandas acomodam o tempo variável."],
      direcao: [5, "Pilar para pertencer, demanda para agir."],
      proximidade: [4, "A acolhida e a conversa individual mensal têm dono."],
      digital: [4, "O Núcleo Digital atende os quatro pilares."],
      unidade: [4, "Quatro pilares, um conselho, um ritmo comum."],
      simples: [3, "Implantação em 90 dias, por etapas."],
    },
  },
];

export function scoreMean(row: ScoreRow): number {
  const values = CRITERIA.map((c) => row.scores[c.id]?.[0] ?? 0);
  return values.reduce((a, b) => a + b, 0) / values.length;
}

// ------------------------------------------------------------------
// Governança do desenho recomendado
// ------------------------------------------------------------------

export const RACI_ROLES = [
  "Administrador Apostólico",
  "Conselho",
  "Coordenador de pilar",
  "Núcleo Digital",
  "Gestão e Transparência",
  "Acolhida",
  "Membros",
];

export const RACI: { task: string; cells: string[] }[] = [
  { task: "Orientação doutrinal e espiritual", cells: ["AR", "C", "C", "I", "I", "C", "I"] },
  { task: "Prioridades do semestre", cells: ["A", "R", "C", "C", "C", "C", "I"] },
  { task: "Banco de demandas", cells: ["I", "A", "R", "C", "C", "I", "R"] },
  { task: "Pauta editorial semanal", cells: ["I", "C", "C", "AR", "", "", "C"] },
  { task: "Conversa individual mensal", cells: ["C", "I", "R", "", "", "A", "C"] },
  { task: "Acolhida de quem discerne", cells: ["C", "I", "C", "", "", "AR", ""] },
  { task: "Prestação de contas do donativo", cells: ["A", "C", "I", "C", "R", "", "I"] },
  { task: "Encontros e eventos", cells: ["C", "A", "R", "C", "C", "C", "I"] },
];

export const RACI_KEY: Record<string, string> = {
  R: "Responsável: executa",
  A: "Aprova e responde pelo resultado",
  C: "Consultado antes",
  I: "Informado depois",
};

export const RITUALS: { cadence: string; items: { name: string; who: string; how: string }[] }[] = [
  {
    cadence: "Semanal",
    items: [
      { name: "Pauta editorial", who: "Núcleo Digital e um nome por pilar", how: "30 min, online" },
      { name: "Triagem do banco de demandas", who: "Operações e Secretaria", how: "15 min, por mensagem" },
    ],
  },
  {
    cadence: "Quinzenal",
    items: [{ name: "Encontro de pilar", who: "Coordenador e membros do pilar", how: "1 h, presencial ou híbrido" }],
  },
  {
    cadence: "Mensal",
    items: [
      { name: "Conselho", who: "Administrador, coordenadores e núcleos", how: "1 h 30, presencial" },
      { name: "Conversa individual", who: "Cada membro com seu coordenador ou com a Acolhida", how: "30 min, presencial" },
      { name: "Prestação de contas", who: "Gestão e Transparência", how: "data fixa, uma página" },
    ],
  },
  {
    cadence: "Trimestral",
    items: [
      { name: "Encontro geral", who: "Todos", how: "missa, formação e confraternização" },
      { name: "Revisão de papéis e anéis", who: "Conselho", how: "quem sobe, quem descansa" },
    ],
  },
  {
    cadence: "Semestral",
    items: [{ name: "Formularium curto", who: "Todos", how: "5 perguntas e revisão do desenho" }],
  },
];

export const ROADMAP: { window: string; title: string; goal: string; steps: string[] }[] = [
  {
    window: "Dias 1 a 30",
    title: "Desenhar e combinar",
    goal: "Ninguém é surpreendido por um organograma.",
    steps: [
      "Validar o desenho com o Administrador Apostólico.",
      `Conversar um a um com os ${leadershipPool.length} do grupo de liderança e confirmar os ${org.hybrid.seats} papéis.`,
      "Apresentar os quatro pilares mantendo o nome de cada frente.",
      "Criar o canal de avisos e combinar convocação pelo privado.",
      "Abrir o banco de demandas com as cinco primeiras.",
    ],
  },
  {
    window: "Dias 31 a 60",
    title: "Pôr para rodar",
    goal: "O ritmo aparece antes da estrutura.",
    steps: [
      "Primeiro conselho mensal, com ata de uma página.",
      "Primeira prestação de contas do donativo em data fixa, com um segundo nome em formação na Gestão.",
      "Pauta editorial semanal com um nome por pilar.",
      "Escala de conversas individuais: cada coordenador acompanha cerca de cinco pessoas.",
      "Trilha curta de capacitação digital conduzida por quem tem nota alta.",
    ],
  },
  {
    window: "Dias 61 a 90",
    title: "Ajustar",
    goal: "A estrutura serve as pessoas, não o contrário.",
    steps: [
      "Revisar com cada membro o anel em que está.",
      "Retrospectiva do conselho: o que travou e o que sobrou.",
      "Frentes sem massa crítica viram projetos sazonais do pilar.",
      "Formularium curto para medir o que mudou.",
    ],
  },
];

export const REFERENCES = [
  "Pio XI, Quadragesimo Anno (1931), n. 79, e Compêndio da Doutrina Social da Igreja, nn. 185 a 188: o princípio de subsidiariedade.",
  "Henry Mintzberg, The Structuring of Organizations (1979): estrutura simples, divisional e adhocracia.",
  "Jay Galbraith, Designing Organizations (1995): o Star Model e a organização matricial.",
  "Henrik Kniberg e Anders Ivarsson, Scaling Agile @ Spotify (2012): squads, chapters e guilds.",
  "Gerard Endenburg, Sociocracy (1998), e Bockelbrink, Priest e David, Sociocracy 3.0: círculos e elo duplo.",
  "Stanley McChrystal, Team of Teams (2015): times pequenos com consciência compartilhada.",
  "Frederic Laloux, Reinventing Organizations (2014): propósito, autogestão e inteireza.",
  "Nancy Macduff, Societal changes and the rise of the episodic volunteer (2005), e Hustinx e Lammertyn, Collective and reflexive styles of volunteering (2003).",
];
