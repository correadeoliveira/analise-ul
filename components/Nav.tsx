"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark } from "@/components/Mark";
import { meta } from "@/lib/dataset";
import { formatPeriod } from "@/lib/labels";

const TABS = [
  { href: "/", label: "História" },
  { href: "/painel", label: "Painel" },
  { href: "/alocacao", label: "Alocação" },
  { href: "/membros", label: "Membros" },
  { href: "/administrativo", label: "Administrativo" },
  { href: "/conteudo", label: "Conteúdo" },
  { href: "/sustentabilidade", label: "Sustentabilidade" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="nav">
      <Link href="/" className="brand">
        <Mark />
        <div>
          <div className="brand-name">União e Libertação</div>
          <div className="brand-sub">
            Formularium · {formatPeriod(meta.periodStart, meta.periodEnd)} ·{" "}
            {meta.n} respostas
          </div>
        </div>
      </Link>
      <nav aria-label="Seções">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="nav-tab"
            aria-current={isActive(pathname, tab.href) ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
