import type { Transition } from "framer-motion";

/**
 * Shared spring & motion tokens adapted from UIArc v2 physics
 * for consistent tactile feedback across HSARoom components.
 */
export const motionTokens = {
  spring: {
    /** Tactile button press and micro-toggle settle */
    press: {
      type: "spring",
      stiffness: 520,
      damping: 32,
      mass: 0.7,
    } satisfies Transition,
    /** Shared-layout pill indicator & width morph */
    morph: {
      type: "spring",
      stiffness: 420,
      damping: 34,
      mass: 0.85,
    } satisfies Transition,
    /** Progress fill, accordion height, and overlay reveal (zero overshoot) */
    smooth: {
      type: "spring",
      stiffness: 320,
      damping: 34,
      mass: 1,
    } satisfies Transition,
    /** Rolling countdown digit wheel */
    roll: {
      type: "spring",
      stiffness: 380,
      damping: 30,
      mass: 0.8,
    } satisfies Transition,
  },
  duration: {
    fast: 0.14,
    normal: 0.2,
    slow: 0.28,
  },
} as const;
