import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";

import "./globals.css";
import { getSiteConfig, brandColorStyle } from "@/lib/branding";
import { getNavigation } from "@/lib/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import { BrandingProvider } from "@/components/branding/branding-provider";
import { LayoutChrome } from "@/components/layout/layout-chrome";
import { PortalAuthProvider } from "@/components/portal/auth-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz"],
});

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const title = `${config.collegeName} - ${config.tagline}`;
  return {
    metadataBase: new URL(config.url),
    title: {
      default: title,
      template: `%s · ${config.shortName}`,
    },
    description: config.description,
    keywords: [
      "university",
      "engineering college",
      "admissions",
      "placements",
      "B.Tech",
      "MBA",
      config.collegeName,
    ],
    authors: [{ name: config.collegeName }],
    ...(config.faviconUrl ? { icons: { icon: config.faviconUrl } } : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: config.url,
      siteName: config.collegeName,
      title,
      description: config.description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: config.description,
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0e16" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [config, navigation] = await Promise.all([
    getSiteConfig(),
    getNavigation(),
  ]);
  const brandStyle = brandColorStyle(config);

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${fraunces.variable} font-sans`}>
        {/* Admin-configured brand colors override the design tokens site-wide. */}
        {brandStyle && (
          <style dangerouslySetInnerHTML={{ __html: brandStyle }} />
        )}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <BrandingProvider config={config} navigation={navigation}>
            <PortalAuthProvider>
              <LayoutChrome>{children}</LayoutChrome>
            </PortalAuthProvider>
          </BrandingProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
