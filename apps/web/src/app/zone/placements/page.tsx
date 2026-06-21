"use client";

import { Briefcase, MapPin, CalendarClock, GraduationCap, ExternalLink } from "lucide-react";

import { usePortalData } from "@/components/portal/use-portal-data";
import {
  PortalPageHeader,
  PortalLoading,
  PortalError,
  PortalEmptyState,
} from "@/components/portal/portal-ui";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Drive = {
  id: string;
  company: string;
  role: string;
  ctcLabel: string;
  location: string;
  eligibility: string;
  minCgpa: number;
  description: string;
  applyUrl: string | null;
  deadline: string | null;
};

function deadlineInfo(iso: string | null) {
  if (!iso) return { label: "Rolling", urgent: false };
  const days = Math.ceil(
    (new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const date = new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
  if (days < 0) return { label: `Closed ${date}`, urgent: false };
  if (days === 0) return { label: "Closes today", urgent: true };
  return { label: `${date} · ${days}d left`, urgent: days <= 5 };
}

export default function PlacementsPage() {
  const { data, error, loading } = usePortalData<Drive[]>("/api/portal/placements");

  return (
    <div>
      <PortalPageHeader
        icon={Briefcase}
        title="Placements"
        subtitle="Open campus drives, eligibility, and deadlines."
      />

      {loading ? (
        <PortalLoading />
      ) : error ? (
        <PortalError message={error} />
      ) : !data || data.length === 0 ? (
        <PortalEmptyState
          icon={Briefcase}
          title="No open drives right now"
          description="New placement drives posted by the placement cell will appear here."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {data.map((drive) => {
            const dl = deadlineInfo(drive.deadline);
            return (
              <Card key={drive.id} className="flex flex-col gap-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-serif text-lg font-semibold">{drive.company}</h2>
                    <p className="text-sm text-muted-foreground">{drive.role}</p>
                  </div>
                  {drive.ctcLabel ? (
                    <Badge variant="gold" className="shrink-0">{drive.ctcLabel}</Badge>
                  ) : null}
                </div>

                {drive.description ? (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {drive.description}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                  {drive.location ? (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" /> {drive.location}
                    </span>
                  ) : null}
                  {drive.minCgpa > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="size-3.5" /> Min CGPA {drive.minCgpa}
                    </span>
                  ) : null}
                  <span
                    className={
                      "inline-flex items-center gap-1.5" +
                      (dl.urgent ? " font-medium text-destructive" : "")
                    }
                  >
                    <CalendarClock className="size-3.5" /> {dl.label}
                  </span>
                </div>

                {drive.eligibility ? (
                  <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Eligibility:</span>{" "}
                    {drive.eligibility}
                  </p>
                ) : null}

                <div className="flex">
                  {drive.applyUrl ? (
                    <Button size="sm" asChild>
                      <a href={drive.applyUrl} target="_blank" rel="noopener noreferrer">
                        Apply <ExternalLink className="size-3.5" />
                      </a>
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" disabled>
                      Apply via Placement Cell
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
