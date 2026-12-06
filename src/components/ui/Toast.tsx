"use client";

import { useDrag } from "@use-gesture/react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useEffect } from "react";
import { create } from "zustand";
import { dur, easeIn } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

type ToastItem = { id: number; message: string; action?: { label: string; onClick: () => void } };

type ToastStore = {
  current: ToastItem | null;
  show: (message: string, action?: ToastItem["action"]) => void;
  dismiss: () => void;
};

let nextId = 1;

/** Global toast store. Call `toast("Your event is live.")` from anywhere on the client. */
export const useToastStore = create<ToastStore>((set) => ({
  current: null,
  show: (message, action) => set({ current: { id: nextId++, message, action } }),
  dismiss: () => set({ current: null }),
}));

export const toast = (message: string, action?: ToastItem["action"]) =>
  useToastStore.getState().show(message, action);

const AUTO_DISMISS_MS = 3000;

/**
 * Toast (spec section 9). Slides down from the top, auto-dismisses after 3s,
 * swipe up to dismiss. surface-raised, radius-md. Mount <Toaster /> once.
 */
export function Toaster() {
  const current = useToastStore((s) => s.current);
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    if (!current) return;
    const t = setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [current, dismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-(--space-4) pt-[calc(env(safe-area-inset-top)+var(--space-3))]"
    >
      <AnimatePresence>
        {current && <ToastCard key={current.id} item={current} onDismiss={dismiss} />}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const { allowTravel, fade, transition } = useMotionPrefs();
  const y = useMotionValue(0);

  const bind = useDrag(
    ({ movement: [, my], velocity: [, vy], direction: [, dy], last }) => {
      if (!last) {
        y.set(Math.min(0, my));
        return;
      }
      if (my < -24 || (dy < 0 && vy > 0.4)) onDismiss();
      else animate(y, 0, transition("snappy"));
    },
    { axis: "y", filterTaps: true },
  );

  return (
    <motion.div
      {...(bind() as object)}
      data-testid="toast"
      className="pointer-events-auto flex w-full max-w-[358px] touch-none items-center gap-(--space-3) rounded-md bg-surface-raised px-(--space-4) py-(--space-3)"
      style={{ y }}
      initial={allowTravel ? { y: -80, opacity: 0 } : { opacity: 0 }}
      animate={allowTravel ? { y: 0, opacity: 1 } : { opacity: 1 }}
      exit={
        allowTravel
          ? { y: -80, opacity: 0, transition: { duration: dur.base * 0.7, ease: easeIn } }
          : { opacity: 0, transition: fade }
      }
      transition={transition("gentle")}
    >
      <p className="flex-1 text-label font-medium">{item.message}</p>
      {item.action && (
        <button
          type="button"
          onClick={() => {
            item.action?.onClick();
            onDismiss();
          }}
          className="-my-(--space-2) min-h-11 rounded-sm px-(--space-2) text-label font-medium text-text underline underline-offset-4"
        >
          {item.action.label}
        </button>
      )}
    </motion.div>
  );
}
