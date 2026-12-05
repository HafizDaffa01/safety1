import type { Metadata } from "next";
import { ShieldPlus } from "lucide-react";
import { LandingNav } from "@/components/shell/LandingNav";

export const metadata: Metadata = {
  title: "Safety1 — P3K & Siaga Bencana",
};

export default function Home() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-dvh flex-col items-center justify-center px-6 pb-10 pt-10"
      aria-labelledby="home-title"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-red-500/15 text-red-300 ring-1 ring-red-400/30">
        <ShieldPlus className="h-12 w-12" aria-hidden="true" />
      </div>
      <h1
        id="home-title"
        className="mt-6 text-4xl font-black tracking-[-0.05em] text-white"
      >
        Safety1
      </h1>
      <LandingNav />
    </main>
  );
}