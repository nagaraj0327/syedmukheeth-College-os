"use client";

import { BookOpen, Clock, Users } from "lucide-react";

import { usePortalData } from "@/components/portal/use-portal-data";
import {
  PortalPageHeader,
  PortalLoading,
  PortalError,
  PortalEmptyState,
} from "@/components/portal/portal-ui";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Course = {
  id: string;
  title: string;
  level: string;
  durationLabel: string;
  seats: number;
  description: string;
  department: { name: string; slug: string } | null;
};

export default function CoursesPage() {
  const { data, error, loading } = usePortalData<Course[]>("/api/portal/courses");

  return (
    <div>
      <PortalPageHeader
        icon={BookOpen}
        title="Courses"
        subtitle="Programs offered across the institute."
      />

      {loading ? (
        <PortalLoading />
      ) : error ? (
        <PortalError message={error} />
      ) : !data || data.length === 0 ? (
        <PortalEmptyState
          icon={BookOpen}
          title="No courses published"
          description="Courses added in the CMS will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((course) => (
            <Card key={course.id} className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="default">{course.level}</Badge>
                {course.department ? (
                  <span className="text-xs text-muted-foreground">
                    {course.department.name}
                  </span>
                ) : null}
              </div>
              <h2 className="font-serif text-lg font-semibold">{course.title}</h2>
              {course.description ? (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {course.description}
                </p>
              ) : null}
              <div className="mt-auto flex items-center gap-4 pt-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5" /> {course.durationLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="size-3.5" /> {course.seats} seats
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
