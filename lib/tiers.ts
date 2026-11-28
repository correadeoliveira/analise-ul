import { FRONT_SKILLS } from "@/lib/activities";
import { meta, people } from "@/lib/dataset";
import type { Person } from "@/lib/types";

export type TierId = "alto" | "medio" | "baixo";

export const TIER_IDS: TierId[] = ["alto", "medio", "baixo"];

export const TIER_LABEL: Record<TierId, string> = {
  alto: "Alto",
  medio: "Médio",
  baixo: "Baixo",
};

export const COMPROMISSO_RANK: Record<string, number> = {
  "Compromisso semanal": 0,
  "Responsabilidade contínua": 1,
  "Compromisso quinzenal": 2,
  "Coordenação de uma atividade ou projeto": 3,
  "Tarefas pontuais": 4,
  "Minha disponibilidade varia; prefiro receber demandas conforme possível": 5,
  "Uma ação mensal": 6,
};

export type PersonClass = {
  tempo: TierId;
  qualidade: TierId;
  tempoSlots: number;
  qualidadeMedia: number;
  frentePrincipal: string;
};

export function slotCount(person: Person): number {
  return Object.values(person.disponibilidade).reduce(
    (n, slots) => n + slots.length,
    0,
  );
}

export function qualityMean(person: Person): number {
  const values = Object.values(person.skills).filter(
    (v): v is number => typeof v === "number",
  );
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function compromissoRank(value: string | null): number {
  if (!value) return 99;
  return COMPROMISSO_RANK[value] ?? 99;
}

function splitTiers(rankedHighToLow: Person[]): Map<string, TierId> {
  const n = rankedHighToLow.length;
  const nAlto = Math.ceil(n / 3);
  const nMedio = Math.ceil((n - nAlto) / 2);
  const map = new Map<string, TierId>();
  rankedHighToLow.forEach((person, i) => {
    const tier: TierId =
      i < nAlto ? "alto" : i < nAlto + nMedio ? "medio" : "baixo";
    map.set(person.id, tier);
  });
  return map;
}

function primaryFrontId(person: Person): string {
  const candidates = person.frentes.filter((id) => id !== "orientar");
  if (candidates.length === 0) return "orientar";

  let bestId = candidates[0];
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const front of meta.fronts) {
    if (!candidates.includes(front.id)) continue;
    const skills = FRONT_SKILLS[front.id] ?? [];
    const values = skills
      .map((skill) => person.skills[skill])
      .filter((v): v is number => typeof v === "number");
    const mean =
      values.length === 0
        ? 0
        : values.reduce((sum, value) => sum + value, 0) / values.length;
    if (mean > bestScore) {
      bestScore = mean;
      bestId = front.id;
    }
  }
  return bestId;
}

function buildClassifications(): Record<string, PersonClass> {
  const byTime = [...people].sort((a, b) => {
    const slots = slotCount(b) - slotCount(a);
    if (slots !== 0) return slots;
    const rank = compromissoRank(a.compromisso) - compromissoRank(b.compromisso);
    if (rank !== 0) return rank;
    return a.name.localeCompare(b.name, "pt-BR");
  });
  const byQuality = [...people].sort((a, b) => {
    const delta = qualityMean(b) - qualityMean(a);
    if (delta !== 0) return delta;
    return a.name.localeCompare(b.name, "pt-BR");
  });
  const tempoMap = splitTiers(byTime);
  const qualidadeMap = splitTiers(byQuality);
  const out: Record<string, PersonClass> = {};
  for (const person of people) {
    out[person.id] = {
      tempo: tempoMap.get(person.id) ?? "medio",
      qualidade: qualidadeMap.get(person.id) ?? "medio",
      tempoSlots: slotCount(person),
      qualidadeMedia: qualityMean(person),
      frentePrincipal: primaryFrontId(person),
    };
  }
  return out;
}

export const classifications = buildClassifications();

export function classify(person: Person): PersonClass {
  return (
    classifications[person.id] ?? {
      tempo: "medio",
      qualidade: "medio",
      tempoSlots: slotCount(person),
      qualidadeMedia: qualityMean(person),
      frentePrincipal: primaryFrontId(person),
    }
  );
}
