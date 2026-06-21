"use client";

import { GraduationCap } from "lucide-react";

import { usePortalData } from "@/components/portal/use-portal-data";
import {
  PortalPageHeader,
  PortalLoading,
  PortalError,
  PortalEmptyState,
} from "@/components/portal/portal-ui";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Grade = {
  id: string;
  subject: string;
  semester: number;
  credits: number;
  grade: string;
  points: number;
};

/** Credit-weighted grade-point average for a set of graded subjects. */
function gpa(grades: Grade[]) {
  const credits = grades.reduce((s, g) => s + g.credits, 0);
  if (credits === 0) return 0;
  const weighted = grades.reduce((s, g) => s + g.points * g.credits, 0);
  return Math.round((weighted / credits) * 100) / 100;
}

export default function ResultsPage() {
  const { data, error, loading } = usePortalData<Grade[]>("/api/portal/results");

  return (
    <div>
      <PortalPageHeader
        icon={GraduationCap}
        title="Results"
        subtitle="Semester grades, GPA, and your cumulative score."
      />

      {loading ? (
        <PortalLoading />
      ) : error ? (
        <PortalError message={error} />
      ) : !data || data.length === 0 ? (
        <PortalEmptyState
          icon={GraduationCap}
          title="No results published"
          description="Your semester grade cards and cumulative GPA appear here once results are released."
        />
      ) : (
        <ResultsView grades={data} />
      )}
    </div>
  );
}

function ResultsView({ grades }: { grades: Grade[] }) {
  const cgpa = gpa(grades);
  const totalCredits = grades.reduce((s, g) => s + g.credits, 0);

  // Group by semester, newest first.
  const semesters = Array.from(new Set(grades.map((g) => g.semester))).sort(
    (a, b) => b - a
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">CGPA</span>
          <span className="font-serif text-3xl font-semibold text-primary">
            {cgpa.toFixed(2)}
          </span>
        </Card>
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">Credits earned</span>
          <span className="font-serif text-3xl font-semibold">{totalCredits}</span>
        </Card>
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">Semesters</span>
          <span className="font-serif text-3xl font-semibold">{semesters.length}</span>
        </Card>
      </div>

      {/* Per-semester */}
      {semesters.map((sem) => {
        const rows = grades.filter((g) => g.semester === sem);
        return (
          <Card key={sem} className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <h2 className="font-semibold">Semester {sem}</h2>
              <Badge variant="default">SGPA {gpa(rows).toFixed(2)}</Badge>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Subject</th>
                  <th className="px-5 py-3 font-medium">Credits</th>
                  <th className="px-5 py-3 font-medium">Grade</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((g) => (
                  <tr
                    key={g.id}
                    className="border-b border-border/60 last:border-0 hover:bg-accent/40"
                  >
                    <td className="px-5 py-3 font-medium">{g.subject}</td>
                    <td className="px-5 py-3 text-muted-foreground">{g.credits}</td>
                    <td className="px-5 py-3">
                      <Badge variant="success">{g.grade}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        );
      })}
    </div>
  );
}
