import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Clock,
  Users,
  GraduationCap,
  Building2,
  Award,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { Container, Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getIcon } from "@/lib/icons";
import { site } from "@/lib/site";
import { getCourse, getCourses } from "@/lib/courses";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const courses = await getCourses();
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return { title: "Course not found" };
  return {
    title: `${course.title} (${course.level})`,
    description: course.description,
  };
}

export default async function CourseDetailPage({ params }: Params) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const Icon = getIcon(course.icon);

  const facts = [
    { icon: GraduationCap, label: "Level", value: course.level },
    { icon: Clock, label: "Duration", value: course.durationLabel },
    { icon: Users, label: "Intake", value: `${course.seats} seats` },
    {
      icon: Building2,
      label: "Department",
      value: course.department?.name ?? "Multiple departments",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow={course.level}
        title={course.title}
        description={course.description}
        crumbs={[{ label: "Academics", href: "/academics" }, { label: course.title }]}
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          {/* Main */}
          <div className="flex flex-col gap-8">
            {/* Facts */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {facts.map((f) => (
                <Card key={f.label} className="flex flex-col gap-1.5 p-4">
                  <f.icon className="size-4 text-primary" />
                  <span className="text-xs text-muted-foreground">{f.label}</span>
                  <span className="text-sm font-semibold leading-snug">{f.value}</span>
                </Card>
              ))}
            </div>

            {/* Overview */}
            <div className="flex flex-col gap-3">
              <h2 className="text-2xl font-semibold">Program overview</h2>
              <p className="leading-relaxed text-muted-foreground">
                {course.description}
              </p>
              <p className="leading-relaxed text-muted-foreground">
                The {course.title} program runs over {course.durationLabel.toLowerCase()} with an
                annual intake of {course.seats} students
                {course.department ? ` in the ${course.department.name} department` : ""}. It blends
                a research-first curriculum with industry-grade labs and project work, so graduates
                leave job-ready and able to ship from day one.
              </p>
            </div>

            {/* What you get */}
            <div className="flex flex-col gap-3">
              <h2 className="text-2xl font-semibold">What you&apos;ll gain</h2>
              <ul className="flex flex-col gap-2.5">
                {[
                  "Industry-aligned, accredited curriculum reviewed every year",
                  "Hands-on labs, capstone projects, and internships",
                  "Mentorship from faculty with real-world experience",
                  "Dedicated placement support and recruiter access",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {course.department?.hodName ? (
              <Card className="flex items-center gap-4 p-5">
                <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
                  {course.department.hodName.charAt(0)}
                </span>
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">Head of Department</span>
                  <span className="font-semibold">{course.department.hodName}</span>
                  <span className="text-sm text-muted-foreground">{course.department.name}</span>
                </div>
              </Card>
            ) : null}
          </div>

          {/* Sidebar */}
          <aside className="flex flex-col gap-5">
            <Card className="flex flex-col gap-4 p-6">
              <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-6" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-lg font-semibold">Apply for {course.title}</h3>
                <p className="text-sm text-muted-foreground">
                  Applications for the 2026 intake are open. Start yours in minutes.
                </p>
              </div>
              <Button asChild size="lg" className="w-full">
                <Link href="/admissions#apply">
                  Start your application
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/admissions#eligibility">Check eligibility</Link>
              </Button>
            </Card>

            <Card className="flex flex-col gap-2 p-6">
              <Award className="size-5 text-gold" />
              <h3 className="font-semibold">Accreditation</h3>
              <p className="text-sm text-muted-foreground">{site.accreditation}</p>
            </Card>

            <Button asChild variant="ghost" className="justify-start">
              <Link href="/academics">All programs</Link>
            </Button>
          </aside>
        </Container>
      </Section>
    </>
  );
}
