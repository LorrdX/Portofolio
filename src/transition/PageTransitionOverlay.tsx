import { AnimatePresence, motion } from "motion/react";
import { usePageTransition } from "./TransitionContext";
import { ribbonVariants, ribbons, slashLayers, slashLayerVariants } from "./variants";

export function PageTransitionOverlay() {
  const { phase, variant } = usePageTransition();

  if (phase === "idle") return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        <motion.div
          key="page-transition"
          className="absolute inset-0"
          initial="initial"
          // Jadwal fase dikendalikan timer di TransitionContext:
          // enter/hold = layer menutup layar, exit = layer terdorong keluar.
          animate={phase === "exit" ? "exit" : "enter"}
          exit="exit"
        >
          {variant === "slash" ? (
            // Blok cyan dominan penutup 100% viewport + garis tepi tipis
            // agar potongan diagonalnya tetap tajam.
            slashLayers.map((layer) => (
              <motion.div
                key={layer.zIndex}
                className="absolute"
                style={{ background: layer.color, inset: "-30%", zIndex: layer.zIndex }}
                variants={slashLayerVariants(layer)}
              />
            ))
          ) : (
            ribbons.map((ribbon, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{
                  background: ribbon.color,
                  inset: "-20% -30%",
                  transform: "skewX(-6deg)",
                  zIndex: ribbons.length - i,
                }}
                custom={ribbon.delay}
                variants={ribbonVariants}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
