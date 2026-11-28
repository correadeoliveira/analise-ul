import type { Metadata } from "next";
import { AllocationBoard } from "@/components/AllocationBoard";

export const metadata: Metadata = { title: "Alocação · União e Libertação" };

export default function AlocacaoPage() {
  return <AllocationBoard />;
}
