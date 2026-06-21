"use client";

import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { getResource } from "@/lib/admin/resources";
import { ResourceForm } from "@/components/admin/resource-form";

export default function ResourceFormPage() {
  const params = useParams<{ resource: string; id: string }>();
  const resource = getResource(params.resource);

  if (!resource) notFound();

  const isNew = params.id === "new";

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/admin/${resource.key}`}
          className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" /> Back to {resource.label.toLowerCase()}
        </Link>
        <h1 className="text-2xl font-semibold">
          {isNew ? `Add ${resource.singular.toLowerCase()}` : `Edit ${resource.singular.toLowerCase()}`}
        </h1>
      </div>

      <ResourceForm resourceKey={resource.key} id={params.id} />
    </div>
  );
}
