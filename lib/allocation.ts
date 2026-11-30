import { FRONT_SKILLS } from "@/lib/activities";
import { meta, people } from "@/lib/dataset";
import { COMPROMISSO_RANK, slotCount } from "@/lib/tiers";
import type { Person, SkillDef } from "@/lib/types";

export type Weights = { nota: number; interesse: number; tempo: number };

export const DEFAULT_WEIGHTS: Weights = { nota: 0.6, interesse: 0.2, tempo: 0.2 };

/** Máximo de funções em que a mesma pessoa pode ser titular. */
export const TITULAR_CAP = 2;
export const RESERVAS = 2;
const MIN_NOTA_TITULAR = 3;

export const OPT_OUT = "Não pretendo assumir uma frente neste momento.";
const MAX_RANK = Math.max(...Object.values(COMPROMISSO_RANK));
const MAX_SLOTS = Math.max(1, ...people.map(slotCount));

export type Coverage = "coberta" | "fragil" | "lacuna";

export const COVERAGE_LABEL: Record<Coverage, string> = {
  coberta: "Coberta",
  fragil: "Frágil",
  lacuna: "Lacuna",
};

/** Nota efetiva por "pessoa:função", quando há mentoria. */
export type Boosts = Map<string, number>;

export function boostKey(personId: string, skillId: string): string {
  return `${personId}:${skillId}`;
}

export type Candidate = {
  person: Person;
  /** Nota usada no índice: a autoavaliação ou a efetiva com mentoria. */
  nota: number;
  notaBase: number;
  mentorada: boolean;
  interesse: number;
  tempo: number;
  indice: number;
};

export type FunctionAllocation = {
  skill: SkillDef;
  fronts: string[];
  titular: Candidate | null;
  reservas: Candidate[];
  ranking: Candidate[];
  /** Pessoas com nota 4 ou 5 na autoavaliação. */
  fortes: number;
  /** Pessoas com nota efetiva 4 ou mais, contando a mentoria. Igual a `fortes` sem mentoria. */
  fortesComMentoria: number;
  coverage: Coverage;
  /** Quem marcou uma frente que usa a função mas ainda tem nota 2 ou 3. */
  formar: Person[];
};

export type Allocation = {
  functions: FunctionAllocation[];
  byPerson: Record<string, { titular: string[]; reserva: string[] }>;
};

export function frontsUsingSkill(skillId: string): string[] {
  return Object.entries(FRONT_SKILLS)
    .filter(([, skills]) => skills.includes(skillId))
    .map(([front]) => front);
}

export function interestScore(person: Person, skillId: string): number {
  const fronts = frontsUsingSkill(skillId);
  if (person.frentes.some((f) => fronts.includes(f))) return 1;
  if (person.frentes.includes("orientar")) return 0.5;
  return 0;
}

export function timeScore(person: Person): number {
  const slots = slotCount(person) / MAX_SLOTS;
  const rank = person.compromisso ? COMPROMISSO_RANK[person.compromisso] : undefined;
  const commitment = rank === undefined ? 0 : 1 - rank / MAX_RANK;
  return 0.6 * slots + 0.4 * commitment;
}

export function candidate(
  person: Person,
  skillId: string,
  w: Weights,
  boosts?: Boosts,
): Candidate {
  const notaBase = person.skills[skillId] ?? 0;
  const boosted = boosts?.get(boostKey(person.id, skillId));
  const nota = boosted !== undefined && boosted > notaBase ? boosted : notaBase;
  const notaNorm = nota > 0 ? (nota - 1) / 4 : 0;
  const interesse = interestScore(person, skillId);
  const tempo = timeScore(person);
  const total = w.nota + w.interesse + w.tempo || 1;
  const indice =
    (w.nota * notaNorm + w.interesse * interesse + w.tempo * tempo) / total;
  return { person, nota, notaBase, mentorada: nota > notaBase, interesse, tempo, indice };
}

export function rankFor(
  skillId: string,
  w: Weights,
  list: Person[] = people,
  boosts?: Boosts,
): Candidate[] {
  return list
    .map((p) => candidate(p, skillId, w, boosts))
    .sort(
      (a, b) =>
        b.indice - a.indice ||
        b.nota - a.nota ||
        a.person.name.localeCompare(b.person.name, "pt-BR"),
    );
}

/** Abaixo disso a função depende de poucas pessoas e é tratada como frágil. */
export const MIN_FORTES = 3;

function coverageOf(titular: Candidate | null, fortes: number): Coverage {
  if (!titular) return "lacuna";
  return titular.nota >= 4 && fortes >= MIN_FORTES ? "coberta" : "fragil";
}

/** Funções da mais escassa (menos pessoas com nota 4 ou 5) para a mais fácil. */
export function scarcityOrder(): SkillDef[] {
  const strong = (id: string) => people.filter((p) => (p.skills[id] ?? 0) >= 4).length;
  const ok = (id: string) =>
    people.filter((p) => (p.skills[id] ?? 0) >= MIN_NOTA_TITULAR).length;
  return [...meta.skills].sort(
    (a, b) => strong(a.id) - strong(b.id) || ok(a.id) - ok(b.id),
  );
}

/**
 * Atribuição gulosa: as funções mais escassas (menos pessoas com nota 4 ou 5)
 * escolhem primeiro, para que ninguém raro seja gasto numa função fácil.
 * Com `boosts`, quem recebe mentoria entra com a nota efetiva.
 */
export function allocate(w: Weights = DEFAULT_WEIGHTS, boosts?: Boosts): Allocation {
  const order = scarcityOrder();

  const load = new Map<string, number>();
  const byPerson: Allocation["byPerson"] = Object.fromEntries(
    people.map((p) => [p.id, { titular: [], reserva: [] }]),
  );
  const result = new Map<string, FunctionAllocation>();

  for (const skill of order) {
    const ranking = rankFor(skill.id, w, people, boosts);
    const eligible = ranking.filter((c) => c.nota >= MIN_NOTA_TITULAR);
    const titular =
      eligible.find(
        (c) =>
          c.person.situacaoFrentes !== OPT_OUT &&
          (load.get(c.person.id) ?? 0) < TITULAR_CAP,
      ) ?? null;
    if (titular) {
      load.set(titular.person.id, (load.get(titular.person.id) ?? 0) + 1);
      byPerson[titular.person.id].titular.push(skill.id);
    }
    const reservas = eligible
      .filter((c) => c.person.id !== titular?.person.id)
      .slice(0, RESERVAS);
    for (const r of reservas) byPerson[r.person.id].reserva.push(skill.id);

    const fronts = frontsUsingSkill(skill.id);
    const fortes = ranking.filter((c) => c.notaBase >= 4).length;
    const fortesComMentoria = ranking.filter((c) => c.nota >= 4).length;
    result.set(skill.id, {
      skill,
      fronts,
      titular,
      reservas,
      ranking,
      fortes,
      fortesComMentoria,
      coverage: coverageOf(titular, fortesComMentoria),
      formar: ranking
        .filter((c) => c.interesse === 1 && c.notaBase >= 2 && c.notaBase <= 3)
        .map((c) => c.person),
    });
  }

  return {
    functions: meta.skills.map((s) => result.get(s.id) as FunctionAllocation),
    byPerson,
  };
}

/** As funções em que a pessoa tem maior índice, independentemente da atribuição. */
export function bestFunctions(person: Person, w: Weights = DEFAULT_WEIGHTS, n = 3) {
  return meta.skills
    .map((skill) => ({ skill, ...candidate(person, skill.id, w) }))
    .sort((a, b) => b.indice - a.indice || b.nota - a.nota)
    .slice(0, n);
}

export function formatIndex(value: number): string {
  return String(Math.round(value * 100));
}
