"use client";

import { useDrag } from "@use-gesture/react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { dur, easeIn, spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Heights as fractions of the viewport, smallest first. Default [0.7] (spec 7.6). */
  snapPoints?: number[];
  /** Accessible name for the dialog. */
  title: string;
  /** Show the title as a visible heading. */
  showTitle?: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * Bottom sheet (spec section 9). Drag the handle or sheet: it tracks the finger
 * 1:1 and releases with the finger's velocity, snapping to the nearest snap
 * point or closing. Backdrop is surface at 60%. Escape closes; focus moves in
 * and back out. Reduced motion: fades instead of sliding.
 */
export function BottomSheet({
  open,
  onClose,
  snapPoints = [0.7],
  title,
  showTitle,
  children,
  className,
}: BottomSheetProps) {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <Sheet
          onClose={onClose}
          snapPoints={snapPoints}
          title={title}
          showTitle={showTitle}
          className={className}
        >
          {children}
        </Sheet>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const noopSubscribe = () => () => {};

function Sheet({
  onClose,
  snapPoints,
  title,
  showTitle,
  children,
  className,
}: Omit<BottomSheetProps, "open"> & { snapPoints: number[] }) {
  const { allowTravel, fade, transition } = useMotionPrefs();
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  // Sheet only renders on the client (portal after mount), so window exists.
  const [vh] = useState(() => window.innerHeight);
  const max = Math.max(...snapPoints);
  const height = max * vh;
  // y = how far the sheet is pushed down from its full height.
  const y = useMotionValue((max - snapPoints[snapPoints.length - 1]) * vh);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) trapFocus(e, ref.current);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  const restingY = (s: number) => (max - s) * vh;

  const bind = useDrag(
    ({ movement: [, my], velocity: [, vy], direction: [, dy], last, memo = y.get(), event }) => {
      event.stopPropagation?.();
      const next = Math.max(0, memo + my);
      if (!last) {
        y.set(next);
        return memo;
      }
      // Project where a flick would land, then snap to the nearest point or close.
      const projected = next + dy * vy * 200;
      const visible = height - projected;
      if (visible < snapPoints[0] * vh * 0.5) {
        onClose();
        return memo;
      }
      const nearest = snapPoints.reduce((a, b) =>
        Math.abs(b * vh - visible) < Math.abs(a * vh - visible) ? b : a,
      );
      if (allowTravel) animate(y, restingY(nearest), { ...spring.gentle, velocity: vy * dy * 1000 });
      else y.set(restingY(nearest));
      return memo;
    },
    { axis: "y", filterTaps: true, pointer: { touch: true } },
  );

  return (
    <div className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 bg-surface/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: dur.base * 0.7, ease: easeIn } }}
        transition={fade}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "absolute inset-x-0 bottom-0 mx-auto flex max-w-[430px] flex-col rounded-t-lg bg-surface-raised px-(--space-4) pb-(--space-6) outline-none",
          className,
        )}
        style={{ height }}
        initial={allowTravel ? { y: height } : { opacity: 0 }}
        animate={allowTravel ? { y: 0 } : { opacity: 1 }}
        exit={
          allowTravel
            ? { y: height, transition: { duration: dur.base * 0.7, ease: easeIn } }
            : { opacity: 0, transition: fade }
        }
        transition={transition("gentle")}
      >
        <motion.div style={{ y }} className="flex h-full flex-col">
          <div {...bind()} className="flex shrink-0 touch-none cursor-grab justify-center py-(--space-3)">
            <span className="h-1 w-10 rounded-full bg-line" aria-hidden="true" />
          </div>
          <h2 id={titleId} className={showTitle ? "mb-(--space-4) text-heading font-medium" : "sr-only"}>
            {title}
          </h2>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function trapFocus(e: KeyboardEvent, root: HTMLElement) {
  const items = root.querySelectorAll<HTMLElement>(
    'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',
  );
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}
