import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/Dashboard";

export const metadata: Metadata = { title: "Painel · União e Libertação" };

export default function PainelPage() {
  return (
    <Suspense fallback={<p className="empty">Abrindo o painel.</p>}>
      <Dashboard />
    </Suspense>
  );
}
