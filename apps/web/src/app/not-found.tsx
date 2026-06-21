import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/section";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center gap-6 py-32 text-center">
      <span className="font-serif text-7xl font-semibold text-primary sm:text-8xl">
        404
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">Page not found</h1>
        <p className="max-w-md text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
          Let&apos;s get you back on track.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="/">
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/contact">
            <ArrowLeft className="size-4" />
            Contact us
          </Link>
        </Button>
      </div>
    </Container>
  );
}
