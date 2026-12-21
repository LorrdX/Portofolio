import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePageTransition } from "../transition/TransitionContext";
import { playBack, playConfirm, playHover } from "../audio/sfxEngine";

interface MenuSlot {
  no: string;
  label: string;
  desc: string;
  to: string;
}

const SLOTS: MenuSlot[] = [
  { no: "01", label: "PROJECTS", desc: "Arsip proyek & studi kasus", to: "/projects" },
  { no: "02", label: "PROFILE", desc: "Siapa yang ada di balik layar", to: "/profile" },
  { no: "03", label: "SKILLS", desc: "Perkakas harian & sertifikasi", to: "/skills" },
  { no: "04", label: "CONTACT", desc: "Saluran komunikasi & pesan", to: "/contact" },
];

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;
const STAGGER_S = 0.05;

export function MenuPage() {
  const { phase, navigateWithTransition } = usePageTransition();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [activeIndex, setActiveIndex] = useState(0);
  const navigatingRef = useRef(false);

  // Latch satu arah: menu langsung tampil bila dibuka via URL langsung
  // (phase idle) atau saat overlay mulai membuka layar (phase exit).
  // Setelah transisi keluar dari /menu dimulai (navigatedAway), tetap
  // tampil agar menu tidak menghilang di balik overlay ribbon.
  const [navigatedAway, setNavigatedAway] = useState(false);
  const revealed = navigatedAway || phase === "idle" || phase === "exit";

  const openSlot = useCallback(
    (to: string) => {
      if (navigatingRef.current || phase !== "idle") return;
      navigatingRef.current = true;
      setNavigatedAway(true);
      // Suara sesuai arah: kembali ke "/" = playBack, buka slot = playConfirm
      if (to === "/") {
        playBack();
      } else {
        playConfirm();
      }
      navigateWithTransition(to, "ribbon");
    },
    [phase, navigateWithTransition],
  );

  // Pemilih slot: bunyi hover HANYA saat idle dan indeks benar-benar berubah.
  // Audio di luar updater setActiveIndex agar tidak dobel saat StrictMode.
  const selectIndex = useCallback(
    (nextIndex: number) => {
      if (phase !== "idle" || nextIndex === activeIndex) return;
      playHover();
      setActiveIndex(nextIndex);
    },
    [phase, activeIndex],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.closest("button, a, input, textarea, select") &&
        (e.key === "Enter" || e.key === "Escape")
      ) {
        // Fokus ada di elemen interaktif lain (mis. SfxToggle): biarkan
        // handler default/onClick elemen itu yang bekerja.
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        selectIndex((activeIndex - 1 + SLOTS.length) % SLOTS.length);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        selectIndex((activeIndex + 1) % SLOTS.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        openSlot(SLOTS[activeIndex].to);
      } else if (e.key === "Escape") {
        e.preventDefault();
        openSlot("/");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, openSlot, selectIndex]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-x-clip bg-cobalt-bg pt-20 pb-12">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="halftone-corner absolute top-0 left-0 h-56 w-56" />
        <div className="dot-grid-corner absolute inset-0" />
      </div>

      <section className="relative z-10 w-full max-w-xl px-6 text-center">
        <p className="font-mono text-sm text-cobalt-accent">No. 00 — MAIN HUB</p>
        <h1 className="skew-title mt-4 font-display text-5xl font-normal text-cobalt-text sm:text-6xl">
          MENU
        </h1>

        <nav className="mt-10 flex flex-col items-center gap-5">
          {SLOTS.map((slot, i) => {
            const isActive = i === activeIndex;
            const fromX = i % 2 === 0 ? -60 : 60; // sisi berlawanan per indeks
            return (
              <div key={slot.to} className="w-72 sm:w-80">
                {/* motion.div khusus entrance; offset aktif ada di tombol
                    agar pergantian indeks tidak memutar ulang stagger */}
                <motion.div
                  initial={shouldReduceMotion ? false : { x: fromX, opacity: 0 }}
                  animate={revealed || shouldReduceMotion ? { x: 0, opacity: 1 } : { x: fromX, opacity: 0 }}
                  transition={{ duration: 0.35, ease: ENTER_EASE, delay: i * STAGGER_S }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => selectIndex(i)}
                    onFocus={() => selectIndex(i)}
                    onClick={() => openSlot(slot.to)}
                    className={`skew-title w-full cursor-pointer px-6 py-3 text-left font-display text-xl font-normal transition-transform duration-150 ${
                      isActive
                        ? "translate-x-2 bg-cobalt-accent text-cobalt-bg shadow-hard-on-dark-hover"
                        : "bg-cobalt-text text-cobalt-bg shadow-hard hover:bg-cobalt-highlight"
                    }`}
                  >
                    <span className="mr-3 font-mono text-sm">{slot.no}</span>
                    {slot.label}
                  </button>
                </motion.div>
                {/* Deskripsi di LUAR tombol skew agar tetap lurus; jarak
                    ekstra agar tidak mepet bayangan yang melebar ke bawah */}
                <p className="mt-2.5 font-sans text-xs text-cobalt-text/60">
                  {slot.desc}
                </p>
              </div>
            );
          })}
        </nav>

        <p className="mt-12 hidden font-mono text-xs text-cobalt-text/60 sm:block">
          ↑↓ PILIH · ENTER BUKA · ESC KEMBALI
        </p>
        <p className="mt-12 font-mono text-xs text-cobalt-text/60 sm:hidden">
          SENTUH MENU UNTUK BUKA
        </p>
      </section>
    </main>
  );
}
