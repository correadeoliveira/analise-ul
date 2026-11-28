import Link from "next/link";
import type { ReactNode } from "react";
import { frontById, meta, regionLabel } from "@/lib/dataset";
import { formatMean, frontShort, shortLabel, skillShort } from "@/lib/labels";
import { classify, TIER_LABEL } from "@/lib/tiers";
import type { Person } from "@/lib/types";

function Block({ title, children }: { title: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <section>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function Text({ value }: { value: string | null | undefined }) {
  if (!value) return <p>—</p>;
  return <p>{value}</p>;
}

function Pills({ items }: { items: string[] }) {
  if (items.length === 0) return <p>—</p>;
  return (
    <div className="pills">
      {items.map((item) => (
        <span key={item} className="pill">
          {item}
        </span>
      ))}
    </div>
  );
}

export function PersonSheet({
  person,
  onClose,
  variant = "sheet",
}: {
  person: Person;
  onClose?: () => void;
  variant?: "sheet" | "page";
}) {
  const skillEntries = meta.skills.map((skill) => ({
    ...skill,
    score: person.skills[skill.id],
  }));
  const ranking = classify(person);
  const primary = frontById(ranking.frentePrincipal);
  const isPage = variant === "page";

  return (
    <aside
      className={isPage ? "member-page" : "sheet"}
      aria-label={`Ficha de ${person.name}`}
    >
      <div className="sheet-top">
        <div>
          <h2>{person.name}</h2>
          <p className="meta">
            {person.profissao ?? shortLabel(person.ocupacao)} ·{" "}
            {regionLabel(person.region)}
            <br />
            {person.vertente} ·{" "}
            {person.distintivo ? "já recebeu o distintivo" : "ainda sem distintivo"}
          </p>
        </div>
        {isPage ? (
          <Link href="/membros" className="close">
            Todos os membros
          </Link>
        ) : (
          <button type="button" className="close" onClick={onClose}>
            Fechar
          </button>
        )}
      </div>
      {isPage ? null : (
        <p style={{ margin: "0 0 12px" }}>
          <Link href={`/membros/${person.id}`} className="inline-cta">
            Abrir o perfil completo
          </Link>
        </p>
      )}

      <Block title="Formação e compromisso">
        <p>
          {shortLabel(person.formacao)}. {shortLabel(person.compromisso)}.{" "}
          {shortLabel(person.situacaoFrentes)}.
        </p>
      </Block>

      <Block title="Tempo, qualidade e frente">
        <p>
          Tempo {TIER_LABEL[ranking.tempo]} ({ranking.tempoSlots}{" "}
          {ranking.tempoSlots === 1 ? "faixa livre" : "faixas livres"}).
          Qualidade {TIER_LABEL[ranking.qualidade]} (média{" "}
          {formatMean(ranking.qualidadeMedia)}). Frente principal:{" "}
          {frontShort(
            ranking.frentePrincipal,
            primary?.label ?? ranking.frentePrincipal,
          )}
          .
        </p>
      </Block>

      <Block title="Frentes">
        <Pills
          items={person.frentes.map((id) => {
            const front = frontById(id);
            return front?.label ?? id;
          })}
        />
        <div style={{ marginTop: 8 }}>
          <Text value={person.contribuir} />
        </div>
      </Block>

      <Block title="Notas que se deu, de 1 a 5">
        {skillEntries.map((skill) => (
          <div
            key={skill.id}
            className="skill-mini"
          >
            <span title={skill.label}>{skillShort(skill.id, skill.label)}</span>
            <span>
              <i style={{ width: `${((skill.score ?? 0) / 5) * 100}%` }} />
            </span>
            <span>{skill.score ?? "—"}</span>
          </div>
        ))}
      </Block>

      <Block title="Disponibilidade na semana">
        {Object.keys(person.disponibilidade).length === 0 ? (
          <p>—</p>
        ) : (
          <Pills
            items={meta.days.flatMap((day) =>
              (person.disponibilidade[day] ?? []).map(
                (period) => `${shortLabel(day)} ${period.toLowerCase()}`,
              ),
            )}
          />
        )}
      </Block>

      <Block title="Onde pede apoio">
        <Pills items={person.apoio} />
        {person.apoioExtra ? <p>{person.apoioExtra}</p> : null}
      </Block>

      <Block title="Quer crescer em">
        <Text value={person.crescer} />
      </Block>

      <Block title="Dons que oferece">
        <Text value={person.dons} />
      </Block>

      <Block title="Donativo mensal">
        <p>{shortLabel(person.dmSituacao)}</p>
        {person.dmFortalecer ? (
          <p style={{ marginTop: 8 }}>{person.dmFortalecer}</p>
        ) : null}
      </Block>

      <Block title="Como produzir conteúdo toda semana">
        <Text value={person.conteudoSemanal} />
      </Block>

      <Block title="O que a UL pode fazer pela participação">
        <Text value={person.favorecer} />
      </Block>

      <Block title="Expectativa">
        <Text value={person.expectativas} />
      </Block>

      <Block title="Recurso ainda não usado">
        <Text value={person.recursoNaoUsado} />
      </Block>

      <Block title="A coordenação deve considerar">
        <Text value={person.consideracao} />
      </Block>

      <Block title="Públicos">
        <Pills items={person.publicos} />
      </Block>

      <Block title="Como acompanhar a fé">
        <Pills items={person.acompanhamento} />
      </Block>

      <Block title="Como receber comunicados">
        <Pills items={person.comunicados.map((c) => shortLabel(c))} />
      </Block>
    </aside>
  );
}
