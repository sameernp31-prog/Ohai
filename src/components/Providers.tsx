"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { AppOverlays } from "./features/AppOverlays";
import { Toaster } from "./ui/Toast";

/**
 * App-wide client providers. reducedMotion="user" makes motion drop transform
 * and layout animations when the OS asks for reduced motion, as a safety net
 * under useMotionPrefs().
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <AppOverlays />
      <Toaster />
    </MotionConfig>
  );
}
