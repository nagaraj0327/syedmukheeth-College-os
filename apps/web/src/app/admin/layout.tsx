import type { Metadata } from "next";
import { Toaster } from "sonner";

import { AdminAuthProvider } from "@/components/admin/auth-provider";
import { AdminFrame } from "@/components/admin/admin-frame";

export const metadata: Metadata = {
  title: "Admin · CollegeOS CMS",
  description: "Content management for CollegeOS.",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthProvider>
      <AdminFrame>{children}</AdminFrame>
      <Toaster richColors position="top-right" />
    </AdminAuthProvider>
  );
}
