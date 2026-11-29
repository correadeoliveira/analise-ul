import type { Metadata } from "next";
import { ContentStory } from "@/components/content/ContentStory";

export const metadata: Metadata = { title: "Conteúdo · União e Libertação" };

export default function ConteudoPage() {
  return <ContentStory />;
}
