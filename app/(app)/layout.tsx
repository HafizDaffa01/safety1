import type { ReactNode } from "react";
import { AppHeader } from "@/components/shell/AppHeader";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <AppHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="app-main mx-auto max-w-5xl px-4 pt-5"
      >
        {children}
      </main>
    </div>
  );
}