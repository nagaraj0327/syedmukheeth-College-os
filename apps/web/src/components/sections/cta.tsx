import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Container, Section } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export function CTA() {
  return (
    <Section id="apply">
      <Container>
        <Reveal className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-soft sm:px-12 sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
          </div>

          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6">
            <h2 className="text-3xl font-semibold sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              Your future starts with one application
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Applications for the 2026 intake are now open. Join {site.shortName} and
              build a career the world takes notice of.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/admissions">
                  Start your application
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/contact">
                  <CalendarCheck className="size-4" />
                  Book a campus visit
                </Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Questions? Call{" "}
              <a
                href={`tel:${site.contact.phone}`}
                className="font-medium text-foreground hover:text-primary"
              >
                {site.contact.phone}
              </a>{" "}
              or email{" "}
              <a
                href={`mailto:${site.contact.email}`}
                className="font-medium text-foreground hover:text-primary"
              >
                {site.contact.email}
              </a>
            </p>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
