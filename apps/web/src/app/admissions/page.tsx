import type { Metadata } from "next";
import Link from "next/link";
import { FileText, UploadCloud, CheckCircle2, ArrowRight, GraduationCap, Award, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHero } from "@/components/layout/page-hero";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";
import { CTA } from "@/components/sections/cta";
import { AdmissionForm } from "@/components/sections/admission-form";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "Apply to Veritas in four simple steps. Transparent eligibility, merit scholarships, and a clear fee structure.",
};

const steps = [
  { icon: FileText, title: "Create your application", body: "Register with your email and start an application in minutes. Save and return any time." },
  { icon: UploadCloud, title: "Upload documents", body: "Submit transcripts, ID, and test scores securely. We'll tell you exactly what's needed." },
  { icon: CheckCircle2, title: "Track your status", body: "Follow your application in real time - from review to interview to decision." },
  { icon: GraduationCap, title: "Accept & enroll", body: "Receive your offer, accept online, and complete enrolment with your admission number." },
];

const eligibility = [
  { program: "B.Tech (all branches)", req: "10+2 with PCM, 60%+ aggregate, valid JEE / VITEEE score" },
  { program: "MBA", req: "Bachelor's degree, 50%+ aggregate, valid CAT / MAT / GMAT score" },
  { program: "M.Tech", req: "B.Tech / B.E. in relevant discipline, valid GATE score preferred" },
];

const scholarships = [
  { name: "Merit Scholarship", detail: "Up to 100% tuition waiver for top-ranking applicants." },
  { name: "Need-based Aid", detail: "Means-tested support so finances never block talent." },
  { name: "Sports & Arts", detail: "Recognising excellence beyond the classroom." },
];

export default function AdmissionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Admissions 2026"
        title="Your application, made simple"
        description="A transparent, four-step process with real-time tracking. Applications for the 2026 intake are now open."
        crumbs={[{ label: "Admissions" }]}
      />

      {/* Steps */}
      <Section>
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow="How to apply" title="Four steps to Veritas" />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 0.05}>
                <div className="relative flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-soft">
                  <span className="absolute right-5 top-5 font-serif text-3xl font-semibold text-border">
                    {i + 1}
                  </span>
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <step.icon className="size-5" />
                  </span>
                  <h3 className="text-base font-semibold">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal className="flex justify-center">
            <Button size="lg" asChild>
              <Link href="#apply">
                Start your application
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </Container>
      </Section>

      {/* Eligibility */}
      <Section id="eligibility" className="bg-muted/30">
        <Container className="flex flex-col gap-10">
          <SectionHeading align="left" eyebrow="Eligibility" title="Who can apply" />
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {eligibility.map((row, i) => (
              <div
                key={row.program}
                className={`flex flex-col gap-1 p-6 sm:flex-row sm:items-center sm:gap-8 ${i !== 0 ? "border-t border-border" : ""}`}
              >
                <span className="font-semibold sm:w-56 sm:shrink-0">{row.program}</span>
                <span className="text-sm text-muted-foreground">{row.req}</span>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Scholarships + Fees */}
      <Section id="scholarships">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Badge variant="gold" className="w-fit"><Award className="size-3.5" /> Scholarships</Badge>
            <h2 className="text-3xl font-semibold">Talent shouldn&apos;t wait on tuition</h2>
            <div className="flex flex-col gap-3">
              {scholarships.map((s) => (
                <div key={s.name} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <h3 className="font-semibold">{s.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div id="fees" className="flex flex-col gap-6">
            <Badge variant="default" className="w-fit"><Wallet className="size-3.5" /> Fees</Badge>
            <h2 className="text-3xl font-semibold">Clear, predictable costs</h2>
            <div className="rounded-2xl border border-border bg-card p-7 shadow-soft">
              <div className="flex items-baseline justify-between border-b border-border pb-4">
                <span className="text-muted-foreground">B.Tech - per year</span>
                <span className="font-serif text-2xl font-semibold">₹2.4 L</span>
              </div>
              <div className="flex items-baseline justify-between border-b border-border py-4">
                <span className="text-muted-foreground">MBA - per year</span>
                <span className="font-serif text-2xl font-semibold">₹3.1 L</span>
              </div>
              <div className="flex items-baseline justify-between pt-4">
                <span className="text-muted-foreground">Hostel & mess - per year</span>
                <span className="font-serif text-2xl font-semibold">₹1.2 L</span>
              </div>
              <p className="mt-5 text-xs text-muted-foreground">
                Indicative figures for 2026. Scholarships and instalment plans available.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* Application form */}
      <Section id="apply" className="bg-muted/30">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col gap-4">
            <Badge variant="default" className="w-fit">
              <FileText className="size-3.5" /> Apply now
            </Badge>
            <h2 className="text-3xl font-semibold">Start your 2026 application</h2>
            <p className="text-muted-foreground">
              Tell us a little about yourself and the program you&apos;re aiming
              for. Our admissions team reviews every application personally and
              replies within two working days.
            </p>
            <ul className="mt-2 flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success" /> No application fee to start
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success" /> Merit scholarships considered automatically
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-success" /> Track your status anytime
              </li>
            </ul>
          </div>
          <AdmissionForm />
        </Container>
      </Section>

      <CTA />
    </>
  );
}
