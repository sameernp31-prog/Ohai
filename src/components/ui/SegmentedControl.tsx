"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId, useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type SegmentedControlProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
};

/**
 * Segmented control (spec section 9). A radio group with a sliding
 * surface-raised thumb (shared layoutId). Arrow keys move between options.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: SegmentedControlProps<T>) {
  const { transition } = useMotionPrefs();
  const group = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const delta =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <LayoutGroup id={group}>
      <div
        role="radiogroup"
        aria-label={label}
        className={cn("inline-flex h-11 rounded-md bg-line p-(--space-1)", className)}
      >
        {options.map((o, i) => {
          const selected = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onKeyDown={(e) => onKey(e, i)}
              onClick={() => {
                if (!selected) haptic("select");
                onChange(o.value);
              }}
              className={cn(
                "relative flex-1 rounded-sm px-(--space-4) text-label font-medium",
                selected ? "text-text" : "text-text-muted",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="thumb"
                  className="absolute inset-0 rounded-sm bg-surface-raised"
                  transition={transition("snappy")}
                  aria-hidden="true"
                />
              )}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
