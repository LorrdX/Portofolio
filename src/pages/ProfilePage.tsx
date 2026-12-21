import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePageTransition } from "../transition/TransitionContext";
import { useEscapeBack } from "../hooks/useEscapeBack";
import { playBack, playConfirm } from "../audio/sfxEngine";
import { profile } from "../data/profile";
import { certification } from "../data/skills";

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

const INTERACTIVE = "button, a, input, textarea, select";

interface QuickLink {
  label: string;
  to: string;
  no: string;
}

const QUICK_LINKS: QuickLink[] = [
  { label: "PROJECTS", to: "/projects", no: "01" },
  { label: "SKILLS", to: "/skills", no: "03" },
];

function formatNo(n: number): string {
  return String(n).padStart(2, "0");
}

export function ProfilePage() {
  const { phase, navigateWithTransition } = usePageTransition();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [navigatedAway, setNavigatedAway] = useState(false);
  const navigatingRef = useRef(false);
  const revealed = navigatedAway || phase === "idle" || phase === "exit";

  // Reset guard anti double-fire saat phase kembali idle dan saat unmount.
  useEffect(() => {
    if (phase === "idle") navigatingRef.current = false;
  }, [phase]);
  useEffect(() => {
    return () => {
      navigatingRef.current = false;
    };
  }, []);

  useEscapeBack({ target: "/menu", enabled: true });

  const goTo = useCallback(
    (to: string) => {
      if (navigatingRef.current || phase !== "idle") return;
      navigatingRef.current = true;
      setNavigatedAway(true);
      playConfirm();
      navigateWithTransition(to, "ribbon");
    },
    [phase, navigateWithTransition],
  );

  const backToMenu = useCallback(() => {
    if (navigatingRef.current || phase !== "idle") return;
    navigatingRef.current = true;
    setNavigatedAway(true);
    playBack();
    navigateWithTransition("/menu", "ribbon");
  }, [phase, navigateWithTransition]);

  // Keyboard: 1/2 lompat cepat ke PROJECTS/SKILLS; abaikan bila fokus di
  // elemen interaktif lain.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key !== "1" && e.key !== "2") return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest(INTERACTIVE)) return;
      const link = QUICK_LINKS[Number(e.key) - 1];
      if (link) goTo(link.to);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo]);

  const delay = (i: number) => (shouldReduceMotion ? 0 : 0.08 + i * 0.06);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-cobalt-bg pt-20 pb-16 sm:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="halftone-corner absolute top-0 left-0 h-56 w-56" />
        <div className="dot-grid-corner absolute inset-0" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-3xl px-5 sm:px-6">
        <motion.div
          initial={revealed ? false : { y: shouldReduceMotion ? 0 : 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE }}
        >
          <p className="text-center font-mono text-sm text-cobalt-accent">
            No. 02 — DOSSIER
          </p>
          <h1 className="skew-title mt-4 text-center font-display text-5xl font-normal text-cobalt-text sm:text-6xl md:text-7xl">
            PROFILE
          </h1>
        </motion.div>

        {/* Kartu identitas utama */}
        <motion.div
          initial={revealed ? false : { x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(0) }}
          className="mt-12 border-2 border-cobalt-highlight bg-cobalt-surface p-6 shadow-hard sm:p-8"
        >
          <p className="font-mono text-xs text-cobalt-accent">[{profile.status}]</p>
          <h2 className="skew-title mt-3 font-display text-3xl font-normal text-cobalt-text sm:text-4xl">
            {profile.name}
          </h2>
          <p className="mt-3 font-sans text-sm text-cobalt-text/80">{profile.role}</p>
          {/* Paragraf lurus — tanpa skew */}
          <p className="mt-4 font-sans text-sm leading-relaxed text-cobalt-text/70">
            {profile.education}. {profile.bio}
          </p>
        </motion.div>

        {/* Kartu ringkas highlight */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <motion.div
            initial={revealed ? false : { x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(1) }}
            className="border border-cobalt-highlight bg-cobalt-surface/60 p-5 shadow-hard"
          >
            <p className="font-mono text-xs tracking-widest text-cobalt-accent">FOKUS UTAMA</p>
            <p className="mt-2 font-sans text-sm text-cobalt-text/80">
              Full-stack web, database, dan jaringan komputer.
            </p>
          </motion.div>
          <motion.div
            initial={revealed ? false : { y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(2) }}
            className="border border-cobalt-highlight bg-cobalt-surface/60 p-5 shadow-hard"
          >
            <p className="font-mono text-xs tracking-widest text-cobalt-accent">BASIS</p>
            <p className="mt-2 font-sans text-sm text-cobalt-text/80">
              Pekalongan, Indonesia — terbuka remote & on-site.
            </p>
          </motion.div>
          <motion.div
            initial={revealed ? false : { x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(3) }}
            className="border border-cobalt-highlight bg-cobalt-surface/60 p-5 shadow-hard"
          >
            <p className="font-mono text-xs tracking-widest text-cobalt-accent">SERTIFIKASI AKTIF</p>
            <p className="skew-title mt-2 font-display text-xl font-normal text-cobalt-accent">
              {certification.title}
            </p>
            <p className="mt-1 font-mono text-xs text-cobalt-text/70">{certification.issuer}</p>
          </motion.div>
        </div>

        {/* Navigasi silang cepat */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {QUICK_LINKS.map((link, i) => (
            <motion.button
              key={link.to}
              type="button"
              onClick={() => goTo(link.to)}
              initial={revealed ? false : { y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.3, ease: ENTER_EASE, delay: delay(4 + i) }}
              className="skew-title cursor-pointer bg-cobalt-text px-5 py-2.5 font-mono text-sm text-cobalt-bg shadow-hard hover:bg-cobalt-highlight hover:shadow-hard-hover"
            >
              {link.label} [{link.no}]
            </motion.button>
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={backToMenu}
            className="skew-title cursor-pointer bg-cobalt-text px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            BACK TO MENU [ESC]
          </button>
        </div>
        <p className="mt-8 text-center font-mono text-xs text-cobalt-text/60 sm:hidden">
          SENTUH KARTU / TOMBOL UNTUK NAVIGASI
        </p>
      </section>
    </main>
  );
}
