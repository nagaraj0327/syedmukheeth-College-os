import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";

import { stats as seedStats, type Stat } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Container, Section } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/ui/count-up";

export function Placements({ items = seedStats }: { items?: Stat[] }) {
  return (
    <Section id="placements">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-16 text-primary-foreground shadow-lift sm:px-12 lg:px-16">
          {/* subtle texture */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
          <div className="absolute -right-16 -top-16 size-64 rounded-full bg-gold/20 blur-3xl" />

          <div className="relative flex flex-col gap-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <Reveal className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
                  <TrendingUp className="size-3.5" />
                  Placements 2025
                </span>
                <h2 className="mt-4 font-serif text-3xl font-semibold sm:text-4xl">
                  Outcomes that change lives
                </h2>
                <p className="mt-3 text-base leading-relaxed text-primary-foreground/80">
                  A dedicated placement cell, year-round industry engagement, and
                  alumni who hire — the result is one of the strongest records in
                  the country.
                </p>
              </Reveal>

              <Reveal delay={0.1}>
                <Button variant="gold" size="lg" asChild>
                  <Link href="/placements">
                    See the full report
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </Reveal>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/15 pt-10 lg:grid-cols-4">
              {items.map((stat, i) => (
                <Reveal key={stat.label} delay={i * 0.05}>
                  <div className="flex flex-col gap-1.5">
                    <span className="font-serif text-4xl font-semibold sm:text-5xl">
                      <CountUp
                        value={stat.value}
                        decimals={stat.decimals}
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                      />
                    </span>
                    <span className="text-sm text-primary-foreground/75">
                      {stat.label}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
