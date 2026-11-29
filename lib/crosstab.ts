import { CHOICE_FIELDS, type ChoiceField } from "@/lib/filters";
import { meta, people } from "@/lib/dataset";
import { shortLabel } from "@/lib/labels";
import { SEGMENTS, segmentOf } from "@/lib/segments";
import { themeFields, themesOf } from "@/lib/themes";
import { classify, TIER_IDS, TIER_LABEL } from "@/lib/tiers";
import type { Person } from "@/lib/types";

export type DimValue = { key: string; label: string; neutral?: boolean };

export type Dimension = {
  id: string;
  label: string;
  group: string;
  values: DimValue[];
  of: (p: Person) => string[];
  /** Dimensões da mesma família derivam umas das outras e não são comparadas entre si. */
  family?: string;
};

const NEUTRAL_PREFIXES = ["No momento", "Não tenho", "Todos", "Prefiro"];

const CHOICE_LABELS: Record<ChoiceField, string> = {
  apoio: "Onde pedem apoio",
  motivacoes: "O que os motiva",
  acompanhamento: "Como querem ser acompanhados",
  comunicados: "Por onde querem avisos",
  responsabilidades: "O que ocupa o tempo",
  dimensoes: "Dimensões de interesse",
  publicos: "Com quem dialogam",
  dmPrioridades: "Para onde vai o donativo",
  dmNecessidade: "Necessidades financeiras",
};

/** Valores na ordem de frequência, neutros por último. */
function byCount(values: DimValue[], of: (p: Person) => string[]): DimValue[] {
  const n = (key: string) => people.filter((p) => of(p).includes(key)).length;
  return values
    .filter((v) => n(v.key) > 0)
    .sort((a, b) => Number(Boolean(a.neutral)) - Number(Boolean(b.neutral)) || n(b.key) - n(a.key));
}

function distinct(get: (p: Person) => string | null): DimValue[] {
  const keys = [...new Set(people.map(get).filter((v): v is string => Boolean(v)))];
  return keys.map((key) => ({
    key,
    label: shortLabel(key),
    neutral: NEUTRAL_PREFIXES.some((prefix) => key.startsWith(prefix)),
  }));
}

function single(
  id: string,
  label: string,
  get: (p: Person) => string | null,
  family?: string,
): Dimension {
  const of = (p: Person) => {
    const v = get(p);
    return v ? [v] : [];
  };
  return { id, label, group: "Perfil", values: byCount(distinct(get), of), of, family };
}

function buildDimensions(): Dimension[] {
  const profile: Dimension[] = [
    {
      id: "segmento",
      label: "Perfil de engajamento",
      group: "Perfil",
      values: SEGMENTS.map((s) => ({ key: s.id, label: s.label })),
      of: (p) => [segmentOf(p)],
      family: "segmento",
    },
    {
      id: "regiao",
      label: "Região",
      group: "Perfil",
      values: byCount(
        meta.regions.map((r) => ({ key: r.id, label: r.label })),
        (p) => [p.region],
      ),
      of: (p) => [p.region],
    },
    single("formacao", "Formação declarada", (p) => p.formacao),
    single("compromisso", "Compromisso possível", (p) => p.compromisso),
    single("dmSituacao", "Situação no donativo", (p) => p.dmSituacao),
    single("situacaoFrentes", "Situação nas frentes", (p) => p.situacaoFrentes, "segmento"),
    {
      id: "distintivo",
      label: "Tem distintivo",
      group: "Perfil",
      values: [
        { key: "sim", label: "Com distintivo" },
        { key: "nao", label: "Sem distintivo" },
      ],
      of: (p) => [p.distintivo ? "sim" : "nao"],
    },
    {
      id: "tempo",
      label: "Tempo livre na semana",
      group: "Perfil",
      values: TIER_IDS.map((t) => ({ key: t, label: `Tempo ${TIER_LABEL[t].toLowerCase()}` })),
      of: (p) => [classify(p).tempo],
    },
    {
      id: "qualidade",
      label: "Média das notas",
      group: "Perfil",
      values: TIER_IDS.map((t) => ({ key: t, label: `Notas ${TIER_LABEL[t].toLowerCase()}` })),
      of: (p) => [classify(p).qualidade],
      family: "notas",
    },
  ];

  const fronts: Dimension = {
    id: "frentes",
    label: "Frentes pedidas",
    group: "Escolhas",
    values: byCount(
      meta.fronts.map((f) => ({ key: f.id, label: f.label })),
      (p) => p.frentes,
    ),
    of: (p) => p.frentes,
    family: "segmento",
  };

  const choices: Dimension[] = CHOICE_FIELDS.map((field) => {
    const of = (p: Person) => p[field];
    const keys = [...new Set(people.flatMap(of))];
    return {
      id: field,
      label: CHOICE_LABELS[field],
      group: "Escolhas",
      values: byCount(
        keys.map((key) => ({
          key,
          label: shortLabel(key),
          neutral: NEUTRAL_PREFIXES.some((prefix) => key.startsWith(prefix)),
        })),
        of,
      ),
      of,
    };
  });

  const themes: Dimension[] = themeFields.map((field) => {
    const of = (p: Person) => themesOf(p, field.id);
    return {
      id: `tema-${field.id}`,
      label: `${field.label} (texto)`,
      group: "Temas das respostas abertas",
      values: byCount(
        field.themes.map((t) => ({ key: t.id, label: t.label, neutral: t.neutral })),
        of,
      ),
      of,
    };
  });

  const skills: Dimension[] = meta.skillGroups.map((group) => {
    const ids = meta.skills.filter((s) => s.group === group.id);
    const of = (p: Person) => ids.filter((s) => (p.skills[s.id] ?? 0) >= 4).map((s) => s.id);
    return {
      id: `notas-${group.id}`,
      label: `${group.label}: nota 4 ou 5`,
      group: "Habilidades",
      values: byCount(
        ids.map((s) => ({ key: s.id, label: s.label })),
        of,
      ),
      of,
      family: "notas",
    };
  });

  return [...profile, fronts, ...choices, ...themes, ...skills];
}

export const DIMENSIONS = buildDimensions();

export function dimensionById(id: string): Dimension {
  return DIMENSIONS.find((d) => d.id === id) ?? DIMENSIONS[0];
}

export type CrossCell = {
  row: string;
  col: string;
  people: Person[];
  n: number;
  /** Quantas vezes acima do esperado se as duas respostas fossem independentes. */
  lift: number;
  /** Chance de ver n ou mais só por acaso (hipergeométrica, unilateral). */
  p: number;
};

export type CrossLine = DimValue & { n: number };

export type Crosstab = {
  base: number;
  rows: CrossLine[];
  cols: CrossLine[];
  cells: CrossCell[][];
};

const logFact: number[] = [0];
function lf(n: number): number {
  for (let i = logFact.length; i <= n; i++) logFact[i] = logFact[i - 1] + Math.log(i);
  return logFact[n];
}

function logChoose(n: number, k: number): number {
  return lf(n) - lf(k) - lf(n - k);
}

/** P(X ≥ k) quando se sorteiam `draws` pessoas de `total`, das quais `marked` têm a resposta. */
export function upperTail(k: number, total: number, marked: number, draws: number): number {
  const hi = Math.min(marked, draws);
  let p = 0;
  for (let i = k; i <= hi; i++) {
    if (draws - i > total - marked) continue;
    p += Math.exp(
      logChoose(marked, i) + logChoose(total - marked, draws - i) - logChoose(total, draws),
    );
  }
  return Math.min(1, p);
}

/** Só entra na base quem tem resposta nas duas dimensões. */
export function crosstab(a: Dimension, b: Dimension, list: Person[] = people): Crosstab {
  const base = list.filter((p) => a.of(p).length > 0 && b.of(p).length > 0);
  const N = base.length;
  const line = (d: Dimension) =>
    d.values
      .map((v) => ({ ...v, n: base.filter((p) => d.of(p).includes(v.key)).length }))
      .filter((v) => v.n > 0);
  const rows = line(a);
  const cols = line(b);
  const cells = rows.map((r) =>
    cols.map((c) => {
      const members = base.filter((p) => a.of(p).includes(r.key) && b.of(p).includes(c.key));
      const n = members.length;
      return {
        row: r.key,
        col: c.key,
        people: members,
        n,
        lift: N && r.n && c.n ? (n * N) / (r.n * c.n) : 0,
        p: n > 0 ? upperTail(n, N, r.n, c.n) : 1,
      };
    }),
  );
  return { base: N, rows, cols, cells };
}

export type Association = {
  a: Dimension;
  b: Dimension;
  row: CrossLine;
  col: CrossLine;
  cell: CrossCell;
  base: number;
};

export const MIN_N = 4;
export const MIN_LIFT = 1.4;

let cache: Association[] | null = null;

/**
 * Pares de respostas que andam juntos mais do que o acaso explicaria, em toda a
 * UL. Com 23 pessoas e centenas de comparações, alguns achados serão sorte:
 * servem para escolher o que perguntar, não para concluir.
 */
export function strongestAssociations(limit = 12): Association[] {
  if (!cache) {
    const found: Association[] = [];
    for (let i = 0; i < DIMENSIONS.length; i++) {
      for (let j = i + 1; j < DIMENSIONS.length; j++) {
        const a = DIMENSIONS[i];
        const b = DIMENSIONS[j];
        if (a.family && a.family === b.family) continue;
        const table = crosstab(a, b);
        table.rows.forEach((row, r) => {
          if (row.neutral) return;
          table.cols.forEach((col, c) => {
            if (col.neutral) return;
            const cell = table.cells[r][c];
            if (cell.n < MIN_N || cell.lift < MIN_LIFT) return;
            found.push({ a, b, row, col, cell, base: table.base });
          });
        });
      }
    }
    cache = found.sort((x, y) => x.cell.p - y.cell.p || y.cell.lift - x.cell.lift);
  }
  const seen = new Set<string>();
  const out: Association[] = [];
  for (const item of cache) {
    const pair = `${item.a.id}×${item.b.id}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    out.push(item);
    if (out.length === limit) break;
  }
  return out;
}

export const SUGGESTED: { a: string; b: string; label: string }[] = [
  { a: "segmento", b: "apoio", label: "Perfil × onde pedem apoio" },
  { a: "dmSituacao", b: "tema-dmFortalecer", label: "Donativo × o que o fortaleceria" },
  { a: "publicos", b: "frentes", label: "Públicos × frentes" },
  { a: "regiao", b: "acompanhamento", label: "Região × acompanhamento" },
  { a: "tema-profissao", b: "tema-dons", label: "Profissão × dons" },
  { a: "tempo", b: "compromisso", label: "Tempo × compromisso" },
  { a: "motivacoes", b: "tema-expectativas", label: "Motivações × expectativas" },
  { a: "notas-comunicacao", b: "publicos", label: "Comunicação × públicos" },
];
