export type SkillDef = {
  id: string;
  label: string;
  group: "intelectual" | "comunicacao" | "digital" | "gestao" | "maos" | string;
};

export type FrontDef = {
  id: string;
  label: string;
  detail: string;
};

export type RegionDef = {
  id: string;
  label: string;
};

export type Person = {
  id: string;
  name: string;
  submittedAt: string;
  region: string;
  vertente: string | null;
  distintivo: boolean;
  formacao: string | null;
  apoio: string[];
  apoioExtra: string | null;
  dimensoes: string[];
  crescer: string | null;
  acompanhamento: string[];
  skills: Record<string, number | null>;
  profissao: string | null;
  disponibilidade: Record<string, string[]>;
  compromisso: string | null;
  ocupacao: string | null;
  responsabilidades: string[];
  consideracao: string | null;
  dons: string | null;
  frentes: string[];
  situacaoFrentes: string | null;
  contribuir: string | null;
  publicos: string[];
  conteudoSemanal: string | null;
  dmPrioridades: string[];
  dmPrioridadeExtra: string | null;
  dmSituacao: string | null;
  dmNecessidade: string[];
  dmNecessidadeExtra: string | null;
  dmFortalecer: string | null;
  comunicados: string[];
  motivacoes: string[];
  motivacaoExtra: string | null;
  expectativas: string | null;
  favorecer: string | null;
  recursoNaoUsado: string | null;
};

export type Dataset = {
  meta: {
    source: string;
    periodStart: string;
    periodEnd: string;
    n: number;
    note: string;
    skills: SkillDef[];
    skillGroups: { id: string; label: string }[];
    fronts: FrontDef[];
    days: string[];
    periods: string[];
    regions: RegionDef[];
  };
  people: Person[];
};

export type Filters = {
  q: string;
  formacao: string | null;
  compromisso: string | null;
  situacao: string | null;
  donativo: string | null;
  distintivo: string | null;
  frente: string | null;
  dia: string | null;
  periodo: string | null;
  skill: string | null;
  pessoa: string | null;
  tempo: string | null;
  qualidade: string | null;
  tema: string | null;
  perfil: string | null;
  pedido: string | null;
  regiao: string | null;
};
