import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router";
import { useReducedMotion } from "motion/react";
import { playSlash, playRibbon } from "../audio/sfxEngine";

export type TransitionVariant = "slash" | "ribbon";
export type TransitionPhase = "idle" | "enter" | "hold" | "exit";

interface TransitionContextValue {
  phase: TransitionPhase;
  variant: TransitionVariant;
  navigateWithTransition: (to: string, variant?: TransitionVariant) => void;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

// ===== Timing transisi (tweak di satu tempat ini saja) =====
// slash: enter 480 -> hold 200 -> exit 520 (total ~1.20s)
// ribbon: enter 500 -> hold 220 -> exit 580 (total ~1.30s)
// Durasi per lapisan di variants.ts = fase - stagger terakhir, jadi
// (maxStagger + layerDuration) selesai tepat di akhir enter/exit.
export const SLASH_ENTER_MS = 480;
export const SLASH_HOLD_MS = 200;
export const SLASH_EXIT_MS = 520;
export const RIBBON_ENTER_MS = 500;
export const RIBBON_HOLD_MS = 220;
export const RIBBON_EXIT_MS = 580;

const TIMING = {
  slash: { enter: SLASH_ENTER_MS, hold: SLASH_HOLD_MS, exit: SLASH_EXIT_MS },
  ribbon: { enter: RIBBON_ENTER_MS, hold: RIBBON_HOLD_MS, exit: RIBBON_EXIT_MS },
} as const;

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [variant, setVariant] = useState<TransitionVariant>("slash");

  // Guard utama: hanya transitionId terbaru yang boleh mengubah fase.
  // Aman dari React StrictMode (double-invoke effect) dan double-click.
  const transitionIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const pendingToRef = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const resetToIdle = useCallback(() => {
    clearTimers();
    pendingToRef.current = null;
    transitionIdRef.current += 1;
    setPhase("idle");
  }, [clearTimers]);

  // Back/Forward browser (popstate eksternal): navigasi sudah terjadi tanpa
  // overlay; paksa kembali ke idle. Inilah SATU-SATUNYA tempat navigasi
  // mengganggu transisi berjalan — navigate(to) internal tidak menyentuh ini.
  useEffect(() => {
    const onPopState = () => resetToIdle();
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      clearTimers(); // cleanup hanya saat provider benar-benar unmount
    };
  }, [resetToIdle, clearTimers]);

  const navigateWithTransition = useCallback(
    (to: string, nextVariant: TransitionVariant = "slash") => {
      if (shouldReduceMotion) {
        navigate(to);
        return;
      }
      if (to === location.pathname) return;
      if (phase !== "idle") return; // tolak klik ganda saat transisi berjalan

      // SFX hanya di jalur yang benar-benar dieksekusi (setelah semua guard).
      if (nextVariant === "slash") playSlash();
      else playRibbon();

      const t = TIMING[nextVariant];
      const id = ++transitionIdRef.current;
      pendingToRef.current = to;
      setVariant(nextVariant);
      setPhase("enter");

      // Jadwal deterministik: enter -> navigate+hold -> exit -> idle.
      timersRef.current.push(
        window.setTimeout(() => {
          if (transitionIdRef.current !== id) return;
          const target = pendingToRef.current;
          pendingToRef.current = null;
          if (target !== null) navigate(target);
          setPhase("hold");
          timersRef.current.push(
            window.setTimeout(() => {
              if (transitionIdRef.current !== id) return;
              setPhase("exit");
              timersRef.current.push(
                window.setTimeout(() => {
                  if (transitionIdRef.current !== id) return;
                  setPhase("idle");
                }, t.exit),
              );
            }, t.hold),
          );
        }, t.enter),
      );
    },
    [location.pathname, navigate, phase, shouldReduceMotion],
  );

  const value = useMemo<TransitionContextValue>(
    () => ({ phase, variant, navigateWithTransition }),
    [phase, variant, navigateWithTransition],
  );

  return <TransitionContext.Provider value={value}>{children}</TransitionContext.Provider>;
}

export function usePageTransition(): TransitionContextValue {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("usePageTransition harus dipakai di dalam TransitionProvider");
  return ctx;
}
