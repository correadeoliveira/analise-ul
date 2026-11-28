import type { Person } from "@/lib/types";

export type SegmentId = "atuantes" | "ampliar" | "retomando" | "discernimento";

export type SegmentDef = { id: SegmentId; label: string; detail: string };

export const SEGMENTS: SegmentDef[] = [
  {
    id: "atuantes",
    label: "Atuantes",
    detail: "Já atuam numa frente e querem continuar como estão.",
  },
  {
    id: "ampliar",
    label: "Querem ampliar ou começar",
    detail: "Querem mais participação, mudar o modo de servir ou estrear numa frente.",
  },
  {
    id: "retomando",
    label: "Retomando",
    detail:
      "Atuam, mas pedem apoio para retomar a participação ou pararam o donativo.",
  },
  {
    id: "discernimento",
    label: "Em discernimento",
    detail: "Ainda discernem onde servir ou não querem assumir frente agora.",
  },
];

const DISCERNIR = [
  "Tenho interesse, mas ainda preciso discernir onde e como contribuir.",
  "Não pretendo assumir uma frente neste momento.",
];
const AMPLIAR = [
  "Já atuo em uma ou mais frentes e gostaria de ampliar minha participação.",
  "Já atuo de alguma forma, porém gostaria de mudar como eu participo",
  "Ainda não atuo em nenhuma, mas gostaria de começar.",
];
const RETOMADA = "Retomada ou fortalecimento da minha participação na UL";
const PAROU_DM = "Já contribuí, mas atualmente não contribuo.";

export function segmentOf(person: Person): SegmentId {
  const s = person.situacaoFrentes ?? "";
  if (DISCERNIR.includes(s)) return "discernimento";
  if (AMPLIAR.includes(s)) return "ampliar";
  if (person.apoio.includes(RETOMADA) || person.dmSituacao === PAROU_DM) {
    return "retomando";
  }
  return "atuantes";
}

export function segmentLabel(id: string): string {
  return SEGMENTS.find((s) => s.id === id)?.label ?? id;
}

export function segmentCounts(list: Person[]) {
  return SEGMENTS.map((seg) => ({
    ...seg,
    key: seg.id,
    people: list.filter((p) => segmentOf(p) === seg.id),
  })).map((row) => ({ ...row, n: row.people.length }));
}
