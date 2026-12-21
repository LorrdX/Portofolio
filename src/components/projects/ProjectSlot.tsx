import { motion } from "motion/react";
import type { ProjectItem } from "../../data/projects";

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

interface ProjectSlotProps {
  item: ProjectItem;
  index: number;
  active: boolean;
  disabled: boolean;
  onHighlight: (index: number) => void;
  onOpen: (item: ProjectItem) => void;
}

export function ProjectSlot({
  item,
  index,
  active,
  disabled,
  onHighlight,
  onOpen,
}: ProjectSlotProps) {
  const fromX = index % 2 === 0 ? -60 : 60; // sisi berlawanan per indeks
  return (
    <div className="w-full max-w-2xl">
      <motion.div
        initial={disabled ? false : { x: fromX, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: ENTER_EASE, delay: index * 0.05 }}
      >
        <button
          type="button"
          onMouseEnter={() => onHighlight(index)}
          onFocus={() => onHighlight(index)}
          onClick={() => onOpen(item)}
          className={`skew-title w-full cursor-pointer px-5 py-3 text-left font-display text-lg font-normal sm:px-6 sm:text-xl ${
            active
              ? "translate-x-2 bg-cobalt-accent text-cobalt-bg shadow-hard-on-dark-hover"
              : "bg-cobalt-text text-cobalt-bg shadow-hard hover:bg-cobalt-highlight"
          }`}
        >
          <span className="mr-3 font-mono text-sm">{item.code}</span>
          {item.title}
          <span className="ml-3 font-mono text-xs opacity-70">{item.year}</span>
          <span className="ml-3 font-mono text-xs opacity-70">{item.status}</span>
        </button>
      </motion.div>
      {/* Ringkasan + tag stack DI LUAR skew agar tetap lurus; mt lega agar
          bebas dari bayangan 8px yang melebar ke bawah tombol */}
      <p className="mt-3 font-sans text-sm text-cobalt-text/70">{item.summary}</p>
      <p className="mt-1 font-mono text-xs text-cobalt-highlight/80">
        {item.category} · {item.stack.join(" · ")}
      </p>
    </div>
  );
}
