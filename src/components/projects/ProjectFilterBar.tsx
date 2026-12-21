import { motion } from "motion/react";
import type { ProjectCategory } from "../../data/projects";

export const CATEGORIES: ProjectCategory[] = ["WEB", "AUTOMATION", "GAME", "NETWORKING"];
export type FilterValue = ProjectCategory | "ALL";

interface ProjectFilterBarProps {
  filter: FilterValue;
  counts: Record<FilterValue, number>;
  disabled: boolean;
  onHoverTab: (value: FilterValue) => void;
  onSelect: (value: FilterValue) => void;
}

function formatCount(n: number): string {
  return String(n).padStart(2, "0");
}

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

export function ProjectFilterBar({
  filter,
  counts,
  disabled,
  onHoverTab,
  onSelect,
}: ProjectFilterBarProps) {
  const tabs: FilterValue[] = ["ALL", ...CATEGORIES];
  return (
    <div
      role="tablist"
      aria-label="Filter kategori proyek"
      className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
    >
      {tabs.map((tab, i) => {
        const isActive = tab === filter;
        return (
          <motion.button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            initial={disabled ? false : { x: i % 2 === 0 ? -40 : 40, opacity: 0 }}
            animate={disabled ? { x: 0, opacity: 1 } : { x: 0, opacity: 1 }}
            transition={{ duration: 0.35, ease: ENTER_EASE, delay: 0.1 + i * 0.05 }}
            onMouseEnter={() => onHoverTab(tab)}
            onFocus={() => onHoverTab(tab)}
            onClick={() => onSelect(tab)}
            className={`skew-title cursor-pointer px-4 py-2 font-mono text-xs tracking-wider sm:text-sm ${
              isActive
                ? "bg-cobalt-accent text-cobalt-bg shadow-hard-on-dark"
                : "border border-cobalt-highlight bg-transparent text-cobalt-highlight hover:border-cobalt-accent hover:text-cobalt-accent"
            }`}
          >
            {tab} <span className="opacity-70">{formatCount(counts[tab])}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
