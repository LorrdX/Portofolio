import type { Transition } from "motion/react";

// Kurva halus & rata: sapuan masuk-keluar terbaca jelas, tidak ngebut di tengah.
export const SWEEP_EASE: Transition["ease"] = [0.55, 0, 0.45, 1];

const COLLAPSED = "polygon(0% 0%, 0% 0%, 0% 0%, 0% 0%)";
const FULL = "polygon(0% 0%, 0% 100%, 100% 100%, 100% 0%)";
// Pita diagonal sempit (~10% lebar) di sepanjang tepi tebasan.
const THIN_EDGE = "polygon(0% 100%, 10% 100%, 100% 10%, 100% 0%)";

export interface SlashLayer {
  color: string;
  delay: number;
  zIndex: number;
  enterClip: string;
}

// Slash dominan CYAN: blok utama #00c2ff paling atas penutup 100% viewport
// saat hold; garis tepi tipis #38bdf8 di depan dan #08111f di belakang
// hanya sebagai potongan diagonal agar tebasan tajam.
// Timing wajib cocok dengan SLASH_*_MS di TransitionContext:
// enter: 0.08 + 0.40 = 0.48s ; exit: 0.08 + 0.44 = 0.52s.
export const SLASH_STAGGER_S = 0.04;
export const SLASH_LAYER_DURATION_S = 0.4;
export const SLASH_EXIT_DURATION_S = 0.44;

export const slashLayers: SlashLayer[] = [
  { color: "var(--color-cobalt-bg)", delay: 0, zIndex: 1, enterClip: FULL },
  { color: "var(--color-cobalt-accent)", delay: SLASH_STAGGER_S, zIndex: 2, enterClip: FULL },
  { color: "var(--color-cobalt-highlight)", delay: SLASH_STAGGER_S * 2, zIndex: 3, enterClip: THIN_EDGE },
];

export function slashLayerVariants(layer: SlashLayer) {
  return {
    initial: { x: "0%", clipPath: COLLAPSED },
    enter: {
      x: "0%",
      clipPath: layer.enterClip,
      transition: { duration: SLASH_LAYER_DURATION_S, ease: SWEEP_EASE, delay: layer.delay },
    },
    // Dorong layer utuh 120% ke kanan sehingga 100% viewport terbuka kembali.
    exit: {
      x: "120%",
      transition: { duration: SLASH_EXIT_DURATION_S, ease: SWEEP_EASE, delay: layer.delay },
    },
  };
}

export interface Ribbon {
  color: string;
  delay: number;
}

// 3 pita skewX(-6deg) palet Electric Cobalt (tanpa putih), stagger 80ms.
// Pita cyan #00c2ff paling depan agar transisi tetap dominan aksen.
// Timing wajib cocok dengan RIBBON_*_MS di TransitionContext:
// enter: 0.16 + 0.34 = 0.50s ; exit: 0.16 + 0.42 = 0.58s.
export const RIBBON_STAGGER_S = 0.08;
export const RIBBON_LAYER_DURATION_S = 0.34;
export const RIBBON_EXIT_DURATION_S = 0.42;

export const ribbons: Ribbon[] = [
  { color: "var(--color-cobalt-surface)", delay: 0 },
  { color: "var(--color-cobalt-highlight)", delay: RIBBON_STAGGER_S },
  { color: "var(--color-cobalt-accent)", delay: RIBBON_STAGGER_S * 2 },
];

export const ribbonVariants = {
  initial: { x: "-130%" },
  enter: (delay: number) => ({
    x: "0%",
    transition: { duration: RIBBON_LAYER_DURATION_S, ease: SWEEP_EASE, delay },
  }),
  // Posisi x: 130% memastikan pita 100% keluar viewport saat exit.
  exit: (delay: number) => ({
    x: "130%",
    transition: { duration: RIBBON_EXIT_DURATION_S, ease: SWEEP_EASE, delay },
  }),
};
