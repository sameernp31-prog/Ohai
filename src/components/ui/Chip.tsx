"use client";

import { IconX } from "@tabler/icons-react";
import { motion, useAnimate } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { ICON_STROKE } from "./links";

export type ChipProps = {
  children: ReactNode;
  tone?: "intent" | "filter";
  /** Filter chips only. Makes the chip a toggle button. */
  selected?: boolean;
  onToggle?: (selected: boolean) => void;
  /** Shows a remove button. */
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
};

const BASE =
  "inline-flex h-6 items-center gap-(--space-1) rounded-md px-(--space-2) text-label font-medium whitespace-nowrap select-none";

/**
 * Chip (spec section 9). 24px pill.
 * Intent = line fill with lime text. Selected filter = lime fill with on-lime text.
 * Interactive chips get an invisible 44px hit area so the touch target is big enough.
 */
export function Chip({
  children,
  tone = "intent",
  selected = false,
  onToggle,
  removable,
  onRemove,
  className,
}: ChipProps) {
  const { allowTravel } = useMotionPrefs();
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  const colours =
    tone === "intent" ? "bg-line text-lime" : selected ? "bg-lime text-on-lime" : "bg-line text-text";

  const remove = removable && (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${typeof children === "string" ? children : "chip"}`}
      className="relative -mr-(--space-1) inline-flex size-4 items-center justify-center rounded-sm before:absolute before:-inset-(--space-3) before:content-['']"
    >
      <IconX size={14} stroke={ICON_STROKE} aria-hidden="true" />
    </button>
  );

  if (tone === "filter" && onToggle) {
    return (
      <motion.button
        ref={scope}
        type="button"
        aria-pressed={selected}
        onClick={() => {
          haptic("select");
          if (allowTravel && scope.current) animate(scope.current, { scale: [0.92, 1] }, spring.snappy);
          onToggle(!selected);
        }}
        className={cn(
          BASE,
          colours,
          "relative before:absolute before:inset-x-0 before:-inset-y-(--space-2) before:content-['']",
          className,
        )}
      >
        {children}
      </motion.button>
    );
  }

  return (
    <span className={cn(BASE, colours, className)}>
      {children}
      {remove}
    </span>
  );
}
