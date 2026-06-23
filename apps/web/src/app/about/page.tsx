import type { Metadata } from "next";
import Image from "next/image";
import { Target, Eye, Heart, ShieldCheck } from "lucide-react";

import { stats } from "@/lib/content";
import { getSiteConfig } from "@/lib/branding";
import { getAboutContent } from "@/lib/pages";
import { PageHero } from "@/components/layout/page-hero";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/ui/count-up";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return { title: "About", description: config.description };
}

const values = [
  { icon: Target, title: "Mission", body: "To deliver an education that is rigorous, relevant, and radically student-centred - preparing graduates to lead in a changing world." },
  { icon: Eye, title: "Vision", body: "To be among the world's most respected institutions for engineering, research, and ethical leadership by 2035." },
  { icon: Heart, title: "Inclusion", body: "Talent is everywhere; opportunity should be too. Need-blind scholarships keep our doors open to all." },
  { icon: ShieldCheck, title: "Integrity", body: "Academic honesty and institutional transparency are non-negotiable foundations of everything we do." },
];

const leadership = [
  { name: "Dr. Meera Krishnan", role: "Vice-Chancellor", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80" },
  { name: "Prof. Arjun Desai", role: "Dean of Engineering", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80" },
  { name: "Dr. Sara Thomas", role: "Dean of Research", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80" },
];

export default async function AboutPage() {
  const [config, about] = await Promise.all([getSiteConfig(), getAboutContent()]);

  const heroTitle = about.heroTitle || "A legacy of excellence, a future without limits";
  const heroDescription =
    about.heroDescription ||
    `Founded in ${config.established}, ${config.collegeName} has grown into a future-ready university defined by world-class faculty, pioneering research, and graduates who lead.`;
  const storyHeading = about.storyHeading || "Our story";
  const storyPara1 =
    about.storyPara1 ||
    `What began as a single engineering college in ${config.established} has become a multidisciplinary university spanning engineering, sciences, and management - united by one belief: that education should change the trajectory of a life.`;
  const storyPara2 =
    about.storyPara2 ||
    `Today, ${config.shortName} is home to 12 centres of excellence, a globally connected faculty, and a 27,000-strong alumni network shaping industry and research across more than 40 countries.`;

  return (
    <>
      <PageHero
        eyebrow={`About ${config.shortName}`}
        title={heroTitle}
        description={heroDescription}
        crumbs={[{ label: "About" }]}
      />

      {/* Story */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-lift">
            <Image
              src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1100&q=80"
              alt="The Veritas main academic building"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-5">
            <h2 className="text-3xl font-semibold sm:text-4xl">{storyHeading}</h2>
            <p className="leading-relaxed text-muted-foreground">{storyPara1}</p>
            <p className="leading-relaxed text-muted-foreground">{storyPara2}</p>
            <p className="text-sm font-medium text-primary">{config.accreditation}</p>
          </Reveal>
        </Container>
      </Section>

      {/* Stats band */}
      <Section className="bg-muted/30 py-16">
        <Container>
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.05} className="text-center">
                <div className="font-serif text-4xl font-semibold text-primary">
                  <CountUp value={stat.value} decimals={stat.decimals} prefix={stat.prefix} suffix={stat.suffix} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Values */}
      <Section>
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="What we stand for" title="The principles behind Veritas" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.05}>
                <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-soft">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <v.icon className="size-5" />
                  </span>
                  <h3 className="text-base font-semibold">{v.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{v.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Leadership */}
      <Section id="leadership" className="bg-muted/30">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="Leadership" title="Guided by people who care" />
          <div className="grid gap-5 sm:grid-cols-3">
            {leadership.map((person, i) => (
              <Reveal key={person.name} delay={i * 0.05}>
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
                  <Image
                    src={person.avatar}
                    alt={person.name}
                    width={96}
                    height={96}
                    className="size-24 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold">{person.name}</h3>
                    <p className="text-sm text-muted-foreground">{person.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
