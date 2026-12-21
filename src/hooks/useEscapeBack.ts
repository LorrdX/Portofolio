import { useEffect, useRef } from "react";
import { usePageTransition } from "../transition/TransitionContext";
import { playBack } from "../audio/sfxEngine";

interface EscapeBackOptions {
  target?: string;
  enabled?: boolean;
}

// Esc global untuk halaman dalam: kembali ke `target` dengan transisi ribbon.
//
// Pola sama dengan MenuPage yang terbukti jalan: listener dipasang ulang
// setiap kali phase/navigateWithTransition berubah (deps lengkap), sehingga
// handler SELALU membaca nilai terbaru — bukan closure saat mount di tengah
// transisi. Guard ref anti double-fire di-reset saat phase kembali "idle"
// dan saat unmount.
export function useEscapeBack({ target = "/menu", enabled = true }: EscapeBackOptions = {}) {
  const { phase, navigateWithTransition } = usePageTransition();
  const navigatingRef = useRef(false);

  // Reset guard saat transisi selesai (phase kembali idle) dan saat unmount.
  useEffect(() => {
    if (phase === "idle") navigatingRef.current = false;
  }, [phase]);
  useEffect(() => {
    return () => {
      navigatingRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Esc") return;
      if (e.repeat) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select")) return;
      if (navigatingRef.current || phase !== "idle") return;

      e.preventDefault();
      navigatingRef.current = true;
      playBack();
      navigateWithTransition(target, "ribbon");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, phase, navigateWithTransition, target]);
}
