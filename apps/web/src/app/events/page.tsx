import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { Happenings } from "@/components/sections/happenings";

export const metadata: Metadata = {
  title: "Events & News",
  description:
    "Hackathons, guest lectures, cultural festivals, and the latest from the Veritas newsroom.",
};

export default function EventsPage() {
  return (
    <>
      <PageHero
        eyebrow="Events & News"
        title="There's always something on"
        description="From flagship hackathons to guest lectures and cultural carnivals — here's what's happening across campus."
        crumbs={[{ label: "Events" }]}
      />
      <Happenings />
    </>
  );
}
