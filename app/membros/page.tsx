import type { Metadata } from "next";
import { MemberGrid } from "@/components/members/MemberGrid";

export const metadata: Metadata = { title: "Membros · União e Libertação" };

export default function MembrosPage() {
  return <MemberGrid />;
}
