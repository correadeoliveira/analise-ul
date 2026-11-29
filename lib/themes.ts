import raw from "@/data/temas.json";
import { people } from "@/lib/dataset";
import type { Person } from "@/lib/types";

export type ThemeDef = { id: string; label: string; neutral?: boolean };

export type ThemeField = {
  id: TextField;
  label: string;
  question: string;
  themes: ThemeDef[];
};

export type TextField =
  | "expectativas"
  | "favorecer"
  | "crescer"
  | "dmFortalecer"
  | "conteudoSemanal"
  | "recursoNaoUsado"
  | "profissao"
  | "dons"
  | "contribuir";

type Coding = Record<string, Partial<Record<TextField, string[]>>>;

const data = raw as { note: string; fields: ThemeField[]; coding: Coding };

export const themeNote = data.note;
export const themeFields = data.fields;

export function themeField(id: TextField): ThemeField {
  const field = themeFields.find((f) => f.id === id);
  if (!field) throw new Error(`Campo sem temas: ${id}`);
  return field;
}

export function themeLabel(field: TextField, themeId: string): string {
  return themeField(field).themes.find((t) => t.id === themeId)?.label ?? themeId;
}

export function isNeutral(field: TextField, themeId: string): boolean {
  return Boolean(themeField(field).themes.find((t) => t.id === themeId)?.neutral);
}

export function themesOf(person: Person, field: TextField): string[] {
  return data.coding[person.id]?.[field] ?? [];
}

/** Chave usada no filtro de URL: "campo:tema". */
export function themeKey(field: TextField, themeId: string): string {
  return `${field}:${themeId}`;
}

export function parseThemeKey(key: string): { field: TextField; theme: string } | null {
  const [field, theme] = key.split(":");
  if (!field || !theme) return null;
  return { field: field as TextField, theme };
}

export function hasTheme(person: Person, key: string): boolean {
  const parsed = parseThemeKey(key);
  if (!parsed) return false;
  return themesOf(person, parsed.field).includes(parsed.theme);
}

export type ThemeCount = {
  key: string;
  id: string;
  label: string;
  n: number;
  neutral: boolean;
  people: Person[];
};

export function countThemes(list: Person[], field: TextField): ThemeCount[] {
  const def = themeField(field);
  return def.themes
    .map((theme) => {
      const members = list.filter((p) => themesOf(p, field).includes(theme.id));
      return {
        key: themeKey(field, theme.id),
        id: theme.id,
        label: theme.label,
        n: members.length,
        neutral: Boolean(theme.neutral),
        people: members,
      };
    })
    .filter((row) => row.n > 0)
    .sort((a, b) => Number(a.neutral) - Number(b.neutral) || b.n - a.n);
}

export type Quote = { personId: string; name: string; text: string; themes: string[] };

/**
 * Citações de um campo, das mais informativas para as menos: respostas
 * entre 40 e 260 caracteres primeiro, depois as demais.
 */
export function quotes(
  list: Person[],
  field: TextField,
  themeId?: string | null,
): Quote[] {
  return list
    .filter((p) => Boolean(p[field]))
    .filter((p) => !themeId || themesOf(p, field).includes(themeId))
    .filter((p) => themesOf(p, field).length > 0)
    .map((p) => ({
      personId: p.id,
      name: p.name,
      text: p[field] as string,
      themes: themesOf(p, field),
    }))
    .sort((a, b) => quoteRank(a.text) - quoteRank(b.text));
}

function quoteRank(text: string): number {
  const len = text.length;
  if (len >= 40 && len <= 260) return 0 - len / 1000;
  return 1 + Math.abs(len - 150) / 1000;
}

/** Primeira citação boa para cada tema, para a narrativa. */
export function representativeQuote(
  field: TextField,
  themeId: string,
  exclude: string[] = [],
): Quote | null {
  return (
    quotes(people, field, themeId).find((q) => !exclude.includes(q.personId)) ??
    null
  );
}

/** Tema principal (o primeiro codificado) de uma pessoa num campo. */
export function primaryTheme(person: Person, field: TextField): string | null {
  return themesOf(person, field)[0] ?? null;
}
