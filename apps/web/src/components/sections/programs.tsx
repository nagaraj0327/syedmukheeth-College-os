import Link from "next/link";
import { ArrowUpRight, Clock, Users } from "lucide-react";

import { programs as seedPrograms, type Program } from "@/lib/content";
import { getIcon } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export function Programs({ items = seedPrograms }: { items?: Program[] }) {
  return (
    <Section id="programs" className="bg-muted/30">
      <Container className="flex flex-col gap-14">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Academics"
            title="Programs that open doors"
            description="Undergraduate and postgraduate degrees designed with industry, accredited for rigor, and taught by faculty who've shipped in the real world."
          />
          <Reveal delay={0.1}>
            <Button variant="outline" asChild>
              <Link href="/academics">
                Explore all programs
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((program, i) => {
            const Icon = getIcon(program.icon);
            return (
              <Reveal key={program.title} delay={(i % 3) * 0.05}>
                <Link
                  href="/academics"
                  className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-6" />
                    </span>
                    <Badge variant="muted">{program.level}</Badge>
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="text-lg font-semibold leading-snug">
                      {program.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {program.description}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-3.5" />
                      {program.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="size-3.5" />
                      {program.seats} seats
                    </span>
                    <ArrowUpRight className="ml-auto size-4 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
