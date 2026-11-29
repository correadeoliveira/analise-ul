import type { ReactNode } from "react";

export function Chapter({
  id,
  n,
  kicker,
  title,
  lede,
  children,
}: {
  id: string;
  n: number;
  kicker: string;
  title: string;
  lede: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="adm-chapter" aria-labelledby={`${id}-title`}>
      <header className="adm-chapter-head">
        <p className="eyebrow">
          Capítulo {n} · {kicker}
        </p>
        <h2 id={`${id}-title`}>{title}</h2>
        <p className="adm-lede">{lede}</p>
      </header>
      {children}
    </section>
  );
}

export function Block({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="adm-block">
      <div className="adm-block-head">
        <h3>{title}</h3>
        {note ? <p>{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function Advice({ label = "Leitura do consultor", children }: { label?: string; children: ReactNode }) {
  return (
    <aside className="advice">
      <p className="advice-k">{label}</p>
      <div>{children}</div>
    </aside>
  );
}
