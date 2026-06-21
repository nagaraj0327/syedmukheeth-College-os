import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { gallery as seedGallery, type GalleryImage } from "@/lib/content";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion/reveal";

export function Gallery({ items = seedGallery }: { items?: GalleryImage[] }) {
  return (
    <Section id="campus" className="bg-muted/30">
      <Container className="flex flex-col gap-14">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Campus life"
            title="A campus built for belonging"
            description="200 acres of studios, courts, residences, and quiet corners — where lifelong friendships and the occasional 2 a.m. breakthrough happen."
          />
          <Reveal delay={0.1}>
            <Button variant="outline" asChild>
              <Link href="/campus-life">
                View the gallery
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>

        <div className="grid auto-rows-[200px] grid-cols-2 gap-4 sm:auto-rows-[240px] lg:grid-cols-4">
          {items.map((image, i) => (
            <Reveal
              key={image.src}
              delay={(i % 4) * 0.05}
              className={cn(
                image.span === "tall" && "row-span-2",
                image.span === "wide" && "col-span-2"
              )}
            >
              <figure className="group relative h-full w-full overflow-hidden rounded-2xl border border-border shadow-soft">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {image.alt}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
