import type { Metadata } from "next";
import { AdminStory } from "@/components/admin/AdminStory";

export const metadata: Metadata = { title: "Administrativo · União e Libertação" };

export default function AdministrativoPage() {
  return <AdminStory />;
}
