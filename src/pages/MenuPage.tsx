import { usePageTransition } from "../transition/TransitionContext";

export function MenuPage() {
  const { navigateWithTransition } = usePageTransition();
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-cobalt-bg">
      <div className="halftone-corner absolute top-0 right-0 h-56 w-56" />
      <section className="text-center">
        <p className="font-mono text-sm text-cobalt-accent">No. 00 — MAIN HUB</p>
        <h1 className="skew-title mt-4 font-display text-6xl text-cobalt-text md:text-7xl">MENU</h1>
        <nav className="mt-10 flex flex-col items-center gap-5">
          <button
            type="button"
            onClick={() => navigateWithTransition("/projects", "ribbon")}
            className="skew-title w-64 cursor-pointer bg-cobalt-text px-6 py-3 font-display text-xl text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            PROJECTS
          </button>
          <button
            type="button"
            onClick={() => navigateWithTransition("/profile", "ribbon")}
            className="skew-title w-64 cursor-pointer bg-cobalt-text px-6 py-3 font-display text-xl text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            PROFILE
          </button>
          <button
            type="button"
            onClick={() => navigateWithTransition("/skills", "ribbon")}
            className="skew-title w-64 cursor-pointer bg-cobalt-text px-6 py-3 font-display text-xl text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            SKILLS
          </button>
          <button
            type="button"
            onClick={() => navigateWithTransition("/contact", "ribbon")}
            className="skew-title w-64 cursor-pointer bg-cobalt-text px-6 py-3 font-display text-xl text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            CONTACT
          </button>
        </nav>
        <p className="mt-12 font-mono text-xs text-cobalt-text/60">
          ↑↓ PILIH · ENTER BUKA · ESC KEMBALI
        </p>
        <button
          type="button"
          onClick={() => navigateWithTransition("/", "slash")}
          className="mt-6 cursor-pointer font-mono text-xs text-cobalt-highlight hover:text-cobalt-accent"
        >
          BACK TO TITLE SCREEN
        </button>
      </section>
    </main>
  );
}
