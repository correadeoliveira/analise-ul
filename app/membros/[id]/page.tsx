import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberProfile } from "@/components/members/MemberProfile";
import { people } from "@/lib/dataset";

export const dynamicParams = false;

export function generateStaticParams() {
  return people.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const person = people.find((p) => p.id === id);
  return { title: `${person?.name ?? "Membro"} · União e Libertação` };
}

export default async function MembroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const person = people.find((p) => p.id === id);
  if (!person) notFound();
  return <MemberProfile person={person} />;
}
