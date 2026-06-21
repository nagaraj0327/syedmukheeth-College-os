"use client";

import { CalendarCheck, AlertTriangle } from "lucide-react";

import { usePortalData } from "@/components/portal/use-portal-data";
import {
  PortalPageHeader,
  PortalLoading,
  PortalError,
  PortalEmptyState,
} from "@/components/portal/portal-ui";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Attendance = {
  id: string;
  subject: string;
  semester: number;
  conducted: number;
  attended: number;
};

const REQUIRED = 75; // minimum attendance %

const pct = (attended: number, conducted: number) =>
  conducted === 0 ? 0 : Math.round((attended / conducted) * 1000) / 10;

export default function AttendancePage() {
  const { data, error, loading } =
    usePortalData<Attendance[]>("/api/portal/attendance");

  return (
    <div>
      <PortalPageHeader
        icon={CalendarCheck}
        title="Attendance"
        subtitle="Subject-wise attendance and shortage alerts."
      />

      {loading ? (
        <PortalLoading />
      ) : error ? (
        <PortalError message={error} />
      ) : !data || data.length === 0 ? (
        <PortalEmptyState
          icon={CalendarCheck}
          title="No attendance records"
          description="Attendance appears here once your subjects are in session. Faculty-side attendance capture lands in a later phase."
        />
      ) : (
        <AttendanceView records={data} />
      )}
    </div>
  );
}

function AttendanceView({ records }: { records: Attendance[] }) {
  const totalConducted = records.reduce((s, r) => s + r.conducted, 0);
  const totalAttended = records.reduce((s, r) => s + r.attended, 0);
  const overall = pct(totalAttended, totalConducted);
  const shortages = records.filter((r) => pct(r.attended, r.conducted) < REQUIRED);

  return (
    <div className="flex flex-col gap-5">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">Overall</span>
          <span
            className={cn(
              "font-serif text-3xl font-semibold",
              overall < REQUIRED ? "text-destructive" : "text-success"
            )}
          >
            {overall}%
          </span>
        </Card>
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">Classes attended</span>
          <span className="font-serif text-3xl font-semibold">{totalAttended}</span>
        </Card>
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">Classes conducted</span>
          <span className="font-serif text-3xl font-semibold">{totalConducted}</span>
        </Card>
        <Card className="flex flex-col gap-1 p-5">
          <span className="text-sm text-muted-foreground">Subjects short</span>
          <span
            className={cn(
              "font-serif text-3xl font-semibold",
              shortages.length > 0 ? "text-destructive" : "text-success"
            )}
          >
            {shortages.length}
          </span>
        </Card>
      </div>

      {shortages.length > 0 ? (
        <Card className="flex items-start gap-3 border-destructive/30 bg-destructive/5 p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <span>
            You&apos;re below the {REQUIRED}% requirement in{" "}
            <span className="font-medium">
              {shortages.map((s) => s.subject).join(", ")}
            </span>
            . Attend upcoming classes to recover.
          </span>
        </Card>
      ) : null}

      {/* Per-subject */}
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-5 py-3 font-medium">Subject</th>
              <th className="px-5 py-3 font-medium">Attended</th>
              <th className="px-5 py-3 font-medium">Conducted</th>
              <th className="px-5 py-3 font-medium">%</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => {
              const p = pct(r.attended, r.conducted);
              return (
                <tr
                  key={r.id}
                  className="border-b border-border/60 last:border-0 hover:bg-accent/40"
                >
                  <td className="px-5 py-3 font-medium">{r.subject}</td>
                  <td className="px-5 py-3 text-muted-foreground">{r.attended}</td>
                  <td className="px-5 py-3 text-muted-foreground">{r.conducted}</td>
                  <td className="px-5 py-3">
                    <Badge variant={p < REQUIRED ? "outline" : "success"}>
                      {p < REQUIRED ? (
                        <span className="text-destructive">{p}%</span>
                      ) : (
                        `${p}%`
                      )}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
