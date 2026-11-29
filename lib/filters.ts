import type { Filters, Person } from "@/lib/types";
import { EMPTY_FILTERS } from "@/lib/dataset";
import { segmentOf } from "@/lib/segments";
import { hasTheme } from "@/lib/themes";
import { classify } from "@/lib/tiers";

export function filtersFromSearch(params: URLSearchParams): Filters {
  const get = (key: string) => {
    const v = params.get(key);
    return v && v.length > 0 ? v : null;
  };
  return {
    q: params.get("q") ?? "",
    formacao: get("formacao"),
    compromisso: get("compromisso"),
    situacao: get("situacao"),
    donativo: get("donativo"),
    distintivo: get("distintivo"),
    frente: get("frente"),
    dia: get("dia"),
    periodo: get("periodo"),
    skill: get("skill"),
    pessoa: get("pessoa"),
    tempo: get("tempo"),
    qualidade: get("qualidade"),
    tema: get("tema"),
    perfil: get("perfil"),
    pedido: get("pedido"),
    regiao: get("regiao"),
  };
}

export function searchFromFilters(filters: Filters): string {
  const p = new URLSearchParams();
  (Object.keys(EMPTY_FILTERS) as (keyof Filters)[]).forEach((key) => {
    const value = filters[key];
    if (value) p.set(key, value);
  });
  return p.toString();
}

export function applyFilters(people: Person[], f: Filters): Person[] {
  const q = f.q.trim().toLowerCase();
  return people.filter((p) => {
    if (q) {
      const hay = `${p.name} ${p.profissao ?? ""} ${p.ocupacao ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.formacao && p.formacao !== f.formacao) return false;
    if (f.compromisso && p.compromisso !== f.compromisso) return false;
    if (f.situacao && p.situacaoFrentes !== f.situacao) return false;
    if (f.donativo && p.dmSituacao !== f.donativo) return false;
    if (f.distintivo === "sim" && !p.distintivo) return false;
    if (f.distintivo === "nao" && p.distintivo) return false;
    if (f.frente && !p.frentes.includes(f.frente)) return false;
    if (f.dia) {
      const slots = p.disponibilidade[f.dia] ?? [];
      if (f.periodo) {
        if (!slots.includes(f.periodo)) return false;
      } else if (slots.length === 0) {
        return false;
      }
    } else if (f.periodo) {
      const hasPeriod = Object.values(p.disponibilidade).some((slots) =>
        slots.includes(f.periodo as string),
      );
      if (!hasPeriod) return false;
    }
    if (f.skill) {
      const score = p.skills[f.skill] ?? 0;
      if (score < 4) return false;
    }
    if (f.tempo && classify(p).tempo !== f.tempo) return false;
    if (f.qualidade && classify(p).qualidade !== f.qualidade) return false;
    if (f.tema && !hasTheme(p, f.tema)) return false;
    if (f.perfil && segmentOf(p) !== f.perfil) return false;
    if (f.pedido && !hasChoice(p, f.pedido)) return false;
    if (f.regiao && p.region !== f.regiao) return false;
    return true;
  });
}

export const CHOICE_FIELDS = [
  "apoio",
  "motivacoes",
  "acompanhamento",
  "comunicados",
  "responsabilidades",
  "dimensoes",
  "publicos",
  "dmPrioridades",
  "dmNecessidade",
] as const;

export type ChoiceField = (typeof CHOICE_FIELDS)[number];

/** Chave do filtro `pedido`: "campo|opção". */
export function choiceKey(field: ChoiceField, option: string): string {
  return `${field}|${option}`;
}

export function hasChoice(person: Person, key: string): boolean {
  const [field, option] = key.split("|");
  if (!CHOICE_FIELDS.includes(field as ChoiceField) || !option) return false;
  return person[field as ChoiceField].includes(option);
}

export function toggleFilter(
  current: Filters,
  key: keyof Filters,
  value: string,
): Filters {
  const next = { ...current };
  if (key === "q") {
    next.q = value;
    return next;
  }
  next[key] = current[key] === value ? null : value;
  return next;
}

export function activeFilterCount(f: Filters): number {
  return (Object.keys(EMPTY_FILTERS) as (keyof Filters)[]).filter((key) => {
    if (key === "pessoa") return false;
    if (key === "q") return f.q.trim().length > 0;
    return Boolean(f[key]);
  }).length;
}
