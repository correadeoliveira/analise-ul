import { type Boosts, boostKey, interestScore, OPT_OUT, scarcityOrder, timeScore } from "@/lib/allocation";
import { people } from "@/lib/dataset";
import { offersToTeach, sharedSlots } from "@/lib/needs";
import { themesOf } from "@/lib/themes";
import { classify } from "@/lib/tiers";
import type { Person, SkillDef } from "@/lib/types";

/** Aprendizes por especialista, somando todas as funções. */
export const MENTOR_CAP = 3;
/** Funções em que a mesma pessoa pode ser mentorada ao mesmo tempo. */
export const MENTEE_CAP = 2;
/** Aprendizes por função, para espalhar os especialistas pelo grupo. */
export const PER_FUNCTION = 2;
export const DEFAULT_GAIN = 1;
export const MAX_GAIN = 2;

const nota = (p: Person, skillId: string) => p.skills[skillId] ?? 0;
const available = (p: Person) => p.situacaoFrentes !== OPT_OUT;

/** Ofereceu-se para ensinar, formar ou capacitar. */
export function willTeach(p: Person): boolean {
  return offersToTeach(p) || themesOf(p, "conteudoSemanal").includes("capacitacao");
}

export function isExpert(p: Person, skillId: string): boolean {
  return available(p) && nota(p, skillId) >= 4;
}

/** Mediano na função (nota 2 ou 3), com tempo alto ou médio e sem opt-out. */
export function isLearner(p: Person, skillId: string): boolean {
  const n = nota(p, skillId);
  return available(p) && n >= 2 && n <= 3 && classify(p).tempo !== "baixo";
}

export type MentorPair = {
  skill: SkillDef;
  mentor: Person;
  mentee: Person;
  shared: number;
  sameRegion: boolean;
  /** 1 com duas ou mais faixas livres em comum; 0,5 com uma. */
  convivencia: number;
  notaBase: number;
  notaMentor: number;
  quer: boolean;
};

function pairScore(mentor: Person, mentee: Person, skillId: string): number {
  return (
    Math.min(sharedSlots(mentor, mentee), 6) / 2 +
    (mentor.region === mentee.region ? 2 : 0) +
    (willTeach(mentor) ? 1.5 : 0) +
    (nota(mentor, skillId) - 4)
  );
}

/**
 * Pareamento guloso: as funções mais escassas escolhem primeiro. Em cada uma,
 * os aprendizes que querem a frente vêm antes; cada um recebe o especialista
 * com mais faixas em comum, da mesma região e que se ofereceu para ensinar.
 */
function buildPairs(): MentorPair[] {
  const mentorLoad = new Map<string, number>();
  const menteeLoad = new Map<string, number>();
  const out: MentorPair[] = [];

  for (const skill of scarcityOrder()) {
    const experts = people.filter((p) => isExpert(p, skill.id));
    const learners = people
      .filter((p) => isLearner(p, skill.id))
      .sort(
        (a, b) =>
          interestScore(b, skill.id) - interestScore(a, skill.id) ||
          nota(b, skill.id) - nota(a, skill.id) ||
          timeScore(b) - timeScore(a) ||
          a.name.localeCompare(b.name, "pt-BR"),
      );

    let placed = 0;
    for (const mentee of learners) {
      if (placed >= PER_FUNCTION) break;
      if ((menteeLoad.get(mentee.id) ?? 0) >= MENTEE_CAP) continue;
      const mentor = experts
        .filter(
          (m) =>
            m.id !== mentee.id &&
            (mentorLoad.get(m.id) ?? 0) < MENTOR_CAP &&
            sharedSlots(m, mentee) >= 1,
        )
        .sort(
          (a, b) =>
            pairScore(b, mentee, skill.id) - pairScore(a, mentee, skill.id) ||
            (mentorLoad.get(a.id) ?? 0) - (mentorLoad.get(b.id) ?? 0) ||
            a.name.localeCompare(b.name, "pt-BR"),
        )[0];
      if (!mentor) continue;
      mentorLoad.set(mentor.id, (mentorLoad.get(mentor.id) ?? 0) + 1);
      menteeLoad.set(mentee.id, (menteeLoad.get(mentee.id) ?? 0) + 1);
      const shared = sharedSlots(mentor, mentee);
      out.push({
        skill,
        mentor,
        mentee,
        shared,
        sameRegion: mentor.region === mentee.region,
        convivencia: shared >= 2 ? 1 : 0.5,
        notaBase: nota(mentee, skill.id),
        notaMentor: nota(mentor, skill.id),
        quer: interestScore(mentee, skill.id) === 1,
      });
      placed += 1;
    }
  }
  return out;
}

export const mentorPairs = buildPairs();

/** Nota com mentoria: sobe pelo ganho × convivência, sem passar a do especialista. */
export function effectiveNota(pair: MentorPair, gain: number): number {
  return Math.min(pair.notaBase + gain * pair.convivencia, pair.notaMentor);
}

export type Mentoring = {
  pairs: (MentorPair & { notaEfetiva: number })[];
  boosts: Boosts;
};

export function buildMentoring(gain: number = DEFAULT_GAIN): Mentoring {
  const pairs = mentorPairs.map((p) => ({ ...p, notaEfetiva: effectiveNota(p, gain) }));
  const boosts: Boosts = new Map(
    pairs.map((p) => [boostKey(p.mentee.id, p.skill.id), p.notaEfetiva]),
  );
  return { pairs, boosts };
}

export function mentorRoles(person: Person) {
  return {
    mentora: mentorPairs.filter((p) => p.mentor.id === person.id),
    aprende: mentorPairs.filter((p) => p.mentee.id === person.id),
  };
}

/** Têm nota 4 ou 5 em alguma função, disseram que querem ensinar e ficaram sem aprendiz. */
export const idleExperts: Person[] = people
  .filter(
    (p) =>
      available(p) &&
      willTeach(p) &&
      Object.values(p.skills).some((v) => (v ?? 0) >= 4) &&
      !mentorPairs.some((pair) => pair.mentor.id === p.id),
  )
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/** Medianos com tempo que não acharam especialista com agenda em comum. */
export function unmatchedLearners(skillId: string): Person[] {
  return people
    .filter((p) => isLearner(p, skillId))
    .filter((p) => !mentorPairs.some((pair) => pair.skill.id === skillId && pair.mentee.id === p.id));
}

export function formatNota(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}
