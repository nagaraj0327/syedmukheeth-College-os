"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { getResource, type FieldDef, type ResourceDef } from "@/lib/admin/resources";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ImageUpload } from "@/components/admin/image-upload";

type Values = Record<string, unknown>;

/** ISO string → value accepted by <input type="datetime-local">. */
function toDatetimeLocal(value: unknown): string {
  if (!value) return "";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Pulls per-field messages out of the API's 422 payload. The API sends Zod's
 * `flatten()` shape: `{ fieldErrors: { name: ["msg", …] }, formErrors: [...] }`.
 */
function extractFieldErrors(details: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!details || typeof details !== "object") return out;
  const fe = (details as { fieldErrors?: Record<string, string[]> }).fieldErrors;
  if (fe && typeof fe === "object") {
    for (const [key, msgs] of Object.entries(fe)) {
      if (Array.isArray(msgs) && msgs[0]) out[key] = msgs[0];
    }
  }
  const form = (details as { formErrors?: string[] }).formErrors;
  if (Array.isArray(form) && form[0] && !out._form) out._form = form[0];
  return out;
}

function initialValues(resource: ResourceDef, record: Values | null): Values {
  const out: Values = {};
  for (const f of resource.fields) {
    const existing = record?.[f.name];
    if (f.type === "switch") {
      out[f.name] = existing ?? f.defaultValue ?? false;
    } else if (f.type === "date") {
      out[f.name] = toDatetimeLocal(existing);
    } else if (existing !== undefined && existing !== null) {
      out[f.name] = existing;
    } else {
      out[f.name] = f.defaultValue ?? "";
    }
  }
  return out;
}

export function ResourceForm({
  resourceKey,
  id,
}: {
  resourceKey: string;
  id: string;
}) {
  const resource = getResource(resourceKey)!;
  const router = useRouter();
  const isNew = id === "new";

  const [values, setValues] = React.useState<Values>(() =>
    initialValues(resource, null)
  );
  const [loading, setLoading] = React.useState(!isNew);
  const [submitting, setSubmitting] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [relOptions, setRelOptions] = React.useState<
    Record<string, { value: string; label: string }[]>
  >({});

  // Load relation options (e.g. departments for a course).
  React.useEffect(() => {
    const relFields = resource.fields.filter((f) => f.optionsFrom);
    relFields.forEach((f) => {
      const ref = getResource(f.optionsFrom!);
      if (!ref) return;
      api
        .get<{ data: Array<Record<string, unknown>> }>(ref.endpoint)
        .then((res) =>
          setRelOptions((prev) => ({
            ...prev,
            [f.name]: res.data.map((d) => ({
              value: String(d.id),
              label: String(d[ref.titleField] ?? d.id),
            })),
          }))
        )
        .catch(() => {});
    });
  }, [resource]);

  // Load the record when editing.
  React.useEffect(() => {
    if (isNew) return;
    let active = true;
    api
      .get<{ data: Values }>(`${resource.endpoint}/${id}`)
      .then((res) => {
        if (!active) return;
        setValues(initialValues(resource, res.data));
      })
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : "Failed to load record");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, isNew, resource]);

  function setField(name: string, value: unknown) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function buildPayload(): Values {
    const payload: Values = {};
    for (const f of resource.fields) {
      const v = values[f.name];
      if (f.type === "switch") {
        payload[f.name] = Boolean(v);
      } else if (f.type === "number") {
        payload[f.name] = v === "" || v === null ? undefined : Number(v);
      } else if (f.type === "date") {
        payload[f.name] = v ? new Date(String(v)).toISOString() : null;
      } else if (f.type === "select") {
        payload[f.name] = v === "" ? null : v;
      } else {
        payload[f.name] = v;
      }
    }
    return payload;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    try {
      const payload = buildPayload();
      if (isNew) {
        await api.post(resource.endpoint, payload);
        toast.success(`${resource.singular} created`);
      } else {
        await api.put(`${resource.endpoint}/${id}`, payload);
        toast.success(`${resource.singular} updated`);
      }
      router.push(`/admin/${resource.key}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        // Validation failure: pull Zod's field errors so the admin sees exactly
        // which field is wrong and why, inline, instead of a generic message.
        const fieldErrors = extractFieldErrors(err.details);
        setFieldErrors(fieldErrors);
        const first = Object.values(fieldErrors)[0];
        toast.error(first ?? "Please check the highlighted fields");
      } else {
        toast.error(err instanceof ApiError ? err.message : "Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft sm:grid-cols-2"
    >
      {fieldErrors._form && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2">
          {fieldErrors._form}
        </p>
      )}

      {resource.fields.map((f) => (
        <Field
          key={f.name}
          field={f}
          value={values[f.name]}
          options={f.options ?? relOptions[f.name]}
          error={fieldErrors[f.name]}
          onChange={(v) => {
            setField(f.name, v);
            if (fieldErrors[f.name]) {
              setFieldErrors((prev) => {
                const next = { ...prev };
                delete next[f.name];
                return next;
              });
            }
          }}
        />
      ))}

      <div className="flex items-center gap-3 pt-2 sm:col-span-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {isNew ? `Create ${resource.singular.toLowerCase()}` : "Save changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({
  field,
  value,
  options,
  error,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  options?: { value: string; label: string }[];
  error?: string;
  onChange: (value: unknown) => void;
}) {
  const span = field.colSpan === 2 ? "sm:col-span-2" : "";

  if (field.type === "switch") {
    return (
      <div className={cn("flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3", span)}>
        <div className="flex flex-col">
          <Label htmlFor={field.name}>{field.label}</Label>
          {error ? (
            <span className="text-xs text-destructive">{error}</span>
          ) : (
            field.help && <span className="text-xs text-muted-foreground">{field.help}</span>
          )}
        </div>
        <Switch id={field.name} checked={Boolean(value)} onCheckedChange={onChange} />
      </div>
    );
  }

  if (field.type === "image") {
    return (
      <div className={span}>
        <ImageUpload
          label={field.label + (field.required ? " *" : "")}
          value={String(value ?? "")}
          onChange={onChange}
          help={field.help}
        />
        {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", span)}>
      <Label htmlFor={field.name}>
        {field.label}
        {field.required && <span className="text-destructive"> *</span>}
      </Label>

      {field.type === "textarea" ? (
        <Textarea
          id={field.name}
          value={String(value ?? "")}
          required={field.required}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : field.type === "select" ? (
        <select
          id={field.name}
          value={String(value ?? "")}
          required={field.required}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
        >
          {!field.required && <option value=""> - </option>}
          {(options ?? []).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <Input
          id={field.name}
          type={
            field.type === "number"
              ? "number"
              : field.type === "date"
                ? "datetime-local"
                : field.type === "url"
                  ? "url"
                  : "text"
          }
          step={field.type === "number" ? "any" : undefined}
          value={String(value ?? "")}
          required={field.required}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {error ? (
        <span className="text-xs text-destructive">{error}</span>
      ) : (
        field.help && (
          <span className="text-xs text-muted-foreground">{field.help}</span>
        )
      )}
    </div>
  );
}
