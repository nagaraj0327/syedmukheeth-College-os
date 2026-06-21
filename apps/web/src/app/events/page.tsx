import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { EventsListing } from "@/components/sections/events-listing";
import { getEvents, getNews, splitEvents } from "@/lib/events";

export const metadata: Metadata = {
  title: "Events & News",
  description:
    "Hackathons, guest lectures, cultural festivals, and the latest from the Veritas newsroom.",
};

export default async function EventsPage() {
  const [events, news] = await Promise.all([getEvents(), getNews()]);
  const { upcoming, past } = splitEvents(events);

  return (
    <>
      <PageHero
        eyebrow="Events & News"
        title="There's always something on"
        description="From flagship hackathons to guest lectures and cultural carnivals - here's what's happening across campus."
        crumbs={[{ label: "Events" }]}
      />
      <EventsListing upcoming={upcoming} past={past} news={news} />
    </>
  );
}
