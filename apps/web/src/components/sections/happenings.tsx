import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";

import {
  events as seedEvents,
  news as seedNews,
  type EventItem,
  type NewsItem,
} from "@/lib/content";
import { Badge } from "@/components/ui/badge";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export function Happenings({
  events = seedEvents,
  news = seedNews,
}: {
  events?: EventItem[];
  news?: NewsItem[];
}) {
  return (
    <Section id="happenings" className="bg-muted/30">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Happening at Veritas"
          title="There's always something on"
          description="From flagship hackathons to guest lectures and cultural carnivals — campus rarely sleeps."
        />

        <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
          {/* Upcoming events */}
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Upcoming events</h3>
              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                All events <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <ul className="flex flex-col gap-3">
              {events.map((event, i) => (
                <Reveal as="li" key={event.title} delay={i * 0.05}>
                  <Link
                    href="/events"
                    className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="font-serif text-xl font-semibold leading-none">
                        {event.day}
                      </span>
                      <span className="text-[0.65rem] font-semibold uppercase tracking-wide">
                        {event.month}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Badge variant="muted" className="w-fit">
                        {event.category}
                      </Badge>
                      <span className="font-medium leading-snug">
                        {event.title}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="size-3.5" />
                        {event.location}
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>

          {/* Latest news */}
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Latest news</h3>
              <Link
                href="/events#news"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Newsroom <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <ul className="flex flex-col gap-3">
              {news.map((item, i) => (
                <Reveal as="li" key={item.title} delay={i * 0.05}>
                  <Link
                    href="/events#news"
                    className="group flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Badge variant="gold">{item.category}</Badge>
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" />
                        {item.date}
                      </span>
                    </div>
                    <span className="font-medium leading-snug group-hover:text-primary">
                      {item.title}
                    </span>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.excerpt}
                    </p>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
