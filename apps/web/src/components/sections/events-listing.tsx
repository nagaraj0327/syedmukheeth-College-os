import { CalendarDays, MapPin, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import type { EventEntry, NewsEntry } from "@/lib/events";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function dateParts(iso: string) {
  const d = new Date(iso);
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: MONTHS[d.getMonth()],
    time: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
  };
}

function newsDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function EventsListing({
  upcoming,
  past,
  news,
}: {
  upcoming: EventEntry[];
  past: EventEntry[];
  news: NewsEntry[];
}) {
  return (
    <>
      {/* Upcoming */}
      <Section>
        <Container className="flex flex-col gap-10">
          <SectionHeading align="left" eyebrow="What's on" title="Upcoming events" />
          {upcoming.length === 0 ? (
            <p className="text-muted-foreground">No upcoming events scheduled right now - check back soon.</p>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {upcoming.map((event, i) => {
                const { day, month, time } = dateParts(event.startsAt);
                return (
                  <Reveal key={event.id} delay={i * 0.05}>
                    <article className="flex h-full gap-5 rounded-2xl border border-border bg-card p-5 shadow-soft">
                      <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <span className="font-serif text-xl font-semibold leading-none">{day}</span>
                        <span className="text-[0.65rem] font-semibold uppercase tracking-wide">{month}</span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Badge variant="muted" className="w-fit">{event.category}</Badge>
                        <h3 className="font-semibold leading-snug">{event.title}</h3>
                        {event.description ? (
                          <p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>
                        ) : null}
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{event.location}</span>
                          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" />{time}</span>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </Container>
      </Section>

      {/* Past */}
      {past.length > 0 ? (
        <Section className="bg-muted/30">
          <Container className="flex flex-col gap-10">
            <SectionHeading align="left" eyebrow="Recap" title="Past events" />
            <ul className="flex flex-col gap-3">
              {past.map((event, i) => {
                const { day, month } = dateParts(event.startsAt);
                return (
                  <Reveal as="li" key={event.id} delay={i * 0.04}>
                    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
                      <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <span className="font-serif text-base font-semibold leading-none">{day}</span>
                        <span className="text-[0.6rem] font-semibold uppercase tracking-wide">{month}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium leading-snug">{event.title}</span>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="size-3.5" />{event.location} · {event.category}
                        </span>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          </Container>
        </Section>
      ) : null}

      {/* News */}
      <Section id="news">
        <Container className="flex flex-col gap-10">
          <SectionHeading align="left" eyebrow="Newsroom" title="Latest news" />
          {news.length === 0 ? (
            <p className="text-muted-foreground">No news yet.</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {news.map((item, i) => (
                <Reveal key={item.id} delay={i * 0.05}>
                  <article className="flex h-full flex-col gap-2 rounded-2xl border border-border bg-card p-5 shadow-soft">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <Badge variant="gold">{item.category}</Badge>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" />{newsDate(item.publishedAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold leading-snug">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{item.excerpt}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
