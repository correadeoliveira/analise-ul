"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import { ActivityMatrix } from "@/components/ActivityMatrix";
import { BarList } from "@/components/BarList";
import { FilterBar } from "@/components/FilterBar";
import { Heatmap } from "@/components/Heatmap";
import { Mark } from "@/components/Mark";
import { PeopleList } from "@/components/PeopleList";
import { PersonSheet } from "@/components/PersonSheet";
import { TierGrid } from "@/components/TierGrid";
import { WeekGrid } from "@/components/WeekGrid";
import { EMPTY_FILTERS, meta, people, skillById } from "@/lib/dataset";
import {
  applyFilters,
  filtersFromSearch,
  searchFromFilters,
  toggleFilter,
} from "@/lib/filters";
import { formatPeriod, shortLabel } from "@/lib/labels";
import { countBy, countFronts } from "@/lib/stats";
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

  const fronts = countFronts(visible);
  const donativo = countBy(visible, (p) => p.dmSituacao);

  const skillCaption = filters.skill
    ? `Notas 4 ou 5 em ${skillById(filters.skill)?.label ?? filters.skill}.`
    : "Nota de 1 a 5. Clique numa habilidade para ver quem se deu 4 ou 5.";

  return (
    <div className="page">
      <a className="skip" href="#registro">
        Ir ao registro
      </a>
      <header className="top">
        <div className="brand">
          <Mark />
          <div>
            <div className="brand-name">formulario-ul</div>
            <div className="brand-sub">
              União e Libertação · {formatPeriod(meta.periodStart, meta.periodEnd)}{" "}
              · {meta.n} respostas
            </div>
          </div>
        </div>
      </header>

      <FilterBar
        filters={filters}
        onChange={patch}
        onClear={() => write({ ...EMPTY_FILTERS, pessoa: filters.pessoa })}
      />

      <div className="main" id="registro">
        <section className="panel" aria-labelledby="heat-title">
          <div className="panel-head">
            <div>
              <h2 id="heat-title">Notas de habilidade por pessoa</h2>
              <p>{skillCaption}</p>
            </div>
            <p className="legend">
              {visible.length} {visible.length === 1 ? "pessoa" : "pessoas"}
            </p>
          </div>
          <Heatmap
            people={visible}
            selectedId={filters.pessoa}
            skillFilter={filters.skill}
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
