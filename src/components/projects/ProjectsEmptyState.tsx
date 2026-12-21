import { motion } from "motion/react";
import { playConfirm } from "../../audio/sfxEngine";

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

interface GlobalEmptyProps {
  onBackToMenu: () => void;
}

// Global empty state: frame dossier kosong yang sengaja dirancang.
export function ProjectsGlobalEmpty({ onBackToMenu }: GlobalEmptyProps) {
  return (
    <motion.div
      initial={{ x: -50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: ENTER_EASE, delay: 0.15 }}
      className="mx-auto w-full max-w-xl border-2 border-cobalt-highlight bg-cobalt-surface p-8 text-center shadow-hard sm:p-10"
    >
      <p className="font-mono text-sm text-cobalt-accent">SLOT EMPTY</p>
      <h2 className="skew-title mt-4 font-display text-3xl font-normal text-cobalt-text sm:text-4xl">
        NO PROJECTS LOGGED YET
      </h2>
      <p className="mt-4 font-sans text-sm text-cobalt-text/70">
        Arsip misi sedang dikurasi. Slot proyek akan terisi begitu daftar final
        dimasukkan.
      </p>
      <button
        type="button"
        onClick={onBackToMenu}
        className="skew-title mt-8 cursor-pointer bg-cobalt-text px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
      >
        BACK TO MENU [ESC]
      </button>
    </motion.div>
  );
}

interface FilteredEmptyProps {
  filterLabel: string;
  onReset: () => void;
}

// Filtered empty state: filter aktif tapi tidak ada slot yang cocok.
export function ProjectsFilteredEmpty({ filterLabel, onReset }: FilteredEmptyProps) {
  const handleReset = () => {
    playConfirm();
    onReset();
  };
  return (
    <motion.div
      initial={{ x: -50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: ENTER_EASE }}
      className="mx-auto w-full max-w-xl border border-cobalt-highlight bg-cobalt-surface/60 p-8 text-center sm:p-10"
    >
      <p className="font-mono text-sm text-cobalt-accent">SLOT EMPTY</p>
      <h2 className="skew-title mt-4 font-display text-2xl font-normal text-cobalt-text sm:text-3xl">
        NO SLOTS IN {filterLabel}
      </h2>
      <p className="mt-4 font-sans text-sm text-cobalt-text/70">
        Belum ada proyek dalam kategori ini. Coba pilih kategori lain.
      </p>
      <button
        type="button"
        onClick={handleReset}
        className="skew-title mt-8 cursor-pointer bg-cobalt-accent px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard-on-dark hover:shadow-hard-on-dark-hover"
      >
        RESET FILTER → ALL
      </button>
    </motion.div>
  );
}
