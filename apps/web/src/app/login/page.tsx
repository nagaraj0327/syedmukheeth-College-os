"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Container } from "@/components/section";
import { Logo } from "@/components/layout/logo";

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <Container className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-28">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border shadow-lift lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
          <div aria-hidden className="absolute -right-12 -top-12 size-56 rounded-full bg-gold/20 blur-3xl" />
          <Logo />
          <div className="relative flex flex-col gap-4">
            <h2 className="font-serif text-3xl font-semibold leading-tight">
              One account for everything Veritas.
            </h2>
            <p className="text-primary-foreground/80">
              Attendance, results, fees, placements, and notices — your entire
              campus, in one secure portal.
            </p>
            <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs">
              <ShieldCheck className="size-3.5" /> Secured with role-based access
            </span>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex flex-col gap-6 bg-card p-8 sm:p-10">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold">Welcome back</h1>
            <p className="text-sm text-muted-foreground">
              Sign in to your {site.shortName} account to continue.
            </p>
          </div>

          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email or roll number</Label>
              <Input id="email" type="text" placeholder="you@veritas.edu" autoComplete="username" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-xs font-medium text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Sign in
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            New applicant?{" "}
            <Link href="/admissions" className="font-medium text-primary hover:underline">
              Start your application
            </Link>
          </p>

          <p className="rounded-lg bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
            Authentication is activated in a later build phase — this is the
            production-ready UI.
          </p>
        </div>
      </div>
    </Container>
  );
}
