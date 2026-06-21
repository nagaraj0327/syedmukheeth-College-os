"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, notFound } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, X, Inbox } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { getResource, type ColumnDef } from "@/lib/admin/resources";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

type Row = Record<string, unknown> & { id: string };

function Cell({ column, row }: { column: ColumnDef; row: Row }) {
  const value = row[column.key];

  if (column.type === "boolean") {
    return value ? (
      <span className="inline-flex items-center gap-1 text-success">
        <Check className="size-4" /> Yes
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <X className="size-4" /> No
      </span>
    );
  }
  if (column.type === "badge") {
    return value ? <Badge variant="muted">{String(value)}</Badge> : <span className="text-muted-foreground"> - </span>;
  }
  if (column.type === "image") {
    return value ? (
      <Image src={String(value)} alt="" width={48} height={32} className="h-8 w-12 rounded object-cover" />
    ) : (
      <span className="text-muted-foreground"> - </span>
    );
  }
  if (column.type === "date") {
    return value ? (
      <span className="text-muted-foreground">
        {new Date(String(value)).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
      </span>
    ) : (
      <span className="text-muted-foreground"> - </span>
    );
  }
  return <span className="line-clamp-1">{value === null || value === undefined || value === "" ? " - " : String(value)}</span>;
}

export default function ResourceListPage() {
  const params = useParams<{ resource: string }>();
  const resource = getResource(params.resource);

  const [rows, setRows] = React.useState<Row[] | null>(null);
  const [toDelete, setToDelete] = React.useState<Row | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    if (!resource) return;
    try {
      const res = await api.get<{ data: Row[] }>(resource.endpoint);
      setRows(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to load");
      setRows([]);
    }
  }, [resource]);

  React.useEffect(() => {
    setRows(null);
    load();
  }, [load]);

  if (!resource) notFound();

  async function confirmDelete() {
    if (!resource || !toDelete) return;
    setDeleting(true);
    try {
      await api.del(`${resource.endpoint}/${toDelete.id}`);
      toast.success(`${resource.singular} deleted`);
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{resource.label}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{resource.description}</p>
        </div>
        <Button asChild>
          <Link href={`/admin/${resource.key}/new`}>
            <Plus className="size-4" /> Add {resource.singular.toLowerCase()}
          </Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        {rows === null ? (
          <div className="flex flex-col gap-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Inbox className="size-6" />
            </span>
            <h3 className="font-semibold">No {resource.label.toLowerCase()} yet</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Get started by adding your first {resource.singular.toLowerCase()}.
            </p>
            <Button asChild size="sm" className="mt-1">
              <Link href={`/admin/${resource.key}/new`}>
                <Plus className="size-4" /> Add {resource.singular.toLowerCase()}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  {resource.columns.map((c) => (
                    <th key={c.key} className="whitespace-nowrap px-4 py-3 font-semibold">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                    {resource.columns.map((c) => (
                      <td key={c.key} className="max-w-xs px-4 py-3 align-middle">
                        <Cell column={c} row={row} />
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon" aria-label="Edit">
                          <Link href={`/admin/${resource.key}/${row.id}`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => setToDelete(row)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${resource.singular.toLowerCase()}?`}
        description="This action can't be undone. The record will be permanently removed."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  );
}
