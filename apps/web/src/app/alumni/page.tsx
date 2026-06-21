import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Container, Section, SectionHeading } from "@/components/section";
import { Testimonials } from "@/components/sections/testimonials";
import { AlumniDirectory } from "@/components/sections/alumni-directory";
import { getAlumni } from "@/lib/alumni";

export const metadata: Metadata = {
  title: "Alumni Network",
  description:
    "27,000+ alumni across 40+ countries - mentorship, referrals, and lifelong connection.",
};

export default async function AlumniPage() {
  const alumni = await getAlumni();

  return (
    <>
      <PageHero
        eyebrow="Alumni Network"
        title="Once Veritas, always Veritas"
        description="A 27,000-strong network across 40+ countries - mentoring students, opening doors, and giving back."
        crumbs={[{ label: "Alumni" }]}
      />
      <Testimonials />
      <Section className="bg-muted/30">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            align="left"
            eyebrow="Directory"
            title="Where Veritas takes you"
            description="Search and filter our alumni by batch and program."
          />
          <AlumniDirectory alumni={alumni} />
        </Container>
      </Section>
    </>
  );
}
