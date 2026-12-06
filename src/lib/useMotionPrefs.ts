"use client";

import { useReducedMotionConfig, type Transition } from "motion/react";
import { dur, spring } from "./motion";

/**
 * Single source of reduced-motion behaviour (spec 4.2). Every animated
 * component reads from this hook instead of checking the media query itself.
 *
 * When the user prefers reduced motion:
 * - movement is replaced with opacity fades at dur-fast
 * - particles, parallax, tilt, radar orbit, kinetic type and shake are off
 *
 * It follows the OS setting, and also a <MotionConfig reducedMotion="always">
 * above it (the /dev/components page uses that to simulate the OS toggle).
 */
export function useMotionPrefs() {
  const reduced = useReducedMotionConfig() ?? false;

  const fade: Transition = { duration: dur.fast, ease: "linear" };

  return {
    reduced,
    /** Whether travel (x/y/scale/rotate) animations are allowed. */
    allowTravel: !reduced,
    /** Particles, parallax, tilt, radar orbit, kinetic type, screen shake. */
    allowDecorative: !reduced,
    /** Pick a spring preset, or a plain fade when reduced. */
    transition: (preset: keyof typeof spring = "gentle"): Transition => (reduced ? fade : spring[preset]),
    fade,
  };
}
