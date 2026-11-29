import type { Metadata } from "next";
import { RevenueStory } from "@/components/revenue/RevenueStory";

export const metadata: Metadata = { title: "Sustentabilidade · União e Libertação" };

export default function SustentabilidadePage() {
  return <RevenueStory />;
}
