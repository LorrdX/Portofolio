import { usePageTransition } from "../transition/TransitionContext";
import { useEscapeBack } from "../hooks/useEscapeBack";

export function ContactPage() {
  const { navigateWithTransition } = usePageTransition();
  useEscapeBack();
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-cobalt-bg">
      <div className="halftone-corner absolute right-0 bottom-0 h-56 w-56" />
      <section className="relative text-center">
        <p className="font-mono text-sm text-cobalt-accent">No. 04 — CHANNEL</p>
        <h1 className="skew-title mt-4 font-display text-6xl text-cobalt-text md:text-7xl">
          CONTACT
        </h1>
        <p className="mt-4 text-cobalt-text/70">Placeholder — konten final di Tahap 2.</p>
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
