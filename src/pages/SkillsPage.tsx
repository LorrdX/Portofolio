import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePageTransition } from "../transition/TransitionContext";
import { useEscapeBack } from "../hooks/useEscapeBack";
import { playBack, playConfirm, playHover } from "../audio/sfxEngine";
import { certification, skillGroups } from "../data/skills";

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

type FilterValue = string; // id grup atau "ALL"

interface FilterTab {
  id: FilterValue;
  label: string;
  count: number;
}

function formatCount(n: number): string {
  return String(n).padStart(2, "0");
}

export function SkillsPage() {
  const { phase, navigateWithTransition } = usePageTransition();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [filter, setFilter] = useState<FilterValue>("ALL");
  const [navigatedAway, setNavigatedAway] = useState(false);
  const navigatingRef = useRef(false);
  const revealed = navigatedAway || phase === "idle" || phase === "exit";

  // Reset guard anti double-fire.
  useEffect(() => {
    if (phase === "idle") navigatingRef.current = false;
  }, [phase]);
  useEffect(() => {
    return () => {
      navigatingRef.current = false;
    };
  }, []);

  useEscapeBack({ target: "/menu", enabled: true });

  const tabs = useMemo<FilterTab[]>(
    () => [
      { id: "ALL", label: "ALL", count: skillGroups.reduce((n, g) => n + g.skills.length, 0) },
      ...skillGroups.map((g) => ({ id: g.id, label: g.label, count: g.skills.length })),
    ],
    [],
  );

  const visibleGroups = useMemo(
    () => (filter === "ALL" ? skillGroups : skillGroups.filter((g) => g.id === filter)),
    [filter],
  );

  // Hover/fokus tab: SFX hanya saat idle, di luar updater state.
  const hoverTab = useCallback(
    (_id: FilterValue) => {
      if (phase === "idle") playHover();
    },
    [phase],
  );

  const selectFilter = useCallback((id: FilterValue) => {
    playConfirm();
    setFilter(id);
  }, []);

  const backToMenu = useCallback(() => {
    if (navigatingRef.current || phase !== "idle") return;
    navigatingRef.current = true;
    setNavigatedAway(true);
    playBack();
    navigateWithTransition("/menu", "ribbon");
  }, [phase, navigateWithTransition]);

  const delay = (i: number) => (shouldReduceMotion ? 0 : 0.08 + i * 0.06);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-cobalt-bg pt-20 pb-16 sm:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="dot-grid-corner absolute inset-0" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-3xl px-5 sm:px-6">
        <motion.div
          initial={revealed ? false : { y: shouldReduceMotion ? 0 : 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE }}
        >
          <p className="text-center font-mono text-sm text-cobalt-accent">
            No. 03 — EQUIPMENT
          </p>
          <h1 className="skew-title mt-4 text-center font-display text-5xl font-normal text-cobalt-text sm:text-6xl md:text-7xl">
            SKILLS
          </h1>
        </motion.div>

        {/* Kartu unggulan sertifikasi CCNA */}
        <motion.div
          initial={revealed ? false : { x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(0) }}
          className="mt-12 border-2 border-cobalt-accent bg-cobalt-surface p-6 shadow-hard-on-dark sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs tracking-widest text-cobalt-accent">
                SERTIFIKASI UTAMA
              </p>
              <h2 className="skew-title mt-2 font-display text-3xl font-normal text-cobalt-text sm:text-4xl">
                {certification.title}
              </h2>
            </div>
            <span className="skew-title inline-block bg-cobalt-accent px-3 py-1 font-mono text-xs text-cobalt-bg">
              {certification.issuer}
            </span>
          </div>
          <p className="mt-4 font-sans text-sm leading-relaxed text-cobalt-text/75">
            {certification.scope}
          </p>
          {certification.credentialId !== "" && (
            <p className="mt-3 font-mono text-xs text-cobalt-highlight">
              ID: {certification.credentialId}
            </p>
          )}
          {certification.verifyUrl !== "" && (
            <a
              href={certification.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="skew-title mt-5 inline-block cursor-pointer bg-cobalt-accent px-5 py-2.5 font-mono text-sm text-cobalt-bg shadow-hard-on-dark hover:shadow-hard-on-dark-hover"
            >
              VERIFY CREDENTIAL
            </a>
          )}
        </motion.div>

        {/* Filter kategori skill */}
        <div
          role="tablist"
          aria-label="Filter kategori skill"
          className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {tabs.map((tab, i) => {
            const isActive = tab.id === filter;
            return (
              <motion.button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                initial={revealed ? false : { x: i % 2 === 0 ? -40 : 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(1 + i * 0.5) }}
                onMouseEnter={() => hoverTab(tab.id)}
                onFocus={() => hoverTab(tab.id)}
                onClick={() => selectFilter(tab.id)}
                className={`skew-title cursor-pointer px-4 py-2 font-mono text-xs tracking-wider sm:text-sm ${
                  isActive
                    ? "bg-cobalt-accent text-cobalt-bg shadow-hard-on-dark"
                    : "border border-cobalt-highlight bg-transparent text-cobalt-highlight hover:border-cobalt-accent hover:text-cobalt-accent"
                }`}
              >
                {tab.label.toUpperCase()}{" "}
                <span className="opacity-70">{formatCount(tab.count)}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Grup skill — badge tegas, TANPA progress bar / persentase */}
        <div className="mt-10 flex flex-col gap-6">
          {visibleGroups.map((group, gi) => (
            <motion.div
              key={group.id}
              initial={revealed ? false : { x: gi % 2 === 0 ? -40 : 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(2 + gi) }}
              className="border border-cobalt-highlight bg-cobalt-surface/60 p-5 shadow-hard sm:p-6"
            >
              <p className="skew-title inline-block bg-cobalt-text px-3 py-1 font-mono text-xs text-cobalt-bg">
                {group.label.toUpperCase()}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="border border-cobalt-highlight px-3 py-1.5 font-mono text-xs text-cobalt-text/85 hover:border-cobalt-accent hover:text-cobalt-accent"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={backToMenu}
            className="skew-title cursor-pointer bg-cobalt-text px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            BACK TO MENU [ESC]
          </button>
        </div>
      </section>
    </main>
  );
}
