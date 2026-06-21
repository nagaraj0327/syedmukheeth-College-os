"use client";

import {
  CalendarCheck,
  GraduationCap,
  Bell,
  Briefcase,
  Users,
  BookOpen,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import { usePortalAuth, roleLabel, type PortalRole } from "@/components/portal/auth-provider";
import { Card } from "@/components/ui/card";

type Stat = { label: string; value: string; icon: LucideIcon; hint?: string };

/**
 * Role-specific dashboard summary. The portal modules (attendance, results,
 * etc.) are built out in later phases; this gives each role a meaningful,
 * differentiated landing today.
 */
const DASHBOARD: Record<PortalRole, { greeting: string; stats: Stat[] }> = {
  STUDENT: {
    greeting: "Here's your semester at a glance.",
    stats: [
      { label: "Attendance", value: "92%", icon: CalendarCheck, hint: "Above the 75% requirement" },
      { label: "Current CGPA", value: "8.7", icon: GraduationCap, hint: "Semester 5" },
      { label: "Enrolled courses", value: "6", icon: BookOpen },
      { label: "Open placements", value: "14", icon: Briefcase, hint: "Eligible drives" },
    ],
  },
  FACULTY: {
    greeting: "Your teaching dashboard.",
    stats: [
      { label: "Courses teaching", value: "3", icon: BookOpen },
      { label: "Students", value: "184", icon: Users },
      { label: "Classes this week", value: "12", icon: CalendarCheck },
      { label: "Pending grades", value: "27", icon: GraduationCap, hint: "Across 2 sections" },
    ],
  },
  HOD: {
    greeting: "Department overview.",
    stats: [
      { label: "Faculty", value: "32", icon: Users },
      { label: "Active courses", value: "18", icon: BookOpen },
      { label: "Students", value: "640", icon: GraduationCap },
      { label: "Avg attendance", value: "88%", icon: TrendingUp },
    ],
  },
  PLACEMENT_OFFICER: {
    greeting: "Placement season control center.",
    stats: [
      { label: "Active drives", value: "9", icon: Briefcase },
      { label: "Offers made", value: "312", icon: TrendingUp, hint: "This cycle" },
      { label: "Registered students", value: "1,204", icon: Users },
      { label: "Upcoming interviews", value: "47", icon: CalendarCheck },
    ],
  },
  ADMIN: {
    greeting: "You're signed in as an administrator.",
    stats: [
      { label: "Total users", value: " - ", icon: Users, hint: "Manage in the CMS" },
      { label: "Content models", value: "10", icon: BookOpen },
      { label: "Active notices", value: " - ", icon: Bell },
      { label: "Open drives", value: " - ", icon: Briefcase },
    ],
  },
};

export default function ZoneDashboard() {
  const { user } = usePortalAuth();
  if (!user) return null;

  const view = DASHBOARD[user.role];
  const firstName = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {roleLabel[user.role]} Portal
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold">Hi, {firstName}</h1>
        <p className="text-muted-foreground">{view.greeting}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {view.stats.map((stat) => (
          <Card key={stat.label} className="flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className="size-4 text-primary" />
            </div>
            <span className="font-serif text-3xl font-semibold">{stat.value}</span>
            {stat.hint ? (
              <span className="text-xs text-muted-foreground">{stat.hint}</span>
            ) : null}
          </Card>
        ))}
      </div>

      <Card className="flex flex-col gap-2 p-6">
        <h2 className="font-semibold">Welcome to the {roleLabel[user.role]} portal</h2>
        <p className="text-sm text-muted-foreground">
          Your modules appear in the sidebar. Attendance, results, courses,
          notices, and placements roll out across the upcoming build phases -           this dashboard already reflects your role and permissions.
        </p>
      </Card>
    </div>
  );
}
