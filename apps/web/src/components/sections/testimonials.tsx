import Image from "next/image";
import { Quote } from "lucide-react";

import { testimonials as seedTestimonials, type Testimonial } from "@/lib/content";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export function Testimonials({
  items = seedTestimonials,
}: {
  items?: Testimonial[];
}) {
  return (
    <Section id="stories">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow="Student stories"
          title="The proof is in our people"
          description="Don't take our word for it. Here's what life after Veritas looks like, in the words of the people living it."
        />

        <div className="grid gap-5 lg:grid-cols-3">
          {items.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.07}>
              <figure className="flex h-full flex-col gap-6 rounded-2xl border border-border bg-card p-7 shadow-soft">
                <Quote className="size-8 text-gold" aria-hidden />
                <blockquote className="flex-1 text-[0.975rem] leading-relaxed text-foreground/90">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-border pt-5">
                  {t.avatar ? (
                    <Image
                      src={t.avatar}
                      alt={t.name}
                      width={44}
                      height={44}
                      loading="lazy"
                      className="size-11 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid size-11 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {t.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{t.name}</span>
                    <span className="text-xs text-muted-foreground">{t.role}</span>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
