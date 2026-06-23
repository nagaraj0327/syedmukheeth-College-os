"use client";

import * as React from "react";

import { defaultSiteConfig, type SiteConfig } from "@/lib/branding";
import { defaultNavigation, type Navigation } from "@/lib/navigation";

const BrandingContext = React.createContext<SiteConfig>(defaultSiteConfig);
const NavigationContext = React.createContext<Navigation>(defaultNavigation);

/**
 * Seeds the client tree with the server-fetched site config + navigation so
 * chrome (logo, header, footer) renders the college's branding and menus.
 * Components reading these hooks outside a provider fall back to bundled defaults.
 */
export function BrandingProvider({
  config,
  navigation,
  children,
}: {
  config: SiteConfig;
  navigation: Navigation;
  children: React.ReactNode;
}) {
  return (
    <BrandingContext.Provider value={config}>
      <NavigationContext.Provider value={navigation}>
        {children}
      </NavigationContext.Provider>
    </BrandingContext.Provider>
  );
}

export function useBranding(): SiteConfig {
  return React.useContext(BrandingContext);
}

export function useNavigation(): Navigation {
  return React.useContext(NavigationContext);
}
