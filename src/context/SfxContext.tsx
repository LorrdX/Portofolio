import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { playToggleOn, setSfxEnabled, unlockAudio } from "../audio/sfxEngine";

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
  const enabledRef = useRef(enabled);
  const firstRenderRef = useRef(true);

  // Sinkronkan flag mesin sfx dengan state React (termasuk hasil reload).
  useEffect(() => {
    setSfxEnabled(enabled);
  }, [enabled]);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // abaikan: privacy mode / storage penuh, state tetap berganti di memori
    }
    // Pemicu audio SATU-SATUNYA di sini (di luar updater agar aman StrictMode):
    // saat OFF -> ON, urutan wajib setSfxEnabled -> unlockAudio -> playToggleOn.
    setSfxEnabled(next);
    if (next) {
      unlockAudio();
      playToggleOn();
    }
    setEnabled(next);
  }, []);

  // Saat reload dengan localStorage sudah ON, AudioContext suspended harus
  // dibangunkan oleh interaksi user pertama (click/keydown).
  useEffect(() => {
    if (!enabled) return;
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      const wake = () => unlockAudio();
      window.addEventListener("pointerdown", wake, { once: true });
      window.addEventListener("keydown", wake, { once: true });
      return () => {
        window.removeEventListener("pointerdown", wake);
        window.removeEventListener("keydown", wake);
      };
    }
  }, [enabled]);

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle]);

  return <SfxContext.Provider value={value}>{children}</SfxContext.Provider>;
}

export function useSfx(): SfxContextValue {
  const ctx = useContext(SfxContext);
  if (!ctx) throw new Error("useSfx harus dipakai di dalam SfxProvider");
  return ctx;
}
