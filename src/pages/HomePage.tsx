import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePageTransition } from "../transition/TransitionContext";
import { playConfirm } from "../audio/sfxEngine";
import { profile } from "../data/profile";

export function HomePage() {
  const { navigateWithTransition, phase } = usePageTransition();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [isStarting, setIsStarting] = useState(false);
  const startRef = useRef(false);
  const slamTimeoutRef = useRef<number | null>(null);

  const startGame = () => {
    if (startRef.current || phase !== "idle") return;
    startRef.current = true;
    playConfirm();
    if (shouldReduceMotion) {
      navigateWithTransition("/menu", "slash");
      return;
    }
    setIsStarting(true);
    slamTimeoutRef.current = window.setTimeout(() => {
      slamTimeoutRef.current = null;
      navigateWithTransition("/menu", "slash");
    }, 100);
  };

  // Enter global: lewati bila fokus ada di elemen interaktif (mis. SfxToggle)
  // agar tidak double-fire dengan onClick tombol tersebut.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest("button, a, input, textarea, select")
      ) {
        return;
      }
      e.preventDefault();
      startGame();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (slamTimeoutRef.current !== null) {
        window.clearTimeout(slamTimeoutRef.current);
        slamTimeoutRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shouldReduceMotion]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-x-clip bg-cobalt-bg pt-16 pb-12">
      {/* Latar grafis tajam: tekstur sudut + bentuk geometri diagonal statis */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="halftone-corner absolute top-0 left-0 h-56 w-56" />
        <div className="halftone-corner absolute right-0 bottom-0 h-56 w-56" />
        <div className="dot-grid-corner absolute inset-0" />
        <motion.div
          className="absolute top-[12%] -left-16 h-64 w-40 bg-cobalt-surface"
          style={{ transform: "skewX(-10deg)" }}
          animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[8%] bottom-[14%] h-40 w-24 bg-cobalt-accent/10"
          style={{ transform: "skewX(-10deg)" }}
          animate={shouldReduceMotion ? undefined : { y: [0, 12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      <section className="relative z-10 text-center">
        <p className="font-mono text-xs tracking-widest text-cobalt-highlight sm:text-sm">
          [{profile.status}]
        </p>
        <h1 className="skew-title mt-5 font-display text-5xl leading-[0.95] font-normal text-cobalt-text sm:text-6xl md:text-8xl">
          {profile.name}
        </h1>
        <p className="mt-5 text-sm text-cobalt-text/70 sm:text-base">{profile.role}</p>
        <motion.button
          type="button"
          onClick={startGame}
          animate={isStarting ? { scale: [1, 0.94, 1.06] } : undefined}
          transition={{ duration: 0.1, ease: "easeOut" }}
          className="skew-title mt-10 inline-block cursor-pointer bg-cobalt-accent px-8 py-4 font-display text-xl font-normal text-cobalt-bg shadow-hard-on-dark hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard-on-dark-hover sm:px-10 sm:text-2xl"
        >
          PRESS START [ENTER]
        </motion.button>
      </section>
    </main>
  );
}
