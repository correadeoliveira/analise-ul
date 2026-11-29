import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Newsreader, Outfit } from "next/font/google";
import { Nav } from "@/components/Nav";
import "./globals.css";
import "./site.css";
import "./story.css";
import "./allocation.css";
import "./members.css";
import "./admin.css";
import "./insights.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "formulario-ul · União e Libertação",
  description:
    "História, painel, alocação por função, perfil de cada membro, organograma, produção de conteúdo e sustentabilidade a partir do Formularium da União e Libertação.",
  robots: { index: false, follow: false, nocache: true },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} ${newsreader.variable}`}>
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
