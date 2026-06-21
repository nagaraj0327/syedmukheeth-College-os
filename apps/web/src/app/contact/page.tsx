import type { Metadata } from "next";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

import { site } from "@/lib/site";
import { PageHero } from "@/components/layout/page-hero";
import { Container, Section } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import { ContactForm } from "@/components/sections/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${site.name} - admissions enquiries, campus visits, and general questions.`,
};

const details = [
  { icon: MapPin, label: "Visit us", value: site.contact.address },
  { icon: Phone, label: "Call us", value: site.contact.phone, href: `tel:${site.contact.phone}` },
  { icon: Mail, label: "Email us", value: site.contact.email, href: `mailto:${site.contact.email}` },
  { icon: Clock, label: "Office hours", value: "Mon - Sat, 9:00 AM - 5:00 PM IST" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd love to hear from you"
        description="Questions about programs, admissions, or a campus visit? Reach out - a real person will get back to you."
        crumbs={[{ label: "Contact" }]}
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <Reveal className="flex flex-col gap-4">
            {details.map((d) => (
              <div
                key={d.label}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <d.icon className="size-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-muted-foreground">{d.label}</span>
                  {d.href ? (
                    <a href={d.href} className="font-medium hover:text-primary">
                      {d.value}
                    </a>
                  ) : (
                    <span className="font-medium">{d.value}</span>
                  )}
                </div>
              </div>
            ))}
          </Reveal>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
