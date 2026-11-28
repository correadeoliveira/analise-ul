"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Índice da etapa que cruza a faixa central da tela. Cada etapa registra seu
 * elemento com `ref(i)`.
 */
export function useStep(count: number) {
  const [active, setActive] = useState(0);
  const nodes = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    // No celular o palco ocupa o topo; a leitura acontece na metade de baixo.
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.step);
          if (!Number.isNaN(index)) setActive(index);
        }
      },
      {
        rootMargin: narrow ? "-68% 0px -28% 0px" : "-45% 0px -45% 0px",
        threshold: 0,
      },
    );
    for (const node of nodes.current) if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [count]);

  const ref = (index: number) => (node: HTMLElement | null) => {
    nodes.current[index] = node;
  };

  return { active, ref };
}

export function useSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, ...size };
}
