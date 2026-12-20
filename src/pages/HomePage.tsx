import { usePageTransition } from "../transition/TransitionContext";

interface PlaceholderNavProps {
  to: string;
  label: string;
  variant?: "slash" | "ribbon";
}

function TransitionLink({ to, label, variant = "ribbon" }: PlaceholderNavProps) {
  const { navigateWithTransition } = usePageTransition();
  return (
    <button
      type="button"
      onClick={() => navigateWithTransition(to, variant)}
      className="skew-title cursor-pointer bg-cobalt-text px-5 py-2 font-mono text-sm text-cobalt-bg shadow-hard transition-shadow hover:shadow-hard-hover"
    >
      {label}
    </button>
  );
}

export function HomePage() {
  const { navigateWithTransition } = usePageTransition();
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-cobalt-bg">
      <div className="halftone-corner absolute top-0 left-0 h-56 w-56" />
      <div className="halftone-corner absolute right-0 bottom-0 h-56 w-56" />
      <section className="text-center">
        <p className="font-mono text-sm text-cobalt-accent">TITLE SCREEN</p>
        <h1 className="skew-title mt-4 font-display text-6xl text-cobalt-text md:text-8xl">
          UMAR ACHMAD NAHDI
        </h1>
        <p className="mt-4 text-cobalt-text/70">Web · Automation · Game Systems</p>
        <button
          type="button"
          onClick={() => navigateWithTransition("/menu", "slash")}
          className="skew-title mt-10 cursor-pointer bg-cobalt-accent px-10 py-4 font-display text-2xl text-cobalt-bg shadow-hard-accent hover:shadow-hard-accent-hover"
        >
          PRESS START [ENTER]
        </button>
        <nav className="mt-12 flex flex-wrap justify-center gap-4">
          <TransitionLink to="/projects" label="PROJECTS" />
          <TransitionLink to="/profile" label="PROFILE" />
          <TransitionLink to="/skills" label="SKILLS" />
          <TransitionLink to="/contact" label="CONTACT" />
        </nav>
      </section>
    </main>
  );
}
