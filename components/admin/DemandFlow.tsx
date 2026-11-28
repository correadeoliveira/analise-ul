import { ChipList, PersonChip } from "@/components/admin/PersonChip";
import { org } from "@/lib/org";

const CYCLE = [
  { label: "Abrir", detail: "quem precisa escreve a demanda em três linhas" },
  { label: "Triar", detail: "Operações define dono, prazo e quantas mãos" },
  { label: "Assumir", detail: "quem pode se oferece pelo privado" },
  { label: "Entregar", detail: "o dono confirma a entrega" },
  { label: "Agradecer", detail: "registro público no aviso da semana" },
];

/** Núcleo fixo, banco de demandas e forças-tarefa. */
export function DemandFlow() {
  const { fixed, onDemand, forces, invited, reserve } = org.projects;
  return (
    <div className="flow">
      <ol className="cycle" aria-label="Ciclo de uma demanda">
        {CYCLE.map((c, i) => (
          <li key={c.label}>
            <span className="cycle-n">{i + 1}</span>
            <b>{c.label}</b>
            <span>{c.detail}</span>
          </li>
        ))}
      </ol>

      <div className="flow-summary">
        <div>
          <b>{fixed.length}</b>
          <span>no núcleo fixo, com compromisso semanal, quinzenal ou contínuo</span>
        </div>
        <div>
          <b>{onDemand.length}</b>
          <span>na rede sob demanda, entram nas forças-tarefa</span>
        </div>
        <div data-tone="warn">
          <b>{invited.length}</b>
          <span>recebem convite para conversa antes de qualquer tarefa</span>
        </div>
      </div>

      <div className="flow-table" role="table" aria-label="Forças-tarefa">
        <div className="flow-head" role="row">
          <span role="columnheader">Demanda recorrente</span>
          <span role="columnheader">Dono (núcleo fixo)</span>
          <span role="columnheader">Força-tarefa (tempo variável)</span>
          <span role="columnheader">Entrega</span>
        </div>
        {forces.map((f) => (
          <div key={f.id} className="flow-row" role="row">
            <div role="cell" className="flow-demand">
              <b>{f.label}</b>
              <span>{f.cadence}</span>
            </div>
            <div role="cell">
              {f.owner ? <PersonChip person={f.owner} strong /> : <b className="obox-vacant">vaga</b>}
            </div>
            <div role="cell">
              <ChipList people={f.volunteers} empty="Abrir para todos" />
            </div>
            <div role="cell" className="flow-delivery">
              {f.delivery}
            </div>
          </div>
        ))}
      </div>
      {invited.length || reserve.length ? (
        <div className="flow-foot">
          {invited.length ? (
            <div>
              <b>Convidados para conversa</b>
              <ChipList people={invited} />
            </div>
          ) : null}
          {reserve.length ? (
            <div>
              <b>Reserva para novas demandas</b>
              <ChipList people={reserve} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
