import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { playBack } from "../../audio/sfxEngine";
import type { ProjectItem } from "../../data/projects";

interface ProjectDetailPanelProps {
  project: ProjectItem | null;
  onClose: () => void;
}

const EASE_SHARP = [0.55, 0, 0.45, 1] as const;

export function ProjectDetailPanel({ project, onClose }: ProjectDetailPanelProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const open = project !== null;

  // Kunci scroll halaman belakang saat panel terbuka, pulih saat tutup/unmount.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const close = () => {
    playBack();
    onClose();
  };

  return (
    <AnimatePresence>
      {project && (
        <>
          {/* Backdrop gelap solid — TANPA blur / glow */}
          <motion.button
            key="backdrop"
            type="button"
            aria-label="Tutup panel detail"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_SHARP }}
            onClick={close}
            className="fixed inset-0 z-40 cursor-pointer bg-cobalt-bg/90"
          />
          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Detail proyek ${project.title}`}
            initial={
              shouldReduceMotion ? { opacity: 0 } : { x: "100%", opacity: 1 }
            }
            animate={{ x: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%", opacity: 1 }}
            transition={{ duration: 0.35, ease: EASE_SHARP }}
            className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto border-l-2 border-cobalt-accent bg-cobalt-surface shadow-hard-accent sm:max-w-lg"
          >
            <div className="flex items-start justify-between gap-4 p-6 sm:p-8">
              <p className="font-mono text-xs text-cobalt-accent">{project.code}</p>
              <button
                type="button"
                onClick={close}
                className="skew-title cursor-pointer border border-cobalt-highlight px-3 py-1.5 font-mono text-xs text-cobalt-highlight hover:border-cobalt-accent hover:text-cobalt-accent"
              >
                CLOSE [ESC]
              </button>
            </div>

            {/* Seluruh isi panel LURUS (tanpa skew) agar mudah dibaca */}
            <div className="px-6 pb-10 sm:px-8">
              <h2 className="font-display text-3xl font-normal text-cobalt-text sm:text-4xl">
                {project.title}
              </h2>
              <p className="mt-2 font-mono text-xs text-cobalt-highlight">
                {project.category} · {project.status} · {project.year}
              </p>

              <p className="mt-5 font-sans text-sm leading-relaxed text-cobalt-text/80">
                {project.summary}
              </p>

              {project.highlights.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-xs tracking-widest text-cobalt-accent">
                    HIGHLIGHTS
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {project.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="border-l-2 border-cobalt-highlight pl-3 font-sans text-sm text-cobalt-text/75"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.stack.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-xs tracking-widest text-cobalt-accent">
                    STACK
                  </p>
                  <p className="mt-2 font-mono text-xs text-cobalt-text/70">
                    {project.stack.join(" · ")}
                  </p>
                </div>
              )}

              {(project.liveUrl || project.repoUrl) && (
                <div className="mt-8 flex flex-wrap gap-3">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="skew-title inline-block cursor-pointer bg-cobalt-accent px-5 py-2.5 font-mono text-sm text-cobalt-bg shadow-hard-on-dark hover:shadow-hard-on-dark-hover"
                    >
                      LIVE DEMO
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="skew-title inline-block cursor-pointer bg-cobalt-text px-5 py-2.5 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
                    >
                      SOURCE CODE
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
