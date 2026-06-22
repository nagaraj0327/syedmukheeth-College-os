import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Users } from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { Highlights } from "@/components/sections/highlights";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { getIcon } from "@/lib/icons";
import { getCourses } from "@/lib/courses";

export const metadata: Metadata = {
  title: "Academics",
  description:
    "Explore undergraduate and postgraduate programs at Veritas - accredited, industry-aligned, and research-driven.",
};

export default async function AcademicsPage() {
  const courses = await getCourses();

  return (
    <>
      <PageHero
        eyebrow="Academics"
        title="Programs engineered for the careers of tomorrow"
        description="Rigorous, accredited, and built with industry - choose from undergraduate and postgraduate degrees across engineering, sciences, and management."
        crumbs={[{ label: "Academics" }]}
      />

      <Section id="programs" className="bg-muted/30">
        <Container className="flex flex-col gap-14">
          <SectionHeading
            align="left"
            eyebrow="Programs"
            title="Programs that open doors"
            description="Select a program to see the full curriculum overview, intake, duration, and department."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, i) => {
              const Icon = getIcon(course.icon);
              return (
                <Reveal key={course.id} delay={(i % 3) * 0.05}>
                  <Link
                    href={`/academics/${course.slug}`}
                    className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-6" />
                      </span>
                      <Badge variant="muted">{course.level}</Badge>
                    </div>

                    <div className="flex flex-col gap-2">
                      <h3 className="text-lg font-semibold leading-snug">
                        {course.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        {course.durationLabel}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="size-3.5" />
                        {course.seats} seats
                      </span>
                      <span className="ml-auto inline-flex items-center gap-1 font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                        Details <ArrowUpRight className="size-4" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>

      <Highlights />
    </>
  );
}
