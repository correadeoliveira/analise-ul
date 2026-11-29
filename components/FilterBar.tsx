import { meta, people } from "@/lib/dataset";
import { shortLabel } from "@/lib/labels";
import { SEGMENTS } from "@/lib/segments";
import { themeFields, themeKey } from "@/lib/themes";
import { TIER_IDS, TIER_LABEL } from "@/lib/tiers";
import type { Filters } from "@/lib/types";

function options(values: (string | null | undefined)[]) {
  return [...new Set(values.filter((v): v is string => Boolean(v)))].sort((a, b) =>
    shortLabel(a).localeCompare(shortLabel(b), "pt-BR"),
  );
}

export function FilterBar({
  filters,
  onChange,
  onClear,
}: {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onClear: () => void;
}) {
  const formacoes = options(people.map((p) => p.formacao));
  const compromissos = options(people.map((p) => p.compromisso));
  const situacoes = options(people.map((p) => p.situacaoFrentes));
  const donativos = options(people.map((p) => p.dmSituacao));

  return (
    <div className="filters">
      <label>
        Busca
        <input
          className="search"
          value={filters.q}
          onChange={(e) => onChange({ q: e.target.value })}
          placeholder="Nome ou ocupação"
        />
      </label>
      <label>
        Formação
        <select
          value={filters.formacao ?? ""}
          onChange={(e) => onChange({ formacao: e.target.value || null })}
        >
          <option value="">Todas</option>
          {formacoes.map((v) => (
            <option key={v} value={v}>
              {shortLabel(v)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Compromisso
        <select
          value={filters.compromisso ?? ""}
          onChange={(e) => onChange({ compromisso: e.target.value || null })}
        >
          <option value="">Todos</option>
          {compromissos.map((v) => (
            <option key={v} value={v}>
              {shortLabel(v)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Situação na frente
        <select
          value={filters.situacao ?? ""}
          onChange={(e) => onChange({ situacao: e.target.value || null })}
        >
          <option value="">Todas</option>
          {situacoes.map((v) => (
            <option key={v} value={v}>
              {shortLabel(v)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Donativo
        <select
          value={filters.donativo ?? ""}
          onChange={(e) => onChange({ donativo: e.target.value || null })}
        >
          <option value="">Todos</option>
          {donativos.map((v) => (
            <option key={v} value={v}>
              {shortLabel(v)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Distintivo
        <select
          value={filters.distintivo ?? ""}
          onChange={(e) => onChange({ distintivo: e.target.value || null })}
        >
          <option value="">Todos</option>
          <option value="sim">Com distintivo</option>
          <option value="nao">Sem distintivo</option>
        </select>
      </label>
      <label>
        Região
        <select
          value={filters.regiao ?? ""}
          onChange={(e) => onChange({ regiao: e.target.value || null })}
        >
          <option value="">Todas</option>
          {meta.regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Frente
        <select
          value={filters.frente ?? ""}
          onChange={(e) => onChange({ frente: e.target.value || null })}
        >
          <option value="">Todas</option>
          {meta.fronts.map((front) => (
            <option key={front.id} value={front.id}>
              {front.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tempo
        <select
          value={filters.tempo ?? ""}
          onChange={(e) => onChange({ tempo: e.target.value || null })}
        >
          <option value="">Todos</option>
          {TIER_IDS.map((id) => (
            <option key={id} value={id}>
              {TIER_LABEL[id]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Qualidade
        <select
          value={filters.qualidade ?? ""}
          onChange={(e) => onChange({ qualidade: e.target.value || null })}
        >
          <option value="">Todas</option>
          {TIER_IDS.map((id) => (
            <option key={id} value={id}>
              {TIER_LABEL[id]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Perfil
        <select
          value={filters.perfil ?? ""}
          onChange={(e) => onChange({ perfil: e.target.value || null })}
        >
          <option value="">Todos</option>
          {SEGMENTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tema das respostas
        <select
          value={filters.tema ?? ""}
          onChange={(e) => onChange({ tema: e.target.value || null })}
        >
          <option value="">Todos</option>
          {themeFields.map((field) => (
            <optgroup key={field.id} label={field.label}>
              {field.themes.map((t) => (
                <option key={t.id} value={themeKey(field.id, t.id)}>
                  {t.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {filters.pedido ? (
        <button
          type="button"
          className="chip"
          data-on="true"
          onClick={() => onChange({ pedido: null })}
          title="Tirar este recorte"
        >
          {shortLabel(filters.pedido.split("|")[1])} ×
        </button>
      ) : null}
      <button type="button" className="chip" onClick={onClear}>
        Limpar recorte
      </button>
    </div>
  );
}
