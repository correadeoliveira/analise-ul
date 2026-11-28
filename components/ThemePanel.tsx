import Link from "next/link";
import { BarList } from "@/components/BarList";
import {
  countThemes,
  parseThemeKey,
  quotes,
  themeField,
  themeLabel,
  type TextField,
} from "@/lib/themes";
import type { Person } from "@/lib/types";

export function ThemePanel({
  field,
  people,
  selected,
  onSelect,
}: {
  field: TextField;
  people: Person[];
  selected: string | null;
  onSelect: (key: string) => void;
}) {
  const def = themeField(field);
  const rows = countThemes(people, field);
  const parsed = selected ? parseThemeKey(selected) : null;
  const themeId = parsed?.field === field ? parsed.theme : null;
  const list = quotes(people, field, themeId);
  const answered = people.filter((p) => Boolean(p[field])).length;

  return (
    <section className="panel" aria-labelledby={`theme-${field}`}>
      <div className="panel-head">
        <div>
          <h2 id={`theme-${field}`}>{def.label}</h2>
          <p>
            {def.question} {answered} de {people.length} responderam. Clique num tema para
            recortar.
          </p>
        </div>
      </div>
      <BarList
        rows={rows.map((r) => ({ key: r.key, label: r.label, n: r.n }))}
        max={Math.max(1, answered)}
        selected={selected}
        onSelect={onSelect}
        gapKeys={rows.filter((r) => r.neutral).map((r) => r.key)}
      />
      <div className="quote-list">
        {list.length === 0 ? (
          <p className="empty">Sem respostas neste recorte.</p>
        ) : (
          list.map((q) => (
            <blockquote key={q.personId} className="quote">
              <p>{q.text}</p>
              <footer>
                <Link href={`/membros/${q.personId}`}>{q.name}</Link>
                {q.themes.map((t) => (
                  <span key={t} className="tag">
                    {themeLabel(field, t)}
                  </span>
                ))}
              </footer>
            </blockquote>
          ))
        )}
      </div>
    </section>
  );
}
