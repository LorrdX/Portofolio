import { useSfx } from "../context/SfxContext";

export function SfxToggle() {
  const { enabled, toggle } = useSfx();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      className="fixed top-4 right-4 z-40 cursor-pointer border border-cobalt-highlight bg-cobalt-bg px-3 py-1.5 font-mono text-xs text-cobalt-highlight shadow-hard hover:text-cobalt-accent hover:shadow-hard-hover"
    >
      SFX: {enabled ? "ON" : "OFF"}
    </button>
  );
}
