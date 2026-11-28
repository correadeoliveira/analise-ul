export const FRONT_SKILLS: Record<string, string[]> = {
  digital: [
    "roteiro",
    "design",
    "foto",
    "edicao",
    "redes",
    "programacao",
    "cameras",
  ],
  "hugo-ricci": ["filosofia", "pesquisa", "analise", "redacao", "teologia"],
  "carlo-acutis": ["teologia", "oratoria", "escuta", "eventos"],
  foucauld: ["escuta", "manual", "transporte"],
  "tradicao-acao": ["teologia", "redacao", "pesquisa", "curadoria"],
  "profeta-elias": ["teologia", "pesquisa", "persuasiva", "oratoria"],
  montfort: ["teologia", "escuta", "oratoria"],
  "espirito-familia": ["escuta", "oratoria", "eventos"],
  "pro-vida": ["eventos", "prospeccao", "persuasiva", "juridico", "manual"],
  operacional: ["projetos", "financeiro", "eventos", "juridico", "transporte"],
  "atividades-grupo": ["eventos", "manual"],
  orientar: [],
};

export function frontUsesSkill(frontId: string, skillId: string): boolean {
  return (FRONT_SKILLS[frontId] ?? []).includes(skillId);
}
