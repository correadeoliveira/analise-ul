const SHORT: Record<string, string> = {
  "Minha disponibilidade varia; prefiro receber demandas conforme possível":
    "Disponibilidade varia",
  "Coordenação de uma atividade ou projeto": "Coordenar um projeto",
  "Responsabilidade contínua": "Responsabilidade contínua",
  "Tarefas pontuais": "Tarefas pontuais",
  "Uma ação mensal": "Uma ação mensal",
  "Compromisso quinzenal": "Quinzenal",
  "Compromisso semanal": "Semanal",
  "Tenho uma base, mas desejo aprofundá-la.": "Tem base, quer aprofundar",
  "Tenho formação aprofundada em alguns campos específicos.":
    "Aprofundada em alguns campos",
  "Estou começando.": "Está começando",
  "Prefiro conversar pessoalmente sobre isso.": "Prefere conversar",
  "Tenho uma caminhada de formação consistente.": "Formação consistente",
  "Já atuo em uma ou mais frentes e desejo continuar.": "Já atua, quer continuar",
  "Já atuo em uma ou mais frentes e gostaria de ampliar minha participação.":
    "Já atua, quer ampliar",
  "Tenho interesse, mas ainda preciso discernir onde e como contribuir.":
    "Ainda precisa discernir",
  "Ainda não atuo em nenhuma, mas gostaria de começar.": "Quer começar",
  "Não pretendo assumir uma frente neste momento.": "Sem frente agora",
  "Já atuo de alguma forma, porém gostaria de mudar como eu participo":
    "Quer mudar o modo",
  "Contribuo regularmente.": "Regular",
  "Ainda não comecei a contribuir.": "Ainda não começou",
  "Já contribuí, mas atualmente não contribuo.": "Parou de contribuir",
  "Contribuo ocasionalmente, sem regularidade definida.": "Ocasional",
  "Prefiro tratar desse assunto com o Administrador Apostólico":
    "Com o administrador",
  "Sim, já recebi": "Com distintivo",
  "Não, ainda não recebi": "Sem distintivo",
  "No seu privado, WhatsApp": "WhatsApp no privado",
  "Grupos do WhatsApp": "Grupo de WhatsApp",
  "Canais de WhatsApp": "Canal de WhatsApp",
  "Desenvolvimento dos meus dons, capacidades e potencialidades": "Desenvolver dons",
  "Maior integração e fortalecimento dos vínculos de fraternidade com os membros":
    "Fraternidade",
  "Discernimento pessoal e orientação sobre os próximos passos da minha caminhada":
    "Discernimento pessoal",
  "Identificação de maneiras concretas de contribuir para o apostolado":
    "Como contribuir na prática",
  "Formação intelectual e aprofundamento de conhecimentos": "Formação intelectual",
  "Retomada ou fortalecimento da minha participação na UL": "Retomar a participação",
  "Aprofundamento da vida cristã e espiritual": "Vida espiritual",
  "No momento, não identifico uma necessidade específica.": "Sem necessidade agora",
  "Manutenção das despesas correntes da UL.": "Despesas correntes",
  "Organização de encontros e atividades apostólicas.": "Encontros e atividades",
  "Produção e divulgação de conteúdo.": "Produção de conteúdo",
  "Constituição de uma reserva financeira para necessidades futuras.": "Reserva financeira",
  "Aquisição de materiais necessários às atividades.": "Materiais das atividades",
  "Ações de caridade e voluntariado.": "Caridade e voluntariado",
  "Não tenho uma opinião formada sobre o assunto.": "Sem opinião formada",
  "No momento, não tenho nenhuma necessidade financeira a indicar":
    "Nenhuma necessidade agora",
  "Aquisição de livros e materiais de estudo": "Livros e materiais de estudo",
  "Auxílio com despesas de transporte para atividades da UL": "Transporte",
  "Aquisição de materiais necessários à realização de atividades da UL":
    "Materiais das atividades",
  "Despesas para participação em eventos e atividades apostólicas":
    "Participar de eventos",
  "Pessoas de outras tradições religiosas": "Outras tradições religiosas",
  "Pessoas em situação de vulnerabilidade": "Em vulnerabilidade",
  Domingo: "Dom",
  "Segunda-feira": "Seg",
  "Terça-feira": "Ter",
  "Quarta-feira": "Qua",
  "Quinta-feira": "Qui",
  "Sexta-feira": "Sex",
  Sábado: "Sáb",
};

const SKILL_SHORT: Record<string, string> = {
  teologia: "Teol",
  filosofia: "Fil",
  analise: "Anal",
  pesquisa: "Pesq",
  oratoria: "Orat",
  cameras: "Cam",
  escuta: "Esc",
  redacao: "Reda",
  persuasiva: "Pers",
  roteiro: "Rot",
  design: "Des",
  foto: "Fot",
  edicao: "Edi",
  redes: "Rede",
  programacao: "Cod",
  eventos: "Eve",
  financeiro: "Fin",
  projetos: "Prj",
  juridico: "Jur",
  prospeccao: "Prosp",
  manual: "Maos",
  transporte: "Tra",
  curadoria: "Cur",
};

export function shortLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return SHORT[value] ?? value;
}

export function skillShort(id: string, fallback: string): string {
  return SKILL_SHORT[id] ?? fallback;
}

const FRONT_SHORT: Record<string, string> = {
  montfort: "Montfort",
  "hugo-ricci": "Hugo / Ricci",
  "carlo-acutis": "Carlo Acutis",
  foucauld: "Foucauld",
  digital: "Digital",
  "tradicao-acao": "Tradição e Ação",
  "profeta-elias": "Profeta Elias",
  "espirito-familia": "Família",
  "pro-vida": "Pró-Vida",
  operacional: "Operacional",
  orientar: "A orientar",
  "atividades-grupo": "Grupo",
};

export function frontShort(id: string, fallback: string): string {
  return FRONT_SHORT[id] ?? fallback;
}

export function formatMean(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

const MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

export function formatPeriod(start: string, end: string): string {
  const [, sm, sd] = start.split("-");
  const [ey, em, ed] = end.split("-");
  return `${Number(sd)}–${Number(ed)} ${MONTHS[Number(em) - 1]} ${ey}`;
}
