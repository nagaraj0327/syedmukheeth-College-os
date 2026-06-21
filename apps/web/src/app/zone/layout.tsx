import { PortalShell } from "@/components/portal/portal-shell";

export default function ZoneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PortalShell>{children}</PortalShell>;
}
