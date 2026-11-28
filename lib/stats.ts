import type { Person } from "@/lib/types";
import { meta } from "@/lib/dataset";

export type CountRow = { key: string; label: string; n: number };

export function countBy(
  people: Person[],
  pick: (p: Person) => string | null | undefined,
): CountRow[] {
  const map = new Map<string, number>();
  for (const p of people) {
    const key = pick(p);
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([key, n]) => ({ key, label: key, n }))
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "pt-BR"));
}

export function countMulti(
  people: Person[],
  pick: (p: Person) => string[],
  order?: string[],
): CountRow[] {
  const map = new Map<string, number>();
  for (const p of people) {
    for (const key of pick(p)) map.set(key, (map.get(key) ?? 0) + 1);
  }
  const keys = order ?? [...map.keys()];
  return keys
    .map((key) => ({ key, label: key, n: map.get(key) ?? 0 }))
    .filter((row) => row.n > 0)
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "pt-BR"));
}

export function countFronts(people: Person[]): CountRow[] {
  const map = new Map<string, number>();
  for (const p of people) {
    for (const id of p.frentes) {
      map.set(id, (map.get(id) ?? 0) + 1);
    }
  }
  return meta.fronts
    .map((front) => ({
      key: front.id,
      label: front.label,
      n: map.get(front.id) ?? 0,
    }))
    .filter((row) => row.n > 0)
    .sort((a, b) => b.n - a.n);
}

export function countMotivations(people: Person[]): CountRow[] {
  const map = new Map<string, number>();
  for (const p of people) {
    for (const m of p.motivacoes) {
      map.set(m, (map.get(m) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([key, n]) => ({ key, label: key, n }))
    .sort((a, b) => b.n - a.n);
}

export function skillMeans(people: Person[]) {
  return meta.skills.map((skill) => {
    const values = people
      .map((p) => p.skills[skill.id])
      .filter((v): v is number => typeof v === "number");
    const mean =
      values.length === 0
        ? 0
        : values.reduce((s, v) => s + v, 0) / values.length;
    const high = values.filter((v) => v >= 4).length;
    const low = values.filter((v) => v <= 2).length;
    return { ...skill, mean, high, low };
  });
}

export function weekCounts(people: Person[]) {
  return meta.days.map((day) =>
    meta.periods.map((period) => ({
      day,
      period,
      n: people.filter((p) => (p.disponibilidade[day] ?? []).includes(period))
        .length,
    })),
  );
}

export function figures(people: Person[], total: number) {
  const varia = people.filter((p) =>
    (p.compromisso ?? "").startsWith("Minha disponibilidade varia"),
  ).length;
  const dmRegular = people.filter(
    (p) => p.dmSituacao === "Contribuo regularmente.",
  ).length;
  const digital = people.filter((p) => p.frentes.includes("digital")).length;
  const edicao = people.filter((p) => (p.skills.edicao ?? 0) >= 4).length;
  const redes = people.filter((p) => (p.skills.redes ?? 0) >= 4).length;
  return { n: people.length, total, varia, dmRegular, digital, edicao, redes };
}
