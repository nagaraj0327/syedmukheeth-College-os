import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Placements } from "@/components/sections/placements";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { Testimonials } from "@/components/sections/testimonials";

export const metadata: Metadata = {
  title: "Placements",
  description:
    "94.3% placement rate, ₹46.2 LPA highest package, and 380+ recruiters. See how Veritas turns degrees into careers.",
};

export default function PlacementsPage() {
  return (
    <>
      <PageHero
        eyebrow="Placements 2025"
        title="A placement record that speaks for itself"
        description="Year-round industry engagement, a dedicated placement cell, and an alumni network that hires — turning ambition into offers."
        crumbs={[{ label: "Placements" }]}
      />
      <Placements />
      <LogoMarquee />
      <Testimonials />
    </>
  );
}
