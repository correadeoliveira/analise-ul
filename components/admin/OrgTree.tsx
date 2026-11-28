import type { ReactNode } from "react";
import { ChipList, PersonChip } from "@/components/admin/PersonChip";
import type { Leader } from "@/lib/org";
import type { Person } from "@/lib/types";

export type OrgBox = {
  id: string;
  title: string;
  kicker?: string;
  detail?: string;
  tone?: "root" | "council" | "unit" | "warn" | "role";
  lead?: Leader | null;
  leadLabel?: string;
  people?: Person[];
  tags?: string[];
  footer?: ReactNode;
};

export function Box({ box }: { box: OrgBox }) {
  const others = box.people?.filter((p) => p.id !== box.lead?.person.id) ?? [];
  return (
    <div className="obox" data-tone={box.tone ?? "unit"}>
      {box.kicker ? <p className="obox-kicker">{box.kicker}</p> : null}
      <h4>{box.title}</h4>
      {box.detail ? <p className="obox-detail">{box.detail}</p> : null}
      {box.lead !== undefined ? (
        <div className="obox-lead">
          <span>{box.leadLabel ?? "Coordenação"}</span>
          {box.lead ? (
            <PersonChip
              person={box.lead.person}
              strong
              note={box.lead.inPool ? undefined : "fora do grupo de liderança"}
            />
          ) : (
            <b className="obox-vacant">vaga</b>
          )}
        </div>
      ) : null}
      {box.people ? <ChipList people={others} empty="Sem membros" /> : null}
      {box.tags?.length ? (
        <div className="obox-tags">
          {box.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      ) : null}
      {box.footer}
    </div>
  );
}

/**
 * Organograma em três níveis: topo, conselho opcional e unidades. Com
 * `group`, as unidades ficam num quadro único em vez de ligadas uma a uma,
 * para estruturas com muitas caixas.
 */
export function OrgTree({
  root,
  council,
  units,
  group,
  band,
}: {
  root: OrgBox;
  council?: OrgBox;
  units: OrgBox[];
  group?: { title: string; detail?: string };
  band?: { title: string; detail: string; boxes: OrgBox[] };
}) {
  return (
    <div className="org">
      <div className="org-node">
        <Box box={{ tone: "root", ...root }} />
      </div>
      {council ? (
        <div className="org-node">
          <Box box={{ tone: "council", ...council }} />
        </div>
      ) : null}
      {group ? (
        <div className="org-group">
          <header>
            <b>{group.title}</b>
            {group.detail ? <span>{group.detail}</span> : null}
          </header>
          <div className="org-group-grid">
            {units.map((u) => (
              <Box key={u.id} box={u} />
            ))}
          </div>
        </div>
      ) : (
        <ul className="org-units" style={{ ["--n" as string]: units.length }}>
          {units.map((u) => (
            <li key={u.id}>
              <Box box={u} />
            </li>
          ))}
        </ul>
      )}
      {band ? (
        <div className="org-band">
          <header>
            <b>{band.title}</b>
            <span>{band.detail}</span>
          </header>
          <div className="org-band-grid" style={{ ["--n" as string]: band.boxes.length }}>
            {band.boxes.map((b) => (
              <Box key={b.id} box={{ tone: "role", ...b }} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
