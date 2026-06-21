import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GraduationCap, PlayCircle, Star } from "lucide-react";

import type { Stat } from "@/lib/content";
import { fallbackLanding, type HeroContent } from "@/lib/cms";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/ui/count-up";

export function Hero({
  hero = fallbackLanding.hero,
  stats = fallbackLanding.stats,
}: {
  hero?: HeroContent;
  stats?: Stat[];
}) {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* Background mesh — a single tasteful radial, not a cheap gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-[-10%] h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
        <div className="absolute right-[-10%] top-[20%] h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl dark:bg-gold/10" />
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse 80% 50% at 50% 0%, black 40%, transparent 80%)",
          }}
        />
      </div>

      <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col items-start gap-7">
          <Reveal>
            <Badge variant="gold" className="gap-2">
              <Star className="size-3.5 fill-current" />
              {hero.eyebrow}
            </Badge>
          </Reveal>

          <Reveal delay={0.05}>
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.75rem]">
              Where ambition
              <br />
              meets{" "}
              <span className="relative whitespace-nowrap text-primary">
                excellence
                <svg
                  aria-hidden
                  viewBox="0 0 300 12"
                  className="absolute -bottom-1 left-0 w-full text-gold"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9 C 80 2, 220 2, 298 8"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
              {hero.subtitle}
            </p>
          </Reveal>

          <Reveal delay={0.15} className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href={hero.primaryCtaHref}>
                {hero.primaryCtaLabel}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={hero.secondaryCtaHref}>
                <PlayCircle className="size-4" />
                {hero.secondaryCtaLabel}
              </Link>
            </Button>
          </Reveal>

          {/* Proof above the fold */}
          <Reveal
            delay={0.2}
            className="mt-4 grid w-full max-w-lg grid-cols-3 gap-6 border-t border-border pt-6"
          >
            {stats.slice(0, 3).map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span className="font-serif text-2xl font-semibold sm:text-3xl">
                  <CountUp
                    value={stat.value}
                    decimals={stat.decimals}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </span>
                <span className="text-xs leading-tight text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </Reveal>
        </div>

        {/* Hero visual */}
        <Reveal delay={0.1} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border shadow-lift">
            <Image
              src={hero.imageUrl}
              alt="Veritas graduates celebrating at convocation"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>

          {/* Floating credibility card */}
          <div className="absolute -bottom-6 -left-6 hidden w-60 rounded-2xl border border-border bg-card/90 p-4 shadow-lift backdrop-blur-md sm:block">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <GraduationCap className="size-5" />
              </span>
              <div className="flex flex-col">
                <span className="font-serif text-xl font-semibold leading-none">
                  <CountUp value={27} suffix="k+" />
                </span>
                <span className="text-xs text-muted-foreground">
                  Alumni across 40+ countries
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
