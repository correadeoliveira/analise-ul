import { meta, people } from "@/lib/dataset";
import { sharedSlots } from "@/lib/needs";
import { themesOf } from "@/lib/themes";
import { slotCount } from "@/lib/tiers";
import type { Person } from "@/lib/types";

const score = (p: Person, id: string) => p.skills[id] ?? 0;
const byName = (a: Person, b: Person) => a.name.localeCompare(b.name, "pt-BR");

// ------------------------------------------------------------------
// Para quem falamos
// ------------------------------------------------------------------

export const CONTENT_FRONTS = [
  "carlo-acutis",
  "digital",
  "hugo-ricci",
  "pro-vida",
  "tradicao-acao",
  "foucauld",
  "montfort",
  "espirito-familia",
  "profeta-elias",
];

export const FRONT_TOPIC: Record<string, string> = {
  "carlo-acutis": "Catequese e vida sacramental",
  digital: "Evangelização nas redes",
  "hugo-ricci": "Fé, razão e cultura",
  "pro-vida": "Defesa da vida",
  "tradicao-acao": "Doutrina, liturgia e tradição",
  foucauld: "Caridade e testemunho",
  montfort: "Consagração e espiritualidade mariana",
  "espirito-familia": "Família e casamento",
  "profeta-elias": "Bíblia e diálogo com evangélicos",
};

const ALL_PUBLICS = "Todos";

export function publicCounts(list: Person[] = people) {
  const map = new Map<string, Person[]>();
  for (const p of list) {
    for (const pub of p.publicos) {
      if (pub === ALL_PUBLICS) continue;
      map.set(pub, [...(map.get(pub) ?? []), p]);
    }
  }
  return [...map.entries()]
    .map(([label, members]) => ({ label, people: members.sort(byName), n: members.length }))
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "pt-BR"));
}

export type MatrixCell = {
  publico: string;
  front: string;
  people: Person[];
  n: number;
  /** Quantas vezes mais do que o esperado se público e frente fossem independentes. */
  lift: number;
};

export function publicFrontMatrix(list: Person[] = people) {
  const publics = publicCounts(list);
  const fronts = CONTENT_FRONTS.map((id) => ({
    id,
    n: list.filter((p) => p.frentes.includes(id)).length,
  })).filter((f) => f.n > 0);
  const total = Math.max(1, list.length);
  const cells: MatrixCell[][] = publics.map((pub) =>
    fronts.map((front) => {
      const members = pub.people.filter((p) => p.frentes.includes(front.id));
      const expected = (pub.n * front.n) / total;
      return {
        publico: pub.label,
        front: front.id,
        people: members,
        n: members.length,
        lift: expected === 0 ? 0 : members.length / expected,
      };
    }),
  );
  return { publics, fronts, cells };
}

export type EditorialLine = {
  id: string;
  publico: string;
  front: string;
  topic: string;
  people: Person[];
  lift: number;
  voices: Person[];
  writers: Person[];
};

/**
 * Linhas editoriais: os pares público e frente com mais gente e afinidade
 * acima do acaso, sem repetir frente nem público.
 */
function buildEditorialLines(max = 5): EditorialLine[] {
  const { cells } = publicFrontMatrix();
  const weight = (c: MatrixCell) => c.n * Math.sqrt(Math.min(c.lift, 2.5));
  const ranked = cells
    .flat()
    .filter((c) => c.n >= 4)
    .sort((a, b) => weight(b) - weight(a));
  const usedFronts = new Set<string>();
  const usedPublics = new Set<string>();
  const out: EditorialLine[] = [];
  for (const cell of ranked) {
    if (out.length >= max) break;
    if (usedFronts.has(cell.front) || usedPublics.has(cell.publico)) continue;
    usedFronts.add(cell.front);
    usedPublics.add(cell.publico);
    const voiceScore = (p: Person) => Math.max(score(p, "cameras"), score(p, "oratoria"));
    const writeScore = (p: Person) => Math.max(score(p, "redacao"), score(p, "roteiro"));
    out.push({
      id: `${cell.front}-${cell.publico}`,
      publico: cell.publico,
      front: cell.front,
      topic: FRONT_TOPIC[cell.front] ?? cell.front,
      people: [...cell.people].sort(byName),
      lift: cell.lift,
      voices: cell.people.filter((p) => voiceScore(p) >= 4).sort((a, b) => voiceScore(b) - voiceScore(a)),
      writers: cell.people.filter((p) => writeScore(p) >= 4).sort((a, b) => writeScore(b) - writeScore(a)),
    });
  }
  return out;
}

export const editorialLines = buildEditorialLines();

// ------------------------------------------------------------------
// Quem produz
// ------------------------------------------------------------------

export type StageId =
  | "pauta"
  | "roteiro"
  | "apresentacao"
  | "captacao"
  | "edicao"
  | "design"
  | "publicacao";

export type Stage = { id: StageId; label: string; skills: string[] };

export const STAGES: Stage[] = [
  { id: "pauta", label: "Pauta e pesquisa", skills: ["pesquisa", "analise"] },
  { id: "roteiro", label: "Roteiro e texto", skills: ["roteiro", "redacao", "persuasiva"] },
  { id: "apresentacao", label: "Apresentação", skills: ["cameras", "oratoria"] },
  { id: "captacao", label: "Foto e filmagem", skills: ["foto"] },
  { id: "edicao", label: "Edição de vídeo", skills: ["edicao"] },
  { id: "design", label: "Design", skills: ["design"] },
  { id: "publicacao", label: "Publicação e redes", skills: ["redes"] },
];

export function stageLevel(p: Person, stage: Stage): number {
  return Math.max(0, ...stage.skills.map((s) => score(p, s)));
}

export type StageRow = Stage & { strong: Person[]; medium: Person[] };

export function stageRows(list: Person[] = people): StageRow[] {
  return STAGES.map((stage) => ({
    ...stage,
    strong: list.filter((p) => stageLevel(p, stage) >= 4).sort(byName),
    medium: list.filter((p) => stageLevel(p, stage) === 3).sort(byName),
  }));
}

/** Etapa com menos gente de nota alta. */
export function bottleneck(rows: StageRow[]): StageRow {
  return [...rows].sort((a, b) => a.strong.length - b.strong.length)[0];
}

export const producers = people.filter((p) => STAGES.some((s) => stageLevel(p, s) >= 4));

// ------------------------------------------------------------------
// Capacidade semanal
// ------------------------------------------------------------------

export type Format = {
  id: string;
  label: string;
  hours: Partial<Record<StageId, number>>;
};

/** Horas por peça em cada etapa. Premissas de partida, ajustáveis na conversa. */
export const FORMATS: Format[] = [
  { id: "carrossel", label: "Carrossel", hours: { pauta: 0.5, roteiro: 1, design: 2, publicacao: 0.5 } },
  {
    id: "video-curto",
    label: "Vídeo curto",
    hours: { pauta: 0.5, roteiro: 1, apresentacao: 0.5, captacao: 1, edicao: 2.5, publicacao: 0.5 },
  },
  { id: "artigo", label: "Artigo", hours: { pauta: 1, roteiro: 3, design: 0.5, publicacao: 0.5 } },
  {
    id: "video-longo",
    label: "Vídeo longo ou aula",
    hours: {
      pauta: 1.5,
      roteiro: 2,
      apresentacao: 1.5,
      captacao: 1.5,
      edicao: 5,
      design: 0.5,
      publicacao: 0.5,
    },
  },
];

export const DEFAULT_MIX: Record<string, number> = {
  carrossel: 1,
  "video-curto": 1,
  artigo: 1,
  "video-longo": 0,
};

/** Horas de conteúdo que cada faixa livre rende, no cenário de partida. */
export const DEFAULT_HOURS_PER_SLOT = 1;

export type CapacityInput = {
  mix: Record<string, number>;
  hoursPerSlot: number;
  includeMedium: boolean;
};

export type StageLoad = { stage: Stage; available: number; needed: number };

/**
 * Cada pessoa divide suas horas igualmente entre as etapas em que tem nota 4
 * ou 5 (e, se incluídas, nota 3 com metade do rendimento).
 */
export function stageLoads(input: CapacityInput, list: Person[] = people): StageLoad[] {
  const available = new Map<StageId, number>(STAGES.map((s) => [s.id, 0]));
  for (const p of list) {
    const strong = STAGES.filter((s) => stageLevel(p, s) >= 4);
    const medium = input.includeMedium ? STAGES.filter((s) => stageLevel(p, s) === 3) : [];
    const k = strong.length + medium.length;
    if (k === 0) continue;
    const hours = slotCount(p) * input.hoursPerSlot;
    for (const s of strong) available.set(s.id, (available.get(s.id) ?? 0) + hours / k);
    for (const s of medium) available.set(s.id, (available.get(s.id) ?? 0) + (hours / k) * 0.5);
  }
  return STAGES.map((stage) => ({
    stage,
    available: available.get(stage.id) ?? 0,
    needed: FORMATS.reduce((sum, f) => sum + (input.mix[f.id] ?? 0) * (f.hours[stage.id] ?? 0), 0),
  }));
}

export function piecesPerWeek(mix: Record<string, number>): number {
  return Object.values(mix).reduce((a, b) => a + b, 0);
}

// ------------------------------------------------------------------
// Quem forma e quem aprende
// ------------------------------------------------------------------

export const DIGITAL_STAGE_SKILLS = ["roteiro", "design", "foto", "edicao", "redes"];

const strongDigital = (p: Person) => DIGITAL_STAGE_SKILLS.some((s) => score(p, s) >= 4);

export const learners = people.filter((p) => p.frentes.includes("digital") && !strongDigital(p)).sort(byName);

export const trainers = people
  .filter(
    (p) =>
      strongDigital(p) &&
      (themesOf(p, "conteudoSemanal").includes("capacitacao") ||
        themesOf(p, "dons").includes("digital") ||
        themesOf(p, "dons").includes("ensinar") ||
        themesOf(p, "contribuir").includes("formar")),
  )
  .sort(byName);

/** Têm nota alta em digital, mas não se ofereceram para capacitar. */
export const latentTrainers = people
  .filter((p) => strongDigital(p) && !trainers.includes(p))
  .sort(byName);

export const volunteers = people
  .filter(
    (p) =>
      themesOf(p, "conteudoSemanal").includes("oferece") || themesOf(p, "contribuir").includes("conteudo"),
  )
  .sort(byName);

export type TrainingPair = { learner: Person; trainer: Person; skill: string; shared: number };

function bestDigitalSkill(p: Person): string {
  return [...DIGITAL_STAGE_SKILLS].sort((a, b) => score(p, b) - score(p, a))[0];
}

function buildTrainingPairs(): TrainingPair[] {
  const load = new Map<string, number>();
  const pool = trainers.length > 0 ? trainers : latentTrainers;
  const cap = Math.max(2, Math.ceil(learners.length / Math.max(1, pool.length)));
  const out: TrainingPair[] = [];
  for (const learner of learners) {
    const skill = bestDigitalSkill(learner);
    const trainer = pool
      .filter((t) => t.id !== learner.id && (load.get(t.id) ?? 0) < cap)
      .sort(
        (a, b) =>
          score(b, skill) - score(a, skill) ||
          sharedSlots(learner, b) - sharedSlots(learner, a) ||
          byName(a, b),
      )[0];
    if (!trainer) continue;
    load.set(trainer.id, (load.get(trainer.id) ?? 0) + 1);
    out.push({ learner, trainer, skill, shared: sharedSlots(learner, trainer) });
  }
  return out;
}

export const trainingPairs = buildTrainingPairs();

// ------------------------------------------------------------------
// Semana editorial
// ------------------------------------------------------------------

const FRONT_FORMAT: Record<string, string> = {
  "carlo-acutis": "video-curto",
  digital: "carrossel",
  "hugo-ricci": "artigo",
  "pro-vida": "carrossel",
  "tradicao-acao": "artigo",
  foucauld: "video-curto",
  montfort: "carrossel",
  "espirito-familia": "carrossel",
  "profeta-elias": "video-curto",
};

export type EditorialSlot = {
  day: string;
  line: EditorialLine;
  format: Format;
  free: number;
  voice: Person | null;
  writer: Person | null;
  finisher: Person | null;
};

function freeOn(day: string, list: Person[]): number {
  return list.filter((p) => (p.disponibilidade[day] ?? []).length > 0).length;
}

function buildWeek(): EditorialSlot[] {
  const days = [...meta.days].sort((a, b) => freeOn(b, producers) - freeOn(a, producers));
  const load = new Map<string, number>();
  const pick = (candidates: Person[], skillOf: (p: Person) => number): Person | null => {
    const sorted = candidates
      .filter((p) => skillOf(p) >= 4)
      .sort((a, b) => (load.get(a.id) ?? 0) - (load.get(b.id) ?? 0) || skillOf(b) - skillOf(a) || byName(a, b));
    const chosen = sorted[0] ?? null;
    if (chosen) load.set(chosen.id, (load.get(chosen.id) ?? 0) + 1);
    return chosen;
  };
  return editorialLines.map((line, i) => {
    const format = FORMATS.find((f) => f.id === (FRONT_FORMAT[line.front] ?? "carrossel")) as Format;
    const pool = line.people.length > 0 ? line.people : people;
    const needsVoice = (format.hours.apresentacao ?? 0) > 0;
    const finishSkill = (format.hours.edicao ?? 0) > 0 ? "edicao" : "design";
    const voice = needsVoice
      ? pick(pool, (p) => Math.max(score(p, "cameras"), score(p, "oratoria"))) ??
        pick(people, (p) => Math.max(score(p, "cameras"), score(p, "oratoria")))
      : null;
    const writer =
      pick(pool, (p) => Math.max(score(p, "redacao"), score(p, "roteiro"))) ??
      pick(people, (p) => Math.max(score(p, "redacao"), score(p, "roteiro")));
    const finisher = pick(people, (p) => score(p, finishSkill));
    const day = days[i % days.length];
    return { day, line, format, free: freeOn(day, producers), voice, writer, finisher };
  }).sort((a, b) => meta.days.indexOf(a.day) - meta.days.indexOf(b.day));
}

export const editorialWeek = buildWeek();
