"use client";

import { type ReactNode, useEffect, useState } from "react";

export type ModelTab = { id: string; letter: string; name: string; content: ReactNode };

const PREFIX = "#opcao-";

export function ModelTabs({ tabs }: { tabs: ModelTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  useEffect(() => {
    const fromHash = () => {
      const { hash } = window.location;
      if (!hash.startsWith(PREFIX)) return;
      const id = hash.slice(PREFIX.length);
      if (tabs.some((t) => t.id === id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  const choose = (id: string) => {
    setActive(id);
    window.history.replaceState(null, "", `${PREFIX}${id}`);
  };

  return (
    <div className="mtabs">
      {tabs.map((t) => (
        <span key={t.id} id={`opcao-${t.id}`} className="mtabs-anchor" aria-hidden="true" />
      ))}
      <div className="mtabs-list" role="tablist" aria-label="Opções de organograma">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === current.id}
            aria-controls={`panel-${t.id}`}
            data-on={t.id === current.id || undefined}
            onClick={() => choose(t.id)}
          >
            <span className="mtabs-letter">{t.letter}</span>
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      <div
        className="mtabs-panel"
        role="tabpanel"
        id={`panel-${current.id}`}
        aria-labelledby={`tab-${current.id}`}
      >
        {current.content}
      </div>
    </div>
  );
}
