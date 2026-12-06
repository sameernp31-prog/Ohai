"use client";

import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react";
import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { easeOut } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { ICON_STROKE } from "./links";

export type StatTileProps = {
  label: string;
  value: number;
  /** Change vs. last time, e.g. +12 or "-3%". */
  delta?: number | string;
  /** e.g. "/ 42" after the value. */
  suffix?: string;
  className?: string;
};

/** Counts from the previous value (0 on mount) up to `value`. Instant under reduced motion. */
export function useCountUp(value: number, duration = 0.8) {
  const { reduced } = useMotionPrefs();
  const mv = useMotionValue(0);
  const [shown, setShown] = useState(0);
  const first = useRef(true);
  useMotionValueEvent(mv, "change", (v) => setShown(Math.round(v)));
  useEffect(() => {
    if (reduced) {
      mv.jump(value);
      return;
    }
    const c = animate(mv, value, { duration: first.current ? duration : duration / 2, ease: easeOut });
    first.current = false;
    return () => c.stop();
  }, [value, reduced, duration, mv]);
  return reduced ? value : shown;
}

/** Stat tile for the organizer (spec section 9). Counts up on mount and on change. */
export function StatTile({ label, value, delta, suffix, className }: StatTileProps) {
  const shown = useCountUp(value);
  const deltaNum = typeof delta === "number" ? delta : delta ? parseFloat(delta) : 0;
  const DeltaIcon = deltaNum < 0 ? IconArrowDownRight : IconArrowUpRight;
  const deltaText = typeof delta === "number" ? (delta > 0 ? `+${delta}` : `${delta}`) : delta;

  return (
    <div className={cn("rounded-lg bg-surface-raised p-(--space-4)", className)} data-testid="stat-tile">
      <p className="text-label font-medium text-text-muted">{label}</p>
      <p className="mt-(--space-2) text-title font-bold tabular-nums">
        <span aria-hidden="true">{shown}</span>
        <span className="sr-only">{value}</span>
        {suffix && <span className="text-heading font-medium text-text-muted"> {suffix}</span>}
      </p>
      {delta !== undefined && (
        <p className="mt-(--space-1) flex items-center gap-(--space-1) text-caption text-text-muted">
          <DeltaIcon size={16} stroke={ICON_STROKE} aria-hidden="true" />
          {deltaText} vs last event
        </p>
      )}
    </div>
  );
}
