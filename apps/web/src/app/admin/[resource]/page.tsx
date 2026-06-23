"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, notFound } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Inbox,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
} from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { getResource, type ColumnDef, type ResourceDef } from "@/lib/admin/resources";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";

type Row = Record<string, unknown> & { id: string };

/** Boolean field used for bulk publish/unpublish, if the resource has one. */
const PUBLISH_FIELDS = ["isPublished", "isActive", "available", "isOpen"];

function publishFieldOf(resource: ResourceDef): string | null {
  return (
    resource.fields.find(
      (f) => f.type === "switch" && PUBLISH_FIELDS.includes(f.name)
    )?.name ?? null
  );
}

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
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [busy, setBusy] = React.useState(false);

  const orderable = !!resource?.fields.some((f) => f.name === "order");
  const publishField = resource ? publishFieldOf(resource) : null;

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
    setSelected(new Set());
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

  async function reorder(index: number, dir: -1 | 1) {
    if (!resource || !rows) return;
    const target = index + dir;
    if (target < 0 || target >= rows.length) return;
    const a = rows[index];
    const b = rows[target];
    // Optimistic swap so the list feels instant.
    const next = [...rows];
    next[index] = b;
    next[target] = a;
    setRows(next);
    try {
      await Promise.all([
        api.put(`${resource.endpoint}/${a.id}`, { order: Number(b.order ?? 0) }),
        api.put(`${resource.endpoint}/${b.id}`, { order: Number(a.order ?? 0) }),
      ]);
      load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to reorder");
      load();
    }
  }

  async function bulkSetPublish(value: boolean) {
    if (!resource || !publishField || selected.size === 0) return;
    setBusy(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) =>
          api.put(`${resource.endpoint}/${id}`, { [publishField]: value })
        )
      );
      toast.success(`${selected.size} ${value ? "published" : "unpublished"}`);
      setSelected(new Set());
      load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Bulk update failed");
    } finally {
      setBusy(false);
    }
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const allSelected = !!rows && rows.length > 0 && selected.size === rows.length;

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

      {publishField && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-soft">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" disabled={busy} onClick={() => bulkSetPublish(true)}>
              <Eye className="size-4" /> Publish
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => bulkSetPublish(false)}>
              <EyeOff className="size-4" /> Unpublish
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </div>
        </div>
      )}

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
                  {publishField && (
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Select all"
                        checked={allSelected}
                        onChange={(e) =>
                          setSelected(
                            e.target.checked ? new Set(rows.map((r) => r.id)) : new Set()
                          )
                        }
                      />
                    </th>
                  )}
                  {resource.columns.map((c) => (
                    <th key={c.key} className="whitespace-nowrap px-4 py-3 font-semibold">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                    {publishField && (
                      <td className="px-4 py-3 align-middle">
                        <input
                          type="checkbox"
                          aria-label="Select row"
                          checked={selected.has(row.id)}
                          onChange={() => toggle(row.id)}
                        />
                      </td>
                    )}
                    {resource.columns.map((c) => (
                      <td key={c.key} className="max-w-xs px-4 py-3 align-middle">
                        <Cell column={c} row={row} />
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {orderable && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Move up"
                              disabled={i === 0}
                              onClick={() => reorder(i, -1)}
                            >
                              <ArrowUp className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Move down"
                              disabled={i === rows.length - 1}
                              onClick={() => reorder(i, 1)}
                            >
                              <ArrowDown className="size-4" />
                            </Button>
                          </>
                        )}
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
