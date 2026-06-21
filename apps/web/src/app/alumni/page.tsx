import type { Metadata } from "next";
import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/layout/page-hero";
import { Container, Section } from "@/components/section";
import { Testimonials } from "@/components/sections/testimonials";

export const metadata: Metadata = {
  title: "Alumni Network",
  description:
    "27,000+ alumni across 40+ countries — mentorship, referrals, and lifelong connection.",
};

export default function AlumniPage() {
  return (
    <>
      <PageHero
        eyebrow="Alumni Network"
        title="Once Veritas, always Veritas"
        description="A 27,000-strong network across 40+ countries — mentoring students, opening doors, and giving back."
        crumbs={[{ label: "Alumni" }]}
      />
      <Testimonials />
      <Section className="bg-muted/30">
        <Container>
          <div className="mx-auto flex max-w-xl flex-col items-center gap-5 rounded-3xl border border-border bg-card p-12 text-center shadow-soft">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Users className="size-7" />
            </span>
            <h2 className="text-2xl font-semibold">The alumni directory is coming</h2>
            <p className="text-muted-foreground">
              Directory, mentorship matching, referrals, and alumni stories launch
              as a dedicated module in a later phase.
            </p>
            <Button asChild>
              <Link href="/contact">
                Get in touch
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
