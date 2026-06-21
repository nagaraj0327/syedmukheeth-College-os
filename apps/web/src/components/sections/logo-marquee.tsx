import { recruiters as seedRecruiters, type Recruiter } from "@/lib/content";
import { Container } from "@/components/section";

export function LogoMarquee({
  items = seedRecruiters,
}: {
  items?: Recruiter[];
}) {
  // Duplicate the list so the -50% translate loop is seamless.
  const row = [...items, ...items];

  return (
    <section className="border-y border-border bg-muted/30 py-10">
      <Container>
        <p className="mb-7 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Our graduates build careers at the world&apos;s best
        </p>
      </Container>

      <div
        className="group relative flex overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="flex shrink-0 animate-[marquee_36s_linear_infinite] items-center gap-12 pr-12 group-hover:[animation-play-state:paused] motion-reduce:animate-none sm:gap-16 sm:pr-16">
          {row.map((r, i) => (
            <span
              key={`${r.name}-${i}`}
              className="select-none whitespace-nowrap font-serif text-xl font-semibold text-muted-foreground/70 transition-colors hover:text-foreground sm:text-2xl"
            >
              {r.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
