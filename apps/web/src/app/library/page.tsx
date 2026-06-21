import type { Metadata } from "next";
import Link from "next/link";
import { Library, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { Container, Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Digital Library",
  description:
    "Ebooks, lecture notes, and previous question papers — the Veritas digital library.",
};

export default function LibraryPage() {
  return (
    <>
      <PageHero
        eyebrow="Digital Library"
        title="Knowledge, on demand"
        description="Ebooks, curated lecture notes, and a searchable archive of question papers — coming as part of the platform rollout."
        crumbs={[{ label: "Library" }]}
      />
      <Section>
        <Container>
          <div className="mx-auto flex max-w-xl flex-col items-center gap-5 rounded-3xl border border-border bg-card p-12 text-center shadow-soft">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Library className="size-7" />
            </span>
            <h2 className="text-2xl font-semibold">Launching with the student portal</h2>
            <p className="text-muted-foreground">
              The full digital library — uploads, categories, downloads, and
              analytics — arrives alongside the authenticated student experience.
            </p>
            <Button asChild>
              <Link href="/academics">
                Explore academics
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
