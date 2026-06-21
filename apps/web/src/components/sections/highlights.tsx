import Image from "next/image";

import { highlights } from "@/lib/content";
import { getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export function Highlights() {
  return (
    <Section id="why">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Why Veritas"
          title="An education engineered for outcomes"
          description="Every part of the Veritas experience is built around one question: will this make our graduates exceptional? Here's how we answer it."
        />

        <div className="grid auto-rows-[1fr] gap-5 md:grid-cols-3">
          {/* Feature tile with image */}
          <Reveal className="md:col-span-2 md:row-span-2">
            <article className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-2xl border border-border p-8 shadow-soft">
              <Image
                src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80"
                alt="Students working in the Veritas robotics and embedded-systems lab"
                fill
                sizes="(max-width: 768px) 100vw, 66vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="relative max-w-md text-white">
                <h3 className="font-serif text-2xl font-semibold">
                  Industry-grade labs, from day one
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">
                  GPU clusters, semiconductor fab access, EV powertrains, and BSL-2
                  bio labs — students build on the same tools industry runs on.
                </p>
              </div>
            </article>
          </Reveal>

          {highlights.map((item, i) => {
            const Icon = getIcon(item.icon);
            return (
              <Reveal key={item.title} delay={i * 0.05}>
                <article
                  className={cn(
                    "flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:shadow-lift hover:-translate-y-0.5"
                  )}
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-[1.35rem]" />
                  </span>
                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
