"use client";

import * as React from "react";
import { Search, MapPin, Linkedin } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { Alumnus } from "@/lib/alumni";

export function AlumniDirectory({ alumni }: { alumni: Alumnus[] }) {
  const [query, setQuery] = React.useState("");
  const [batch, setBatch] = React.useState<number | "ALL">("ALL");
  const [program, setProgram] = React.useState<string>("ALL");

  const batches = React.useMemo(
    () => Array.from(new Set(alumni.map((a) => a.batchYear))).sort((a, b) => b - a),
    [alumni]
  );
  const programs = React.useMemo(
    () => Array.from(new Set(alumni.map((a) => a.program).filter(Boolean))).sort(),
    [alumni]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return alumni.filter((a) => {
      if (batch !== "ALL" && a.batchYear !== batch) return false;
      if (program !== "ALL" && a.program !== program) return false;
      if (q && !`${a.name} ${a.company} ${a.role}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [alumni, query, batch, program]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, company, or role..."
            className="pl-9"
            aria-label="Search alumni"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chip active={batch === "ALL"} onClick={() => setBatch("ALL")}>All batches</Chip>
          {batches.map((b) => (
            <Chip key={b} active={batch === b} onClick={() => setBatch(b)}>{b}</Chip>
          ))}
        </div>

        {programs.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2">
            <Chip active={program === "ALL"} onClick={() => setProgram("ALL")}>All programs</Chip>
            {programs.map((p) => (
              <Chip key={p} active={program === p} onClick={() => setProgram(p)}>{p}</Chip>
            ))}
          </div>
        ) : null}
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "alumnus" : "alumni"}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground shadow-soft">
          No alumni match your filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center gap-3">
                {a.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.photoUrl} alt={a.name} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {a.name.charAt(0)}
                  </span>
                )}
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold leading-tight">{a.name}</span>
                  <span className="text-xs text-muted-foreground">{a.program} · {a.batchYear}</span>
                </div>
              </div>

              {(a.company || a.role) ? (
                <p className="text-sm">
                  <span className="font-medium">{a.role}</span>
                  {a.role && a.company ? " · " : ""}
                  <span className="text-muted-foreground">{a.company}</span>
                </p>
              ) : null}

              {a.quote ? (
                <p className="text-sm italic leading-relaxed text-muted-foreground">&quot;{a.quote}&quot;</p>
              ) : null}

              <div className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-foreground">
                {a.location ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5" />{a.location}
                  </span>
                ) : <span />}
                {a.linkedinUrl ? (
                  <a
                    href={a.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${a.name} on LinkedIn`}
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    <Linkedin className="size-3.5" /> Connect
                  </a>
                ) : null}
              </div>

              {a.featured ? <Badge variant="gold" className="w-fit">Featured</Badge> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        active
          ? "border-transparent bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
