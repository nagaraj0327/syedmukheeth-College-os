"use client";

import { Bell, Pin } from "lucide-react";

import { usePortalData } from "@/components/portal/use-portal-data";
import {
  PortalPageHeader,
  PortalLoading,
  PortalError,
  PortalEmptyState,
} from "@/components/portal/portal-ui";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Notice = {
  id: string;
  title: string;
  body: string;
  category: string;
  audience: "ALL" | "STUDENT" | "FACULTY";
  pinned: boolean;
  publishedAt: string;
};

const audienceLabel: Record<Notice["audience"], string> = {
  ALL: "Everyone",
  STUDENT: "Students",
  FACULTY: "Faculty",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NoticesPage() {
  const { data, error, loading } = usePortalData<Notice[]>("/api/portal/notices");

  return (
    <div>
      <PortalPageHeader
        icon={Bell}
        title="Notices"
        subtitle="Announcements relevant to you, newest first."
      />

      {loading ? (
        <PortalLoading />
      ) : error ? (
        <PortalError message={error} />
      ) : !data || data.length === 0 ? (
        <PortalEmptyState
          icon={Bell}
          title="No notices right now"
          description="When the administration posts an announcement for your role, it'll show up here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {data.map((notice) => (
            <Card key={notice.id} className="flex flex-col gap-2 p-5">
              <div className="flex flex-wrap items-center gap-2">
                {notice.pinned ? (
                  <Badge variant="gold">
                    <Pin className="size-3" /> Pinned
                  </Badge>
                ) : null}
                <Badge variant="default">{notice.category}</Badge>
                <Badge variant="muted">{audienceLabel[notice.audience]}</Badge>
                <span className="ml-auto text-xs text-muted-foreground">
                  {formatDate(notice.publishedAt)}
                </span>
              </div>
              <h2 className="font-semibold">{notice.title}</h2>
              {notice.body ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {notice.body}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
