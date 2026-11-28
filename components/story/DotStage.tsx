"use client";

import Link from "next/link";
import { useSize } from "@/components/story/useStep";
import { initials, people } from "@/lib/dataset";
import type { Person } from "@/lib/types";

export type Tone = "on" | "off" | "warn" | "quiet";

export type DotLayout = {
  groups: { key: string; label: string }[];
  assign: (p: Person) => string;
  tone?: (p: Person) => Tone;
  caption?: string;
};

const BASE_STEP = 38;
const BASE_DOT = 30;
const ROW_PAD = 16;

type Placed = { x: number; y: number };

function place(layout: DotLayout, width: number, height: number) {
  const members = layout.groups.map((g) =>
    people
      .filter((p) => layout.assign(p) === g.key)
      .sort((a, b) => {
        const ta = layout.tone?.(a) === "on" ? 0 : 1;
        const tb = layout.tone?.(b) === "on" ? 0 : 1;
        return ta - tb || a.name.localeCompare(b.name, "pt-BR");
      }),
  );
  const visible = layout.groups
    .map((g, i) => ({ ...g, members: members[i] }))
    .filter((g) => g.members.length > 0);

  const pos = new Map<string, Placed>();
  const labels: { key: string; label: string; n: number; top: number; h: number }[] = [];
  if (width === 0 || height === 0) return { pos, labels, scale: 1, labelW: 0 };

  if (visible.length === 1) {
    const perLine = Math.max(4, Math.min(8, Math.floor(width / (BASE_STEP * 1.5))));
    const step = BASE_STEP * 1.5;
    const lines = Math.ceil(visible[0].members.length / perLine);
    const left = (width - perLine * step) / 2;
    const top = (height - lines * step) / 2;
    visible[0].members.forEach((p, j) => {
      pos.set(p.id, {
        x: left + (j % perLine) * step,
        y: top + Math.floor(j / perLine) * step,
      });
    });
    return { pos, labels, scale: 1.3, labelW: 0 };
  }

  const labelW = Math.min(Math.max(width * 0.36, 110), 230);
  const dotsW = width - labelW - 12;
  const perLine = Math.max(3, Math.floor(dotsW / BASE_STEP));
  const rowHeights = visible.map(
    (g) => Math.ceil(g.members.length / perLine) * BASE_STEP + ROW_PAD,
  );
  const total = rowHeights.reduce((a, b) => a + b, 0);
  const scale = Math.min(1, height / total);
  const step = BASE_STEP * scale;
  let top = Math.max(0, (height - total * scale) / 2);

  visible.forEach((g, i) => {
    const h = rowHeights[i] * scale;
    labels.push({ key: g.key, label: g.label, n: g.members.length, top, h });
    g.members.forEach((p, j) => {
      pos.set(p.id, {
        x: labelW + 12 + (j % perLine) * step,
        y: top + (ROW_PAD * scale) / 2 + Math.floor(j / perLine) * step,
      });
    });
    top += h;
  });

  return { pos, labels, scale, labelW };
}

export function DotStage({ layout, stepKey }: { layout: DotLayout; stepKey: string }) {
  const { ref, width, height } = useSize<HTMLDivElement>();
  const { pos, labels, scale, labelW } = place(layout, width, height);
  const dot = BASE_DOT * scale;

  return (
    <div className="stage-canvas" ref={ref}>
      {labels.map((l) => (
        <div
          key={`${stepKey}-${l.key}`}
          className="stage-label"
          style={{ top: l.top, height: l.h, width: labelW }}
        >
          <span>{l.label}</span>
          <b>{l.n}</b>
        </div>
      ))}
      {people.map((p) => {
        const at = pos.get(p.id);
        const tone = layout.tone?.(p) ?? "on";
        return (
          <Link
            key={p.id}
            href={`/membros/${p.id}`}
            className="dot"
            data-tone={tone}
            data-hidden={at ? undefined : true}
            aria-label={p.name}
            data-name={p.name}
            style={{
              width: dot,
              height: dot,
              fontSize: Math.max(8, 10 * scale),
              transform: `translate(${at?.x ?? width / 2}px, ${at?.y ?? height / 2}px)`,
            }}
          >
            {initials(p.name)}
          </Link>
        );
      })}
    </div>
  );
}
