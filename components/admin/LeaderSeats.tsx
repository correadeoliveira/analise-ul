import Link from "next/link";
import { frontById, initials } from "@/lib/dataset";
import { frontShort } from "@/lib/labels";
import { APOSTOLIC_FRONTS, corePool, leadershipPool, leadWhileDiscerning, shortName } from "@/lib/org";
import type { Person } from "@/lib/types";

function Dots({ list, tone }: { list: Person[]; tone: string }) {
  return (
    <div className="seats-row">
      {list.map((p) => (
        <Link
          key={p.id}
          href={`/membros/${p.id}`}
          className="seat-dot"
          data-tone={tone}
          title={p.name}
        >
          {initials(p.name)}
          <span>{shortName(p.name)}</span>
        </Link>
      ))}
    </div>
  );
}

export function LeaderSeats() {
  return (
    <div className="seats">
      <div className="seats-line">
        <p>
          <b>{APOSTOLIC_FRONTS.length}</b> cadeiras de coordenação que o modelo atual pede
        </p>
        <div className="seats-row">
          {APOSTOLIC_FRONTS.map((id) => (
            <span key={id} className="seat" title={frontById(id)?.label}>
              {frontShort(id, id)}
            </span>
          ))}
        </div>
      </div>
      <div className="seats-line">
        <p>
          <b>{leadershipPool.length}</b> querem conduzir ou já aceitam compromisso fixo
        </p>
        <Dots list={leadershipPool} tone="pool" />
      </div>
      <div className="seats-line">
        <p>
          <b>{corePool.length}</b> têm as duas coisas: vontade de conduzir e compromisso fixo
        </p>
        <Dots list={corePool} tone="core" />
      </div>
      {leadWhileDiscerning.length ? (
        <div className="seats-line">
          <p>
            <b>{leadWhileDiscerning.length}</b> quer conduzir, mas ainda discerne onde servir
          </p>
          <Dots list={leadWhileDiscerning} tone="discern" />
        </div>
      ) : null}
    </div>
  );
}
