import { usePageTransition } from "../transition/TransitionContext";
import { useEscapeBack } from "../hooks/useEscapeBack";

export function ProjectsPage() {
  const { navigateWithTransition } = usePageTransition();
  useEscapeBack();
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-cobalt-bg">
      <div className="dot-grid-corner absolute inset-0" />
      <section className="relative text-center">
        <p className="font-mono text-sm text-cobalt-accent">No. 01 — LOAD SCREEN</p>
        <h1 className="skew-title mt-4 font-display text-6xl text-cobalt-text md:text-7xl">
          PROJECTS
        </h1>
        <p className="mt-6 font-mono text-xs tracking-widest text-cobalt-highlight">SLOT EMPTY</p>
        <p className="mt-2 text-sm text-cobalt-text/60">
          NO PROJECTS LOGGED YET — arsip proyek sedang dikurasi.
        </p>
        <button
          type="button"
          onClick={() => navigateWithTransition("/menu", "ribbon")}
          className="skew-title mt-10 cursor-pointer bg-cobalt-text px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
        >
          BACK TO MENU [ESC]
        </button>
      </section>
    </main>
  );
}
