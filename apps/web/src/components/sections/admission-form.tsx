"use client";

import * as React from "react";
import { Send, CheckCircle2 } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const PROGRAMS = [
  "B.Tech - Computer Science & Engineering",
  "B.Tech - Electronics & Communication",
  "B.Tech - Mechanical Engineering",
  "B.Tech - Data Science & AI",
  "B.Tech - Biotechnology",
  "MBA",
  "M.Tech",
];

export function AdmissionForm() {
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">(
    "idle"
  );
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("submitting");
    setError(null);
    try {
      await api.post("/api/public/applications", {
        name: String(form.get("name")).trim(),
        email: String(form.get("email")).trim(),
        phone: String(form.get("phone")).trim(),
        program: String(form.get("program")),
        message: String(form.get("message") ?? "").trim(),
      });
      setStatus("success");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Couldn't submit your application. Please try again.";
      setError(message);
      setStatus("idle");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
        <span className="grid size-14 place-items-center rounded-full bg-success/12 text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <h3 className="text-xl font-semibold">Application received</h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          Thanks for applying to Veritas. Our admissions team will review your
          application and reach out by email within two working days.
        </p>
        <Button variant="outline" onClick={() => setStatus("idle")}>
          Submit another application
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-7 shadow-soft"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" required placeholder="Ananya Rao" autoComplete="name" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" required placeholder="+91 90000 12345" autoComplete="tel" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="program">Program</Label>
          <select
            id="program"
            name="program"
            required
            defaultValue=""
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>
              Select a program
            </option>
            {PROGRAMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="message">Anything you&apos;d like us to know? (optional)</Label>
        <Textarea id="message" name="message" placeholder="Test scores, achievements, questions..." />
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      <Button type="submit" size="lg" disabled={status === "submitting"}>
        {status === "submitting" ? "Submitting..." : "Submit application"}
        <Send className="size-4" />
      </Button>
    </form>
  );
}
