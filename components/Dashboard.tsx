"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityMatrix } from "@/components/ActivityMatrix";
import { BarList } from "@/components/BarList";
import { ChoicePanel } from "@/components/ChoicePanel";
import { Crosstab } from "@/components/Crosstab";
import { NeedsCross } from "@/components/NeedsCross";
import { ThemePanel } from "@/components/ThemePanel";
import { FilterBar } from "@/components/FilterBar";
import { Heatmap } from "@/components/Heatmap";
import { PeopleList } from "@/components/PeopleList";
import { PersonSheet } from "@/components/PersonSheet";
import { SelfRating } from "@/components/SelfRating";
import { SupplyDemand } from "@/components/SupplyDemand";
import { TierGrid } from "@/components/TierGrid";
import { WeekGrid } from "@/components/WeekGrid";
import { EMPTY_FILTERS, meta, people, skillById } from "@/lib/dataset";
import {
  applyFilters,
  filtersFromSearch,
  searchFromFilters,
  toggleFilter,
} from "@/lib/filters";
import { shortLabel } from "@/lib/labels";
import { segmentCounts } from "@/lib/segments";
import { countBy, countFronts } from "@/lib/stats";
import { themeNote } from "@/lib/themes";
import type { TierId } from "@/lib/tiers";
import type { Filters } from "@/lib/types";

export function Dashboard() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters = useMemo(() => filtersFromSearch(params), [params]);

  const write = useCallback(
    (next: Filters) => {
      const qs = searchFromFilters(next);
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const patch = useCallback(
    (partial: Partial<Filters>) => write({ ...filters, ...partial }),
    [filters, write],
  );

  const visible = useMemo(() => applyFilters(people, filters), [filters]);
  const selected = people.find((p) => p.id === filters.pessoa) ?? null;

  useEffect(() => {
    if (!filters.pessoa) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") patch({ pessoa: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filters.pessoa, patch]);

  const [relative, setRelative] = useState(false);

  const fronts = countFronts(visible);
  const donativo = countBy(visible, (p) => p.dmSituacao);
  const regions = meta.regions.map((r) => ({
    key: r.id,
    label: r.label,
    n: visible.filter((p) => p.region === r.id).length,
  }));

  const skillCaption = filters.skill
    ? `Notas 4 ou 5 em ${skillById(filters.skill)?.label ?? filters.skill}.`
    : relative
      ? "Cor pela distância da média da própria pessoa: forte é o ponto alto dela, rosado o ponto baixo."
      : "Nota de 1 a 5. Clique numa habilidade para ver quem se deu 4 ou 5.";

  return (
    <div className="page">
      <a className="skip" href="#registro">
        Ir ao registro
      </a>
      <header className="page-head">
        <p className="eyebrow">Painel</p>
        <h1>Tudo o que os membros responderam, com recorte cruzado</h1>
        <p>
          Cada clique num gráfico recorta todos os outros. O recorte fica no
          endereço da página, então dá para compartilhar.
        </p>
      </header>

      <FilterBar
        filters={filters}
        onChange={patch}
        onClear={() => write({ ...EMPTY_FILTERS, pessoa: filters.pessoa })}
      />

      <div className="pair">
        <section className="panel" aria-labelledby="perfil-title">
          <div className="panel-head">
            <div>
              <h2 id="perfil-title">Perfis de engajamento</h2>
              <p>
                Situação nas frentes, pedido de retomada e donativo. Clique para
                recortar.
              </p>
            </div>
          </div>
          <BarList
            rows={segmentCounts(visible).map((s) => ({
              key: s.id,
              label: s.label,
              n: s.n,
            }))}
            max={Math.max(1, visible.length)}
            selected={filters.perfil}
            onSelect={(key) => write(toggleFilter(filters, "perfil", key))}
            gapKeys={["discernimento"]}
          />
        </section>
        <ChoicePanel
          id="apoio"
          title="Onde pedem apoio da UL"
          caption="Pode marcar mais de um. Clique para recortar."
          field="apoio"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
      </div>

      <div className="main" id="registro">
        <section className="panel" aria-labelledby="heat-title">
          <div className="panel-head">
            <div>
              <h2 id="heat-title">Notas de habilidade por pessoa</h2>
              <p>{skillCaption}</p>
            </div>
            <div className="heat-mode" role="group" aria-label="Escala das notas">
              <button
                type="button"
                className="chip"
                data-on={!relative}
                aria-pressed={!relative}
                onClick={() => setRelative(false)}
              >
                Nota dada
              </button>
              <button
                type="button"
                className="chip"
                data-on={relative}
                aria-pressed={relative}
                onClick={() => setRelative(true)}
              >
                Relativa à pessoa
              </button>
            </div>
          </div>
          <Heatmap
            people={visible}
            selectedId={filters.pessoa}
            skillFilter={filters.skill}
            relative={relative}
            onPerson={(id) =>
              patch({ pessoa: filters.pessoa === id ? null : id })
            }
            onSkill={(id) => write(toggleFilter(filters, "skill", id))}
          />
        </section>
        <section className="panel people" aria-labelledby="people-title">
          <div className="panel-head">
            <h2 id="people-title">Pessoas</h2>
          </div>
          <PeopleList
            people={visible}
            selectedId={filters.pessoa}
            onSelect={(id) =>
              patch({ pessoa: filters.pessoa === id ? null : id })
            }
          />
        </section>
      </div>

      <h2 className="section-title">Vozes: o que esperam e o que a UL pode melhorar</h2>
      <div className="pair">
        <ThemePanel
          field="expectativas"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
        <ThemePanel
          field="favorecer"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
      </div>

      <section className="panel" aria-labelledby="cross-title">
        <div className="panel-head">
          <div>
            <h2 id="cross-title">Necessidades por perfil</h2>
            <p>
              Parcela de cada perfil que marcou cada pedido de apoio. Cores mais
              fortes indicam pedidos mais concentrados. Clique num perfil para
              recortar.
            </p>
          </div>
        </div>
        <NeedsCross
          people={visible}
          perfil={filters.perfil}
          onPerfil={(id) => write(toggleFilter(filters, "perfil", id))}
        />
      </section>

      <section className="panel" aria-labelledby="sd-title">
        <div className="panel-head">
          <div>
            <h2 id="sd-title">Pedidos de apoio contra quem pode atender</h2>
            <p>
              Pedidos vêm do recorte; quem pode atender vem da UL inteira, pelas
              notas e pela formação declarada. Clique numa linha para ver os nomes.
            </p>
          </div>
        </div>
        <SupplyDemand people={visible} />
      </section>

      <div className="trio">
        <ChoicePanel
          id="motivacoes"
          title="O que os motiva"
          caption="Pode marcar mais de um."
          field="motivacoes"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
        <ChoicePanel
          id="acompanhamento"
          title="Como querem ser acompanhados"
          caption="Formato preferido para o suporte na fé."
          field="acompanhamento"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
        <ChoicePanel
          id="comunicados"
          title="Por onde querem receber avisos"
          caption="Meios preferidos para comunicados."
          field="comunicados"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
      </div>

      <div className="pair">
        <ChoicePanel
          id="dimensoes"
          title="Dimensões de maior interesse"
          caption="O que mais desperta interesse na caminhada atual."
          field="dimensoes"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
        <ChoicePanel
          id="responsabilidades"
          title="O que mais ocupa o tempo fora do trabalho"
          caption="Responsabilidades pessoais e familiares declaradas."
          field="responsabilidades"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
      </div>

      <h2 className="section-title">Talentos, frentes e tempo</h2>

      <section className="panel" aria-labelledby="matrix-title">
        <div className="panel-head">
          <div>
            <h2 id="matrix-title">Habilidades por atividade</h2>
            <p>
              Número de pessoas da frente com nota 4 ou 5. Contorno: habilidades
              que a frente usa. Clique na célula para recortar.
            </p>
          </div>
        </div>
        <ActivityMatrix
          people={visible}
          frontFilter={filters.frente}
          skillFilter={filters.skill}
          onCell={(frontId, skillId) => {
            if (filters.frente === frontId && filters.skill === skillId) {
              patch({ frente: null, skill: null });
            } else {
              patch({ frente: frontId, skill: skillId });
            }
          }}
        />
      </section>

      <section className="panel" aria-labelledby="week-title">
        <div className="panel-head">
          <div>
            <h2 id="week-title">Quando cada um está livre</h2>
            <p>Número de pessoas livres em cada faixa. Clique para recortar.</p>
          </div>
        </div>
        <WeekGrid
          people={visible}
          dia={filters.dia}
          periodo={filters.periodo}
          onSelect={(day, period) => {
            if (filters.dia === day && filters.periodo === period) {
              patch({ dia: null, periodo: null });
            } else {
              patch({ dia: day, periodo: period });
            }
          }}
        />
      </section>

      <section className="panel" aria-labelledby="tier-title">
        <div className="panel-head">
          <div>
            <h2 id="tier-title">Tempo e qualidade</h2>
            <p>
              Tempo: faixas livres na semana. Qualidade: média das notas de 1 a
              5. Terços iguais (8, 8 e 7). Clique na célula para recortar; no
              nome para abrir a ficha.
            </p>
          </div>
        </div>
        <TierGrid
          people={visible}
          selectedId={filters.pessoa}
          tempo={filters.tempo}
          qualidade={filters.qualidade}
          onCell={(tempo: TierId, qualidade: TierId) => {
            if (filters.tempo === tempo && filters.qualidade === qualidade) {
              patch({ tempo: null, qualidade: null });
            } else {
              patch({ tempo, qualidade });
            }
          }}
          onPerson={(id) =>
            patch({ pessoa: filters.pessoa === id ? null : id })
          }
        />
      </section>

      <section className="panel" aria-labelledby="sr-title">
        <div className="panel-head">
          <div>
            <h2 id="sr-title">Como cada um se avalia</h2>
            <p>
              Média e dispersão das notas que a pessoa se deu. Quem se dá notas
              altas em tudo não é necessariamente mais forte: é a régua dela.
            </p>
          </div>
        </div>
        <SelfRating
          people={visible}
          selectedId={filters.pessoa}
          onPerson={(id) =>
            patch({ pessoa: filters.pessoa === id ? null : id })
          }
        />
      </section>

      <div className="pair">
        <section className="panel" aria-labelledby="front-title">
          <div className="panel-head">
            <div>
              <h2 id="front-title">Frentes pedidas</h2>
              <p>Uma pessoa pode marcar mais de uma. Clique para recortar.</p>
            </div>
          </div>
          <BarList
            rows={fronts}
            max={meta.n}
            selected={filters.frente}
            onSelect={(key) => write(toggleFilter(filters, "frente", key))}
          />
        </section>
        <section className="panel" aria-labelledby="dm-title">
          <div className="panel-head">
            <div>
              <h2 id="dm-title">Donativo mensal</h2>
              <p>Situação declarada. Clique para recortar.</p>
            </div>
          </div>
          <BarList
            rows={donativo.map((row) => ({
              ...row,
              label: shortLabel(row.label),
            }))}
            max={meta.n}
            selected={filters.donativo}
            onSelect={(key) => write(toggleFilter(filters, "donativo", key))}
          />
        </section>
      </div>

      <h2 className="section-title">Públicos, região e dinheiro</h2>
      <div className="trio">
        <ChoicePanel
          id="publicos"
          title="Com quem dialogam bem"
          caption="Públicos com quem a pessoa conversa com facilidade."
          field="publicos"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
        <ChoicePanel
          id="dm-prioridades"
          title="Onde querem que o donativo vá"
          caption="Pode marcar mais de uma prioridade."
          field="dmPrioridades"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
        <ChoicePanel
          id="dm-necessidade"
          title="Necessidades financeiras próprias"
          caption="Despesas ligadas à participação na UL."
          field="dmNecessidade"
          people={visible}
          filters={filters}
          onSelect={(key) => write(toggleFilter(filters, "pedido", key))}
        />
      </div>
      <div className="pair">
        <section className="panel" aria-labelledby="region-title">
          <div className="panel-head">
            <div>
              <h2 id="region-title">Onde moram</h2>
              <p>Região declarada. Pesa em encontros presenciais e duplas. Clique para recortar.</p>
            </div>
            <p className="legend">de {visible.length}</p>
          </div>
          <BarList
            rows={regions}
            max={Math.max(1, visible.length)}
            selected={filters.regiao}
            onSelect={(key) => write(toggleFilter(filters, "regiao", key))}
          />
        </section>
        <ThemePanel
          field="profissao"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
      </div>

      <h2 className="section-title">Dons e formas de contribuir</h2>
      <div className="pair">
        <ThemePanel
          field="dons"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
        <ThemePanel
          field="contribuir"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
      </div>

      <h2 className="section-title">Cruzar duas perguntas quaisquer</h2>
      <section className="panel" aria-labelledby="xt-title">
        <div className="panel-head">
          <div>
            <h2 id="xt-title">Explorador cruzado</h2>
            <p>
              Escolha uma pergunta para as linhas e outra para as colunas. A tabela
              respeita o recorte acima.
            </p>
          </div>
          <p className="legend">de {visible.length}</p>
        </div>
        <Crosstab people={visible} />
      </section>

      <h2 className="section-title">Ideias dos membros</h2>
      <div className="trio">
        <ThemePanel
          field="crescer"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
        <ThemePanel
          field="dmFortalecer"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
        <ThemePanel
          field="conteudoSemanal"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
      </div>
      <div className="pair">
        <ThemePanel
          field="recursoNaoUsado"
          people={visible}
          selected={filters.tema}
          onSelect={(key) => write(toggleFilter(filters, "tema", key))}
        />
        <section className="panel" aria-labelledby="method-title">
          <div className="panel-head">
            <h2 id="method-title">Como os temas foram codificados</h2>
          </div>
          <p className="method">{themeNote}</p>
        </section>
      </div>

      <p className="foot">
        {meta.note} {visible.length} de {meta.n} respostas neste recorte. Clicar
        recorta a lista.
      </p>

      {selected ? (
        <>
          <button
            type="button"
            className="backdrop"
            aria-label="Fechar ficha"
            onClick={() => patch({ pessoa: null })}
          />
          <PersonSheet
            person={selected}
            onClose={() => patch({ pessoa: null })}
          />
        </>
      ) : null}
    </div>
  );
}
