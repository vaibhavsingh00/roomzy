import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/components/ui/Toast";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MobileNav } from "@/components/layout/MobileNav";
import { PageShell } from "@/components/layout/PageShell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ROOMZY · India's Smartest AI-Powered Room Discovery Platform",
    template: "%s · ROOMZY",
  },
  description:
    "Discover verified rooms, flats and PGs with AI-powered recommendations, trusted owners and seamless booking.",
  openGraph: {
    title: "ROOMZY",
    description: "India's Smartest AI-Powered Room Discovery Platform",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#003A8C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light scroll-smooth">
      <body className="bg-ink text-snow overflow-x-hidden font-body selection:bg-gold/30 selection:text-snow antialiased">
        <AuthProvider>
          <ToastProvider>
            <SiteHeader />
            <PageShell>{children}</PageShell>
            <MobileNav />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
