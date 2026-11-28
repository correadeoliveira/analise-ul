import { PersonChip } from "@/components/admin/PersonChip";
import { org } from "@/lib/org";

/** Pilares nas linhas, núcleos de capacidade nas colunas. */
export function MatrixGrid() {
  const { rows, cores, coreLeaders, cells } = org.matrix;
  return (
    <div className="mx-wrap">
      <div className="mx" style={{ ["--cols" as string]: cores.length }}>
        <div className="mx-corner">
          <span>Missão ↓</span>
          <span>Competência →</span>
        </div>
        {cores.map((c) => {
          const lead = coreLeaders[c.id];
          return (
            <div key={c.id} className="mx-col">
              <b>{c.label}</b>
              <span>{c.detail}</span>
              {lead ? <PersonChip person={lead.person} strong note="líder do núcleo" /> : null}
            </div>
          );
        })}
        {rows.map((r) => (
          <div key={r.id} className="mx-line" style={{ display: "contents" }}>
            <div className="mx-row">
              <b>{r.label}</b>
              {r.leader ? (
                <>
                  <span className="mx-hint">coordenação do pilar</span>
                  <PersonChip person={r.leader.person} strong />
                </>
              ) : (
                <span className="mx-hint">recebe acolhida antes de entrar num pilar</span>
              )}
            </div>
            {cores.map((c) => {
              const list = cells[`${r.id}:${c.id}`] ?? [];
              return (
                <div key={c.id} className="mx-cell" data-empty={list.length === 0 || undefined}>
                  {list.map((p) => (
                    <PersonChip key={p.id} person={p} />
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="diagram-key">
        Cada membro aparece uma vez: na linha do pilar em que tem a frente principal e na
        coluna do núcleo em que tem as melhores notas.
      </p>
    </div>
  );
}
