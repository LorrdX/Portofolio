import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePageTransition } from "../transition/TransitionContext";
import { useEscapeBack } from "../hooks/useEscapeBack";
import { playBack, playConfirm, playHover } from "../audio/sfxEngine";
import { projects, type ProjectItem } from "../data/projects";
import { ProjectFilterBar, type FilterValue } from "../components/projects/ProjectFilterBar";
import { ProjectSlot } from "../components/projects/ProjectSlot";
import { ProjectDetailPanel } from "../components/projects/ProjectDetailPanel";
import {
  ProjectsFilteredEmpty,
  ProjectsGlobalEmpty,
} from "../components/projects/ProjectsEmptyState";

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

function formatCount(n: number): string {
  return String(n).padStart(2, "0");
}

const INTERACTIVE = "button, a, input, textarea, select";

export function ProjectsPage() {
  const { phase, navigateWithTransition } = usePageTransition();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [filter, setFilter] = useState<FilterValue>("ALL");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Latch satu arah, pola MenuPage: konten langsung tampil bila phase idle
  // atau overlay mulai membuka layar (exit). Tidak di-reset balik ke false
  // saat navigasi keluar.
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

  const filtered = useMemo(
    () => (filter === "ALL" ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );

  const counts = useMemo(() => {
    const base: Record<FilterValue, number> = {
      ALL: projects.length,
      WEB: 0,
      AUTOMATION: 0,
      GAME: 0,
      NETWORKING: 0,
    };
    for (const p of projects) base[p.category] += 1;
    return base;
  }, []);

  // Ganti filter: reset highlight, tutup panel, bunyi konfirmasi.
  const selectFilter = useCallback((next: FilterValue) => {
    playConfirm();
    setFilter(next);
    setHighlightIndex(0);
    setSelectedProject(null);
  }, []);

  // Hover/fokus tab: SFX hanya saat idle, di luar updater state.
  const hoverFilter = useCallback(
    (_next: FilterValue) => {
      if (phase === "idle") playHover();
    },
    [phase],
  );

  // Sorot slot: SFX hanya saat idle, panel tertutup, dan indeks benar-benar
  // berubah. playHover di luar updater state (ref pembanding).
  const highlightRef = useRef(0);
  const highlightSlot = useCallback(
    (next: number) => {
      if (phase !== "idle" || selectedProject !== null) return;
      if (next !== highlightRef.current) {
        highlightRef.current = next;
        playHover();
      }
      setHighlightIndex(next);
    },
    [phase, selectedProject],
  );

  const openProject = useCallback(
    (item: ProjectItem) => {
      if (navigatingRef.current || phase !== "idle") return;
      playConfirm();
      setSelectedProject(item);
    },
    [phase],
  );

  const closePanel = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const backToMenu = useCallback(() => {
    if (navigatingRef.current || phase !== "idle") return;
    navigatingRef.current = true;
    setNavigatedAway(true);
    playBack();
    navigateWithTransition("/menu", "ribbon");
  }, [phase, navigateWithTransition]);

  // Esc saat panel tertutup -> kembali ke /menu (hook dinonaktifkan saat panel
  // terbuka agar satu tekanan Esc tidak lompat ganda).
  useEscapeBack({ target: "/menu", enabled: selectedProject === null });

  // Keyboard daftar slot + lapisan Esc panel.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (e.key === "Escape") {
        if (target && target.closest("input, textarea, select")) return;
        if (selectedProject !== null) {
          e.preventDefault();
          // Tutup panel SAJA; useEscapeBack dinonaktifkan saat panel terbuka.
          closePanel();
          playBack();
        }
        return;
      }
      if (selectedProject !== null || phase !== "idle" || filtered.length === 0) return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        const delta = e.key === "ArrowUp" ? -1 : 1;
        const next =
          (highlightIndex + delta + filtered.length) % Math.max(filtered.length, 1);
        highlightSlot(next);
      } else if (e.key === "Enter") {
        // Abaikan bila fokus ada di elemen interaktif lain (SfxToggle,
        // tombol link, dsb.) agar tidak double-fire.
        if (target && target.closest(INTERACTIVE)) return;
        e.preventDefault();
        const item = filtered[highlightIndex];
        if (item) openProject(item);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedProject,
    phase,
    filtered.length,
    highlightIndex,
    filtered,
    highlightSlot,
    openProject,
    closePanel,
  ]);

  const headerFromY = shouldReduceMotion ? 0 : 24;

  return (
    <main className="relative min-h-screen overflow-x-clip bg-cobalt-bg pt-20 pb-16 sm:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="halftone-corner absolute top-0 left-0 h-56 w-56" />
        <div className="dot-grid-corner absolute inset-0" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-3xl px-5 sm:px-6">
        <motion.div
          initial={revealed ? false : { y: headerFromY, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE }}
        >
          <p className="text-center font-mono text-sm text-cobalt-accent">
            No. 01 — LOAD SCREEN
          </p>
          <h1 className="skew-title mt-4 text-center font-display text-5xl font-normal text-cobalt-text sm:text-6xl md:text-7xl">
            PROJECTS
          </h1>
        </motion.div>

        <ProjectFilterBar
          filter={filter}
          counts={counts}
          disabled={!revealed || shouldReduceMotion}
          onHoverTab={hoverFilter}
          onSelect={selectFilter}
        />

        <div className="mt-12 flex flex-col items-center gap-8">
          {projects.length === 0 ? (
            <ProjectsGlobalEmpty onBackToMenu={backToMenu} />
          ) : filtered.length === 0 ? (
            <ProjectsFilteredEmpty filterLabel={filter} onReset={() => selectFilter("ALL")} />
          ) : (
            filtered.map((item, i) => (
              <ProjectSlot
                key={item.id}
                item={item}
                index={i}
                active={i === highlightIndex}
                disabled={!revealed || shouldReduceMotion}
                onHighlight={highlightSlot}
                onOpen={openProject}
              />
            ))
          )}
        </div>

        <p className="mt-14 hidden text-center font-mono text-xs text-cobalt-text/60 sm:block">
          ↑↓ SOROT · ENTER BUKA · ESC KEMBALI
        </p>
        <p className="mt-14 text-center font-mono text-xs text-cobalt-text/60 sm:hidden">
          SENTUH SLOT UNTUK BUKA
        </p>
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={backToMenu}
            className="skew-title cursor-pointer bg-cobalt-text px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            BACK TO MENU [ESC]
          </button>
        </div>
        <p className="mt-8 text-center font-mono text-xs text-cobalt-text/40">
          {formatCount(filtered.length)} / {formatCount(projects.length)} SLOTS
        </p>
      </section>

      <ProjectDetailPanel project={selectedProject} onClose={closePanel} />
    </main>
  );
}
