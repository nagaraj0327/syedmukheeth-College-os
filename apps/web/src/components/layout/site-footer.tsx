import Link from "next/link";
import { Mail, MapPin, Phone, Linkedin, Twitter, Instagram, Youtube } from "lucide-react";

import { site, footerNav } from "@/lib/site";
import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/section";

const social = [
  { icon: Twitter, href: site.social.twitter, label: "Twitter" },
  { icon: Linkedin, href: site.social.linkedin, label: "LinkedIn" },
  { icon: Instagram, href: site.social.instagram, label: "Instagram" },
  { icon: Youtube, href: site.social.youtube, label: "YouTube" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div className="flex flex-col gap-5">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {site.description}
            </p>
            <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                {site.contact.address}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-primary" />
                <a href={`tel:${site.contact.phone}`} className="hover:text-foreground">
                  {site.contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-primary" />
                <a href={`mailto:${site.contact.email}`} className="hover:text-foreground">
                  {site.contact.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerNav.map((group) => (
              <div key={group.title} className="flex flex-col gap-3.5">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {site.name}. All rights reserved.
            </p>
            <p className="text-sm text-muted-foreground">
              Designed &amp; built by{" "}
              <a
                href="https://www.linkedin.com/in/syedmukheeth/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                <Linkedin className="size-3.5" />
                Syed Mukheeth
              </a>
            </p>
          </div>
          <div className="flex items-center gap-1">
            {social.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Icon className="size-[1.1rem]" />
              </a>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
