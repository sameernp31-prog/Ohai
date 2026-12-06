"use client";

import { motion } from "motion/react";
import { dur, easeOut } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type BurstProps = {
  /** Where the burst starts, in px from the parent's top-left (the parent must be positioned). */
  origin: { x: number; y: number };
  count?: number;
  colors?: string[];
  /** How far the discs travel, in px. */
  distance?: number;
  /** Change to vary the pattern. Re-mount (key) to fire again. */
  seed?: number;
};

/**
 * Burst (spec section 9). 8px discs fly out from `origin` and fade over
 * dur-slow. Renders nothing under reduced motion (no particles).
 * Angles and distances are deterministic so server and client agree.
 */
export function Burst({
  origin,
  count = 12,
  colors = ["var(--lime)", "var(--violet)"],
  distance = 72,
  seed = 1,
}: BurstProps) {
  const { allowDecorative } = useMotionPrefs();
  if (!allowDecorative) return null;

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0" data-testid="burst">
      {Array.from({ length: count }, (_, i) => {
        const jitter = (((Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1) + 1) % 1;
        const angle = (i / count) * Math.PI * 2 + jitter * 0.4;
        const d = distance * (0.7 + jitter * 0.5);
        return (
          <motion.span
            key={i}
            data-testid="burst-disc"
            className="absolute size-(--space-2) rounded-full"
            style={{ left: origin.x - 4, top: origin.y - 4, background: colors[i % colors.length] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * d, y: Math.sin(angle) * d, opacity: 0, scale: 0.6 }}
            transition={{ duration: dur.slow, ease: easeOut }}
          />
        );
      })}
    </span>
  );
}
