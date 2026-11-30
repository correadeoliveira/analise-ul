import { timeScore } from "@/lib/allocation";
import { meta, people, sortedPeople } from "@/lib/dataset";
import { cellOf } from "@/lib/preferences";
import type { Person, SkillDef } from "@/lib/types";

export const K_OPTIONS = [3, 4, 5, 6];
export const DEFAULT_MEMBER_K = 4;
export const DEFAULT_FUNCTION_K = 5;

function dist2(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
  return s;
}

function mean(vectors: number[][], dims: number): number[] {
  const out = new Array(dims).fill(0);
  for (const v of vectors) for (let i = 0; i < dims; i++) out[i] += v[i];
  return out.map((x) => x / Math.max(1, vectors.length));
}

/**
 * K-means sem sorteio: o primeiro centro é o vetor de maior norma e cada
 * centro seguinte é o vetor mais distante dos já escolhidos. Empates ficam
 * com o menor índice, então a entrada deve vir em ordem estável.
 */
export function kmeans(
  vectors: number[][],
  k: number,
  maxIter = 50,
): { assign: number[]; centroids: number[][] } {
  const n = vectors.length;
  const dims = vectors[0]?.length ?? 0;
  const kk = Math.max(1, Math.min(k, n));
  const norm = (v: number[]) => v.reduce((s, x) => s + x * x, 0);

  let first = 0;
  for (let i = 1; i < n; i++) if (norm(vectors[i]) > norm(vectors[first])) first = i;
  const centroids = [vectors[first]];
  while (centroids.length < kk) {
    let best = 0;
    let bestD = -1;
    for (let i = 0; i < n; i++) {
      const d = Math.min(...centroids.map((c) => dist2(vectors[i], c)));
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    centroids.push(vectors[best]);
  }

  let assign = new Array(n).fill(-1);
  for (let iter = 0; iter < maxIter; iter++) {
    const next = vectors.map((v) => {
      let c = 0;
      for (let j = 1; j < centroids.length; j++) {
        if (dist2(v, centroids[j]) < dist2(v, centroids[c])) c = j;
      }
      return c;
    });
    const changed = next.some((c, i) => c !== assign[i]);
    assign = next;
    for (let j = 0; j < centroids.length; j++) {
      const members = vectors.filter((_, i) => assign[i] === j);
      if (members.length) centroids[j] = mean(members, dims);
    }
    if (!changed) break;
  }
  return { assign, centroids };
}

// ------------------------------------------------------------------
// Membros
// ------------------------------------------------------------------

export const MEMBER_DIMS: { id: string; label: string }[] = [
  ...meta.skillGroups.map((g) => ({ id: g.id, label: g.label })),
  { id: "tempo", label: "Tempo" },
];

/** Afinidade média em cada grupo de funções, mais o tempo disponível. */
export function memberVector(person: Person): number[] {
  const groups = meta.skillGroups.map((g) => {
    const skills = meta.skills.filter((s) => s.group === g.id);
    const sum = skills.reduce((acc, s) => acc + cellOf(person, s.id).afinidade, 0);
    return skills.length ? sum / skills.length : 0;
  });
  return [...groups, timeScore(person)];
}

export type MemberCluster = {
  id: number;
  label: string;
  tempoLabel: string;
  people: Person[];
  centroid: number[];
};

const orderedPeople = sortedPeople(people);
const memberVectors = orderedPeople.map(memberVector);
const tempos = [...orderedPeople.map(timeScore)].sort((a, b) => a - b);
const T_LOW = tempos[Math.floor(tempos.length / 3)];
const T_HIGH = tempos[Math.floor((2 * tempos.length) / 3)];

function tempoLabel(t: number): string {
  if (t >= T_HIGH) return "muito tempo";
  if (t <= T_LOW) return "pouco tempo";
  return "tempo médio";
}

function memberLabel(centroid: number[]): string {
  const groups = meta.skillGroups
    .map((g, i) => ({ label: g.label, v: centroid[i] }))
    .sort((a, b) => b.v - a.v);
  if (groups[0].v < 0.35) return "Sem área forte";
  if (groups[1].v < groups[0].v * 0.8) return groups[0].label;
  return `${groups[0].label} + ${groups[1].label}`;
}

const memberCache = new Map<number, MemberCluster[]>();

export function clusterMembers(k: number = DEFAULT_MEMBER_K): MemberCluster[] {
  const cached = memberCache.get(k);
  if (cached) return cached;
  const { assign, centroids } = kmeans(memberVectors, k);
  const out = centroids
    .map((centroid, j) => ({
      id: j,
      label: memberLabel(centroid),
      tempoLabel: tempoLabel(centroid[centroid.length - 1]),
      people: orderedPeople.filter((_, i) => assign[i] === j),
      centroid,
    }))
    .filter((c) => c.people.length > 0)
    .sort((a, b) => b.people.length - a.people.length || a.label.localeCompare(b.label, "pt-BR"))
    .map((c, i) => ({ ...c, id: i }));
  memberCache.set(k, out);
  return out;
}

export function memberClusterOf(person: Person, k: number = DEFAULT_MEMBER_K): MemberCluster | null {
  return clusterMembers(k).find((c) => c.people.some((p) => p.id === person.id)) ?? null;
}

// ------------------------------------------------------------------
// Funções
// ------------------------------------------------------------------

export type FunctionCluster = {
  id: number;
  label: string;
  skills: SkillDef[];
  /** Quem tem mais afinidade, em média, com as funções da família. */
  people: Person[];
};

const skillVectors = meta.skills.map((s) => orderedPeople.map((p) => cellOf(p, s.id).afinidade));
const functionCache = new Map<number, FunctionCluster[]>();

function functionLabel(skills: SkillDef[]): string {
  const counts = meta.skillGroups
    .map((g) => ({ label: g.label, n: skills.filter((s) => s.group === g.id).length }))
    .filter((g) => g.n > 0)
    .sort((a, b) => b.n - a.n);
  return counts
    .slice(0, 2)
    .map((g) => g.label)
    .join(" + ");
}

export function clusterFunctions(k: number = DEFAULT_FUNCTION_K): FunctionCluster[] {
  const cached = functionCache.get(k);
  if (cached) return cached;
  const { assign } = kmeans(skillVectors, k);
  const groups = new Map<number, SkillDef[]>();
  meta.skills.forEach((s, i) => groups.set(assign[i], [...(groups.get(assign[i]) ?? []), s]));
  const out = [...groups.values()]
    .map((skills) => {
      const score = (p: Person) =>
        skills.reduce((acc, s) => acc + cellOf(p, s.id).afinidade, 0) / skills.length;
      return {
        id: 0,
        label: functionLabel(skills),
        skills,
        people: [...orderedPeople].sort((a, b) => score(b) - score(a)).slice(0, 4),
      };
    })
    .sort((a, b) => b.skills.length - a.skills.length || a.label.localeCompare(b.label, "pt-BR"))
    .map((c, i) => ({ ...c, id: i }));
  functionCache.set(k, out);
  return out;
}
