const POINTS = [
  {
    id: "estrategia",
    label: "Estratégia",
    ul: "Missão e apostolado: o que a UL quer ser nos próximos dois anos.",
  },
  {
    id: "estrutura",
    label: "Estrutura",
    ul: "Pilares, papéis e quem responde a quem. É o tema desta seção.",
    focus: true,
  },
  {
    id: "processos",
    label: "Processos",
    ul: "Banco de demandas, pauta editorial, conselho e prestação de contas.",
  },
  {
    id: "recompensas",
    label: "Reconhecimento",
    ul: "Agradecimento público, distintivo, crescimento espiritual e formação.",
  },
  {
    id: "pessoas",
    label: "Pessoas",
    ul: "Acolhida, conversa individual, capacitação e sucessão.",
  },
];

function vertex(i: number): [number, number] {
  const angle = ((-90 + i * 72) * Math.PI) / 180;
  return [50 + 38 * Math.cos(angle), 52 + 38 * Math.sin(angle)];
}

/** Star Model de Galbraith aplicado à UL. */
export function StarModel() {
  const v = POINTS.map((_, i) => vertex(i));
  return (
    <figure className="star">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={v.map((p) => p.join(",")).join(" ")} className="star-ring" />
        {v.map((a, i) =>
          v.slice(i + 2, i === 0 ? 4 : 5).map((b, j) => (
            <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="star-inner" />
          )),
        )}
      </svg>
      {POINTS.map((p, i) => (
        <div
          key={p.id}
          className="star-point"
          data-focus={p.focus || undefined}
          style={{ left: `${v[i][0]}%`, top: `${v[i][1]}%` }}
        >
          <b>{p.label}</b>
          <span>{p.ul}</span>
        </div>
      ))}
      <figcaption>
        Galbraith: mudar só a estrutura não basta. As cinco pontas precisam apontar para o
        mesmo lado.
      </figcaption>
    </figure>
  );
}
