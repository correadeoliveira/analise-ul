import { FRONT_SKILLS } from "@/lib/activities";
import { interestScore, OPT_OUT } from "@/lib/allocation";
import { meta, people } from "@/lib/dataset";
import type { FrontDef, Person, SkillDef } from "@/lib/types";

/**
 * Preferência e preterência cruzam aptidão (a nota que a pessoa se deu) com
 * vontade (se marcou alguma frente que usa a função).
 */
export type PrefCategory = "preferida" | "desenvolver" | "latente" | "neutra" | "preterida";

export const PREF_ORDER: PrefCategory[] = [
  "preferida",
  "desenvolver",
  "latente",
  "neutra",
  "preterida",
];

export const PREF_LABEL: Record<PrefCategory, string> = {
  preferida: "Preferida",
  desenvolver: "Quer desenvolver",
  latente: "Latente",
  neutra: "Neutra",
  preterida: "Preterida",
};

export const PREF_DETAIL: Record<PrefCategory, string> = {
  preferida: "Quer a frente e tem nota 4 ou 5.",
  desenvolver: "Quer a frente, mas a nota ainda vai de 1 a 3.",
  latente: "Tem nota 4 ou 5, mas não marcou frente que usa a função.",
  neutra: "Nota 3 sem interesse declarado, pediu orientação ou não respondeu.",
  preterida: "Não marcou a frente e tem nota 1 ou 2.",
};

export type PrefCell = {
  nota: number;
  interesse: number;
  /** 0,6 × nota normalizada + 0,4 × interesse, de 0 a 1. */
  afinidade: number;
  category: PrefCategory;
};

export function categoryOf(nota: number, interesse: number): PrefCategory {
  const level = Math.round(nota);
  if (interesse === 1) return level >= 4 ? "preferida" : "desenvolver";
  if (level >= 4) return "latente";
  if (interesse === 0 && level >= 1 && level <= 2) return "preterida";
  return "neutra";
}

export function affinity(nota: number, interesse: number): number {
  const notaNorm = nota > 0 ? (nota - 1) / 4 : 0;
  return 0.6 * notaNorm + 0.4 * interesse;
}

export function cellOf(person: Person, skillId: string): PrefCell {
  const nota = person.skills[skillId] ?? 0;
  const interesse = interestScore(person, skillId);
  return { nota, interesse, afinidade: affinity(nota, interesse), category: categoryOf(nota, interesse) };
}

/** Frentes que têm funções associadas (a frente "orientar" fica de fora). */
export const SKILLED_FRONTS: FrontDef[] = meta.fronts.filter(
  (f) => (FRONT_SKILLS[f.id] ?? []).length > 0,
);

/** Na frente, a nota é a média das funções que ela usa e o interesse é tê-la marcado. */
export function frontCell(person: Person, frontId: string): PrefCell {
  const notas = (FRONT_SKILLS[frontId] ?? [])
    .map((s) => person.skills[s])
    .filter((v): v is number => typeof v === "number" && v > 0);
  const nota = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : 0;
  const interesse = person.frentes.includes(frontId) ? 1 : 0;
  return { nota, interesse, afinidade: affinity(nota, interesse), category: categoryOf(nota, interesse) };
}

export type PrefProfile = {
  person: Person;
  optOut: boolean;
  byCategory: Record<PrefCategory, { skill: SkillDef; cell: PrefCell }[]>;
};

export function profileOf(person: Person): PrefProfile {
  const byCategory = Object.fromEntries(PREF_ORDER.map((c) => [c, []])) as unknown as PrefProfile["byCategory"];
  for (const skill of meta.skills) {
    const cell = cellOf(person, skill.id);
    byCategory[cell.category].push({ skill, cell });
  }
  for (const c of PREF_ORDER) {
    byCategory[c].sort((a, b) =>
      c === "preterida"
        ? a.cell.afinidade - b.cell.afinidade
        : b.cell.afinidade - a.cell.afinidade,
    );
  }
  return { person, optOut: person.situacaoFrentes === OPT_OUT, byCategory };
}

/** Quantas pessoas caem em cada categoria numa função. */
export function skillPrefCounts(skillId: string, list: Person[] = people): Record<PrefCategory, number> {
  const out = Object.fromEntries(PREF_ORDER.map((c) => [c, 0])) as Record<PrefCategory, number>;
  for (const p of list) out[cellOf(p, skillId).category] += 1;
  return out;
}

export function frontPrefCounts(frontId: string, list: Person[] = people): Record<PrefCategory, number> {
  const out = Object.fromEntries(PREF_ORDER.map((c) => [c, 0])) as Record<PrefCategory, number>;
  for (const p of list) out[frontCell(p, frontId).category] += 1;
  return out;
}
