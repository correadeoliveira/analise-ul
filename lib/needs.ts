import { meta, people } from "@/lib/dataset";
import { hasFixedCommitment, wantsToLead } from "@/lib/org";
import { themesOf } from "@/lib/themes";
import type { Person } from "@/lib/types";

export const FORMACAO_SOLIDA = [
  "Tenho uma caminhada de formação consistente.",
  "Tenho formação aprofundada em alguns campos específicos.",
];

const score = (p: Person, id: string) => p.skills[id] ?? 0;

export function hasSolidFormation(p: Person): boolean {
  return FORMACAO_SOLIDA.includes(p.formacao ?? "");
}

/** Disse que quer ensinar: dom, forma de contribuir ou recurso ainda não usado. */
export function offersToTeach(p: Person): boolean {
  return (
    themesOf(p, "dons").includes("ensinar") ||
    themesOf(p, "contribuir").includes("formar") ||
    themesOf(p, "recursoNaoUsado").includes("ensino")
  );
}

export type NeedDef = {
  id: string;
  label: string;
  apoio: string;
  supplyLabel: string;
  canServe: (p: Person) => boolean;
};

export const NEEDS: NeedDef[] = [
  {
    id: "espiritual",
    label: "Vida espiritual",
    apoio: "Aprofundamento da vida cristã e espiritual",
    supplyLabel: "escuta com nota 4 ou 5 e formação consistente ou aprofundada",
    canServe: (p) => score(p, "escuta") >= 4 && hasSolidFormation(p),
  },
  {
    id: "formacao",
    label: "Formação intelectual",
    apoio: "Formação intelectual e aprofundamento de conhecimentos",
    supplyLabel:
      "teologia ou filosofia com nota 4 ou 5, e formação sólida ou disposição declarada para ensinar",
    canServe: (p) =>
      (score(p, "teologia") >= 4 || score(p, "filosofia") >= 4) &&
      (hasSolidFormation(p) || offersToTeach(p)),
  },
  {
    id: "contribuir",
    label: "Como contribuir na prática",
    apoio: "Identificação de maneiras concretas de contribuir para o apostolado",
    supplyLabel: "gestão de projetos com nota 4 ou 5 e vontade de conduzir ou compromisso fixo",
    canServe: (p) => score(p, "projetos") >= 4 && (wantsToLead(p) || hasFixedCommitment(p)),
  },
  {
    id: "retomar",
    label: "Retomar a participação",
    apoio: "Retomada ou fortalecimento da minha participação na UL",
    supplyLabel: "escuta com nota 4 ou 5 e vontade de conduzir ou compromisso fixo",
    canServe: (p) => score(p, "escuta") >= 4 && (wantsToLead(p) || hasFixedCommitment(p)),
  },
  {
    id: "dons",
    label: "Desenvolver dons",
    apoio: "Desenvolvimento dos meus dons, capacidades e potencialidades",
    supplyLabel: "alguma nota 5 e disposição declarada para ensinar ou capacitar",
    canServe: (p) =>
      Object.values(p.skills).some((v) => v === 5) &&
      (offersToTeach(p) || themesOf(p, "conteudoSemanal").includes("capacitacao")),
  },
  {
    id: "fraternidade",
    label: "Fraternidade",
    apoio: "Maior integração e fortalecimento dos vínculos de fraternidade com os membros",
    supplyLabel: "organização de eventos com nota 4 ou 5",
    canServe: (p) => score(p, "eventos") >= 4,
  },
  {
    id: "discernimento",
    label: "Discernimento pessoal",
    apoio: "Discernimento pessoal e orientação sobre os próximos passos da minha caminhada",
    supplyLabel: "escuta com nota 4 ou 5 e formação consistente ou aprofundada",
    canServe: (p) => score(p, "escuta") >= 4 && hasSolidFormation(p),
  },
];

export type NeedRow = NeedDef & {
  demand: Person[];
  supply: Person[];
  /** Pedidos por pessoa que pode atender. */
  ratio: number;
};

/** A demanda vem do recorte; a oferta é sempre a UL inteira. */
export function needRows(list: Person[] = people): NeedRow[] {
  return NEEDS.map((need) => {
    const demand = list.filter((p) => p.apoio.includes(need.apoio));
    const supply = people.filter(need.canServe);
    return {
      ...need,
      demand,
      supply,
      ratio: supply.length === 0 ? Number.POSITIVE_INFINITY : demand.length / supply.length,
    };
  });
}

export function sharedSlots(a: Person, b: Person): number {
  let n = 0;
  for (const day of meta.days) {
    const mine = a.disponibilidade[day] ?? [];
    const theirs = b.disponibilidade[day] ?? [];
    n += mine.filter((period) => theirs.includes(period)).length;
  }
  return n;
}

export type Pairing = {
  mentee: Person;
  mentor: Person;
  need: NeedDef;
  shared: number;
  sameRegion: boolean;
};

/** Ordem em que um pedido define o acompanhante: do mais pessoal ao mais prático. */
const PAIRING_ORDER = ["espiritual", "discernimento", "retomar", "formacao", "dons", "contribuir"];

function pairingScore(mentee: Person, mentor: Person): number {
  return (mentee.region === mentor.region ? 3 : 0) + Math.min(sharedSlots(mentee, mentor), 6) / 2;
}

/**
 * Um acompanhante por pessoa que pediu algum apoio pessoal. Cada acompanhante
 * recebe no máximo três pessoas; pedidos com menos gente para atender escolhem primeiro.
 */
function buildPairings(): Pairing[] {
  const needs = PAIRING_ORDER.map((id) => NEEDS.find((n) => n.id === id) as NeedDef);
  const supplyOf = new Map(needs.map((n) => [n.id, people.filter(n.canServe).length]));
  const load = new Map<string, number>();
  const out: Pairing[] = [];
  const CAP = 3;

  const asked = (p: Person) => needs.filter((n) => p.apoio.includes(n.apoio));
  const mentees = people
    .filter((p) => asked(p).length > 0)
    .sort(
      (a, b) =>
        (supplyOf.get(asked(a)[0].id) ?? 0) - (supplyOf.get(asked(b)[0].id) ?? 0) ||
        a.name.localeCompare(b.name, "pt-BR"),
    );

  for (const mentee of mentees) {
    for (const need of asked(mentee)) {
      const mentor = people
        .filter((m) => m.id !== mentee.id && need.canServe(m) && (load.get(m.id) ?? 0) < CAP)
        .sort(
          (a, b) =>
            pairingScore(mentee, b) - pairingScore(mentee, a) ||
            (load.get(a.id) ?? 0) - (load.get(b.id) ?? 0) ||
            a.name.localeCompare(b.name, "pt-BR"),
        )[0];
      if (!mentor) continue;
      load.set(mentor.id, (load.get(mentor.id) ?? 0) + 1);
      out.push({
        mentee,
        mentor,
        need,
        shared: sharedSlots(mentee, mentor),
        sameRegion: mentee.region === mentor.region,
      });
      break;
    }
  }
  return out;
}

export const pairings = buildPairings();

export function mentorOf(person: Person): Pairing | null {
  return pairings.find((p) => p.mentee.id === person.id) ?? null;
}

export function menteesOf(person: Person): Pairing[] {
  return pairings.filter((p) => p.mentor.id === person.id);
}

/** Quem pediu apoio pessoal e ficou sem acompanhante sugerido. */
export const unpaired = people.filter(
  (p) =>
    PAIRING_ORDER.some((id) => p.apoio.includes(NEEDS.find((n) => n.id === id)!.apoio)) &&
    !pairings.some((pair) => pair.mentee.id === p.id),
);
