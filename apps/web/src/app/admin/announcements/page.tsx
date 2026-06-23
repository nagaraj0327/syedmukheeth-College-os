"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Send, Megaphone, Users, GraduationCap, Building2 } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

type Audience = "ALL" | "STUDENT" | "FACULTY";

const AUDIENCES: { value: Audience; label: string; hint: string; icon: typeof Users }[] = [
  { value: "ALL", label: "Everyone", hint: "All portal users", icon: Users },
  { value: "STUDENT", label: "Students", hint: "Students only", icon: GraduationCap },
  { value: "FACULTY", label: "Faculty", hint: "Faculty & HODs", icon: Building2 },
];

export default function AnnouncementsPage() {
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [category, setCategory] = React.useState("General");
  const [audience, setAudience] = React.useState<Audience>("ALL");
  const [pinned, setPinned] = React.useState(false);
  const [sending, setSending] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/api/admin/notices", {
        title,
        body,
        category,
        audience,
        pinned,
        isPublished: true,
      });
      toast.success("Announcement sent - it's now in the portal");
      setTitle("");
      setBody("");
      setCategory("General");
      setAudience("ALL");
      setPinned(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        toast.error("Title needs at least 3 characters");
      } else {
        toast.error(err instanceof ApiError ? err.message : "Failed to send");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <Megaphone className="size-6 text-primary" /> Send announcement
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Post a notice to the student/faculty portal. It appears instantly under{" "}
          <Link href="/zone/notices" className="text-primary hover:underline" target="_blank">
            Notices
          </Link>{" "}
          and rings the notification bell for the people you choose.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
      >
        <div className="flex flex-col gap-2">
          <Label>Who should see this?</Label>
          <div className="grid gap-3 sm:grid-cols-3">
            {AUDIENCES.map((a) => (
              <button
                key={a.value}
                type="button"
                onClick={() => setAudience(a.value)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
                  audience === a.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-accent/50"
                )}
              >
                <a.icon className="size-4 text-primary" />
                <span className="text-sm font-medium">{a.label}</span>
                <span className="text-xs text-muted-foreground">{a.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="title">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            value={title}
            required
            minLength={3}
            placeholder="e.g. Mid-semester exams begin July 28"
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="body">Message</Label>
          <Textarea
            id="body"
            value={body}
            rows={5}
            placeholder="Write the announcement details..."
            onChange={(e) => setBody(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            value={category}
            placeholder="e.g. Exam, Event, Placement"
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3">
          <div className="flex flex-col">
            <Label htmlFor="pinned">Pin to top</Label>
            <span className="text-xs text-muted-foreground">
              Keep it above other notices.
            </span>
          </div>
          <Switch id="pinned" checked={pinned} onCheckedChange={setPinned} />
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={sending}>
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Send announcement
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/notices">Manage all notices</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
