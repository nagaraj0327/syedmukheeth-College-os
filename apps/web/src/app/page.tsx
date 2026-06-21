import { site } from "@/lib/site";
import { getLandingData } from "@/lib/cms";
import { Hero } from "@/components/sections/hero";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { Highlights } from "@/components/sections/highlights";
import { Programs } from "@/components/sections/programs";
import { Placements } from "@/components/sections/placements";
import { Gallery } from "@/components/sections/gallery";
import { Testimonials } from "@/components/sections/testimonials";
import { Happenings } from "@/components/sections/happenings";
import { CTA } from "@/components/sections/cta";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  name: site.name,
  description: site.description,
  url: site.url,
  foundingDate: String(site.established),
  email: site.contact.email,
  telephone: site.contact.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.contact.address,
  },
};

export default async function HomePage() {
  const data = await getLandingData();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero hero={data.hero} stats={data.stats} />
      <LogoMarquee items={data.recruiters} />
      <Highlights />
      <Programs items={data.programs} />
      <Placements items={data.stats} />
      <Gallery items={data.gallery} />
      <Testimonials items={data.testimonials} />
      <Happenings events={data.events} news={data.news} />
      <CTA />
    </>
  );
}
