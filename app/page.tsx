import { Suspense } from "react";
import { Dashboard } from "@/components/Dashboard";

export default function Page() {
  return (
    <Suspense fallback={<p className="empty">Abrindo o registro.</p>}>
      <Dashboard />
    </Suspense>
  );
}
