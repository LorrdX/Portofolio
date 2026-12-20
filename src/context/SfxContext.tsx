import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

interface SfxContextValue {
  enabled: boolean;
  toggle: () => void;
}

const SfxContext = createContext<SfxContextValue | null>(null);

const STORAGE_KEY = "sfx-enabled";

function readInitial(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false; // default wajib OFF
  }
}

export function SfxProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(readInitial);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // abaikan: privacy mode / storage penuh, state tetap berganti di memori
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle]);

  return <SfxContext.Provider value={value}>{children}</SfxContext.Provider>;
}

export function useSfx(): SfxContextValue {
  const ctx = useContext(SfxContext);
  if (!ctx) throw new Error("useSfx harus dipakai di dalam SfxProvider");
  return ctx;
}
