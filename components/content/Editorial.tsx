import { ChipList, PersonChip } from "@/components/admin/PersonChip";
import { editorialLines, editorialWeek } from "@/lib/content";
import { frontById } from "@/lib/dataset";
import { frontShort } from "@/lib/labels";

export function EditorialLines() {
  return (
    <ol className="lines">
      {editorialLines.map((line, i) => (
        <li key={line.id}>
          <header>
            <span className="rec-n">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h4>{line.topic}</h4>
              <p>
                para <b>{line.publico.toLowerCase()}</b> · frente{" "}
                <span title={frontById(line.front)?.label}>{frontShort(line.front, line.front)}</span>
              </p>
            </div>
          </header>
          <p className="lines-stat">
            <b>{line.people.length}</b> membros dialogam com esse público e querem essa frente
            {line.lift >= 1.5
              ? `, ${line.lift.toFixed(1).replace(".", ",")} vezes o esperado`
              : ""}
            .
          </p>
          <div className="lines-roles">
            <div>
              <span>Vozes (câmera ou oratória 4 ou 5)</span>
              <ChipList people={line.voices} empty="Ninguém no grupo; buscar fora da linha" />
            </div>
            <div>
              <span>Texto (redação ou roteiro 4 ou 5)</span>
              <ChipList people={line.writers} empty="Ninguém no grupo; buscar fora da linha" />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function EditorialWeek() {
  return (
    <div className="week-ed">
      {editorialWeek.map((slot) => (
        <article key={slot.line.id}>
          <header>
            <b>{slot.day}</b>
            <span>{slot.free} produtores com alguma faixa livre</span>
          </header>
          <p className="week-format">{slot.format.label}</p>
          <h4>{slot.line.topic}</h4>
          <p className="week-public">para {slot.line.publico.toLowerCase()}</p>
          <dl>
            {slot.voice ? (
              <div>
                <dt>Voz</dt>
                <dd>
                  <PersonChip person={slot.voice} />
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Texto</dt>
              <dd>{slot.writer ? <PersonChip person={slot.writer} /> : "a definir"}</dd>
            </div>
            <div>
              <dt>{slot.format.hours.edicao ? "Edição" : "Arte"}</dt>
              <dd>{slot.finisher ? <PersonChip person={slot.finisher} /> : "a definir"}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}
