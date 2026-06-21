import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Container, Section } from "@/components/section";
import { getLibrary } from "@/lib/library";
import { LibraryCatalog } from "@/components/sections/library-catalog";

export const metadata: Metadata = {
  title: "Digital Library",
  description:
    "Ebooks, lecture notes, journals, and previous question papers - the Veritas digital library.",
};

export default async function LibraryPage() {
  const items = await getLibrary();

  return (
    <>
      <PageHero
        eyebrow="Digital Library"
        title="Knowledge, on demand"
        description="Ebooks, curated lecture notes, journals, and a searchable archive of question papers - browse the full catalog below."
        crumbs={[{ label: "Library" }]}
      />
      <Section>
        <Container>
          <LibraryCatalog items={items} />
        </Container>
      </Section>
    </>
  );
}
