import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { BottomNav } from "@/components/shell/BottomNav";
import { DemoProvider } from "@/components/shell/DemoProvider";
import { ServiceWorkerRegister } from "@/components/shell/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "Safety1 — P3K & Siaga Bencana",
  description:
    "Panduan pertolongan pertama deterministik, peta gempa BMKG, dan AI yang tahu kapan harus menolak menjawab.",
  applicationName: "Safety1",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Safety1",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // Browser extensions can mutate <body> before hydration (e.g. cz-shortcut-listen).
  return (
    <html
      lang="id"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-full" suppressHydrationWarning>
        <DemoProvider>
          <a
            href="#main-content"
            className="sr-only z-[2000] rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-950 focus:not-sr-only focus:absolute focus:left-3 focus:top-3"
          >
            Lewati ke konten
          </a>
          {children}
          <BottomNav />
          <ServiceWorkerRegister />
        </DemoProvider>
      </body>
    </html>
  );
}