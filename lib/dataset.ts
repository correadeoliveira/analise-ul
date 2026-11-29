import raw from "@/data/formularium.json";
import type { Dataset, Filters, Person } from "@/lib/types";

export const dataset = raw as Dataset;
export const { meta, people } = dataset;

export const EMPTY_FILTERS: Filters = {
  q: "",
  formacao: null,
  compromisso: null,
  situacao: null,
  donativo: null,
  distintivo: null,
  frente: null,
  dia: null,
  periodo: null,
  skill: null,
  pessoa: null,
  tempo: null,
  qualidade: null,
  tema: null,
  perfil: null,
  pedido: null,
  regiao: null,
};

export function regionLabel(id: string): string {
  return meta.regions.find((r) => r.id === id)?.label ?? id;
}

export function frontById(id: string) {
  return meta.fronts.find((f) => f.id === id);
}

export function skillById(id: string) {
  return meta.skills.find((s) => s.id === id);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function personHue(index: number): number {
  return Math.round((index * 137.508) % 360);
}

export function sortedPeople(list: Person[]): Person[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
