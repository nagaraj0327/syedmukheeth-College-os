import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Users, BookOpen } from "lucide-react";

import { getIcon } from "@/lib/icons";
import { PageHero } from "@/components/layout/page-hero";
import { Container, Section } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Departments",
  description:
    "Explore the academic departments at Veritas - engineering, sciences, and management, each led by accomplished faculty.",
};

const departments = [
  { name: "Computer Science & Engineering", icon: "Cpu", hod: "Dr. Meera Krishnan", faculty: 48, programs: 4 },
  { name: "Electronics & Communication", icon: "CircuitBoard", hod: "Prof. Arjun Desai", faculty: 36, programs: 3 },
  { name: "Mechanical Engineering", icon: "Cog", hod: "Dr. Rakesh Verma", faculty: 32, programs: 3 },
  { name: "Data Science & AI", icon: "BrainCircuit", hod: "Dr. Sara Thomas", faculty: 24, programs: 2 },
  { name: "School of Management", icon: "Briefcase", hod: "Prof. Nikhil Shah", faculty: 28, programs: 3 },
  { name: "Biotechnology", icon: "FlaskConical", hod: "Dr. Leena Pillai", faculty: 21, programs: 2 },
];

export default function DepartmentsPage() {
  return (
    <>
      <PageHero
        eyebrow="Departments"
        title="Six departments, one standard of excellence"
        description="Each department pairs rigorous academics with active research and deep industry ties - led by faculty who are leaders in their fields."
        crumbs={[{ label: "Departments" }]}
      />

      <Section>
        <Container>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((dept, i) => {
              const Icon = getIcon(dept.icon);
              return (
                <Reveal key={dept.name} delay={(i % 3) * 0.05}>
                  <Link
                    href="/academics"
                    className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-6" />
                      </span>
                      <ArrowUpRight className="size-5 text-muted-foreground transition-colors group-hover:text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold leading-snug">{dept.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Head of Department: <span className="text-foreground">{dept.hod}</span>
                    </p>
                    <div className="mt-auto flex items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Users className="size-3.5" /> {dept.faculty} faculty</span>
                      <span className="flex items-center gap-1.5"><BookOpen className="size-3.5" /> {dept.programs} programs</span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>
    </>
  );
}
