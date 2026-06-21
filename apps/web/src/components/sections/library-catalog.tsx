"use client";

import * as React from "react";
import { Search, BookText, BookOpen, Newspaper, FileText, NotebookPen, ExternalLink, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { LibraryItem, LibraryType } from "@/lib/library";

const TYPE_META: Record<LibraryType, { label: string; icon: LucideIcon }> = {
  BOOK: { label: "Book", icon: BookText },
  EBOOK: { label: "E-book", icon: BookOpen },
  JOURNAL: { label: "Journal", icon: Newspaper },
  PAPER: { label: "Question paper", icon: FileText },
  NOTES: { label: "Lecture notes", icon: NotebookPen },
};

const TYPE_ORDER: LibraryType[] = ["BOOK", "EBOOK", "JOURNAL", "PAPER", "NOTES"];

export function LibraryCatalog({ items }: { items: LibraryItem[] }) {
  const [query, setQuery] = React.useState("");
  const [type, setType] = React.useState<LibraryType | "ALL">("ALL");
  const [subject, setSubject] = React.useState<string>("ALL");

  const subjects = React.useMemo(
    () => Array.from(new Set(items.map((i) => i.subject))).sort(),
    [items]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (type !== "ALL" && i.type !== type) return false;
      if (subject !== "ALL" && i.subject !== subject) return false;
      if (q && !(`${i.title} ${i.author}`.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [items, query, type, subject]);

  const typesPresent = TYPE_ORDER.filter((t) => items.some((i) => i.type === t));

  return (
    <div className="flex flex-col gap-6">
      {/* Controls */}
      <div className="flex flex-col gap-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or author..."
            className="pl-9"
            aria-label="Search the library"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterChip active={type === "ALL"} onClick={() => setType("ALL")}>
            All types
          </FilterChip>
          {typesPresent.map((t) => {
            const Icon = TYPE_META[t].icon;
            return (
              <FilterChip key={t} active={type === t} onClick={() => setType(t)}>
                <Icon className="size-3.5" /> {TYPE_META[t].label}
              </FilterChip>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterChip active={subject === "ALL"} onClick={() => setSubject("ALL")}>
            All subjects
          </FilterChip>
          {subjects.map((s) => (
            <FilterChip key={s} active={subject === s} onClick={() => setSubject(s)}>
              {s}
            </FilterChip>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "resource" : "resources"}
      </p>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground shadow-soft">
          No resources match your filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <Badge variant={item.available ? "success" : "muted"}>
                    {item.available ? "Available" : "On loan"}
                  </Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold leading-snug">{item.title}</h3>
                  {item.author ? (
                    <p className="text-xs text-muted-foreground">{item.author}</p>
                  ) : null}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                  <Badge variant="outline">{item.subject}</Badge>
                  {item.year ? (
                    <span className="text-xs text-muted-foreground">{item.year}</span>
                  ) : null}
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Open <ExternalLink className="size-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterChip({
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
