import type { SpringOptions, Transition } from "motion/react";

/** Heavy, viscous scroll physics — yogurt layers, honey pour, slab tuck. */
export const CREAM_SPRING: SpringOptions = {
    stiffness: 110,
    damping: 24,
    mass: 0.38,
};

/** Crisp, high-tension tap physics — size pills, Add to Bag, bag counter. */
export const GRANOLA_SPRING: Transition = {
    type: "spring",
    stiffness: 520,
    damping: 28,
    mass: 0.3,
};

/** Firm mechanical feed — thermal receipt slip rising out of the bottom. */
export const PRINTER_SPRING: Transition = {
    type: "spring",
    stiffness: 360,
    damping: 32,
    mass: 0.65,
};

export const FOLD_EASE = [0.22, 1, 0.36, 1] as const;