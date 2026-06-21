import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Programs } from "@/components/sections/programs";
import { Highlights } from "@/components/sections/highlights";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Explore undergraduate and postgraduate programs at Veritas - accredited, industry-aligned, and research-driven.",
};

export default function AcademicsPage() {
  return (
    <>
      <PageHero
        eyebrow="Academics"
        title="Programs engineered for the careers of tomorrow"
        description="Rigorous, accredited, and built with industry - choose from undergraduate and postgraduate degrees across engineering, sciences, and management."
        crumbs={[{ label: "Academics" }]}
      />
      <Programs />
      <Highlights />
    </>
  );
}
