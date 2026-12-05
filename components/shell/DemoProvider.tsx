"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type DemoContextValue = {
  isDemo: boolean;
  setDemo: (value: boolean) => void;
  toggleDemo: () => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsDemo(new URLSearchParams(window.location.search).get("demo") === "1");
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const setDemo = (value: boolean) => {
    setIsDemo(value);
    const url = new URL(window.location.href);
    if (value) url.searchParams.set("demo", "1");
    else url.searchParams.delete("demo");
    window.history.replaceState({}, "", url);
  };

  return (
    <DemoContext.Provider
      value={{
        isDemo,
        setDemo,
        toggleDemo: () => setDemo(!isDemo),
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoMode(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemoMode must be used inside DemoProvider");
  }
  return context;
}