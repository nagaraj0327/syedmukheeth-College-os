import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Gallery } from "@/components/sections/gallery";
import { Testimonials } from "@/components/sections/testimonials";

export const metadata: Metadata = {
  title: "Campus Life",
  description:
    "200 acres of studios, courts, residences, and community. Discover what life at Veritas really feels like.",
};

export default function CampusLifePage() {
  return (
    <>
      <PageHero
        eyebrow="Campus Life"
        title="More than a campus — a community"
        description="Sports, societies, residences, and the friendships that outlast the degree. This is where ambition finds its people."
        crumbs={[{ label: "Campus Life" }]}
      />
      <Gallery />
      <Testimonials />
    </>
  );
}
