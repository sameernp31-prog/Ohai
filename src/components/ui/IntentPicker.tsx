"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId, useRef, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type IntentPickerProps = {
  prompt: string;
  options: string[];
  max?: number;
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
};

const MAGNET_RADIUS = 60;
const MAGNET_MAX = 6;

/**
 * Intent picker with magnetic chips (spec 5.7). Tap (or drag) a chip to fly it
 * into the next empty slot; tap a slotted chip to send it back. On pointer
 * devices chips drift up to 6px toward a cursor within 60px.
 * Reduced motion: a plain list of toggle buttons with a "2 of 2 picked" counter.
 * Every chip is a toggle button with aria-pressed, so screen readers get the same list.
 */
export function IntentPicker({ prompt, options, max = 2, value, onChange, className }: IntentPickerProps) {
  const { reduced, allowDecorative, transition } = useMotionPrefs();
  const group = useId();
  const promptId = `${group}-prompt`;
  const slotsRef = useRef<HTMLDivElement>(null);
  const full = value.length >= max;

  const toggle = (opt: string) => {
    if (value.includes(opt)) {
      haptic("select");
      onChange(value.filter((v) => v !== opt));
    } else if (!full) {
      haptic("select");
      onChange([...value, opt]);
    } else {
      haptic("error");
    }
  };

  const counter = (
    <p className="text-caption text-text-muted" aria-live="polite" data-testid="intent-counter">
      {value.length} of {max} picked
    </p>
  );

  if (reduced) {
    return (
      <fieldset className={cn("min-w-0", className)}>
        <legend className="text-heading font-medium">{prompt}</legend>
        <div className="mt-(--space-1)">{counter}</div>
        <ul className="mt-(--space-3) flex flex-col gap-(--space-2)" data-testid="intent-list">
          {options.map((o) => {
            const on = value.includes(o);
            return (
              <li key={o}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-disabled={(!on && full) || undefined}
                  onClick={() => toggle(o)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between rounded-sm px-(--space-3) text-label font-medium",
                    on ? "bg-lime text-on-lime" : "bg-line text-text",
                  )}
                >
                  {o}
                  <span aria-hidden="true">{on ? "Picked" : ""}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
    );
  }

  // Magnetic drift: chips within 60px of the cursor lean up to 6px toward it (mouse only).
  const magnetize = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    e.currentTarget.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const nx = Math.max(0, Math.abs(dx) - r.width / 2);
      const ny = Math.max(0, Math.abs(dy) - r.height / 2);
      const edge = Math.hypot(nx, ny);
      const dist = Math.hypot(dx, dy) || 1;
      const pull = edge < MAGNET_RADIUS ? (1 - edge / MAGNET_RADIUS) * MAGNET_MAX : 0;
      el.style.translate = pull ? `${(dx / dist) * pull}px ${(dy / dist) * pull}px` : "";
    });
  };

  const chip = (o: string, inSlot: boolean) => (
    <MagneticChip
      key={o}
      label={o}
      layoutId={`${group}-${o}`}
      selected={inSlot}
      disabled={!inSlot && full}
      magnetic={allowDecorative && !inSlot}
      onTap={() => toggle(o)}
      onDropInSlots={(point) => {
        const r = slotsRef.current?.getBoundingClientRect();
        const x = point.x - window.scrollX;
        const y = point.y - window.scrollY;
        if (!inSlot && r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) toggle(o);
      }}
      transition={transition("snappy")}
    />
  );

  return (
    <LayoutGroup id={group}>
      <div role="group" aria-labelledby={promptId} className={cn("min-w-0", className)}>
        <p id={promptId} className="text-heading font-medium">
          {prompt}
        </p>
        <div className="mt-(--space-1)">{counter}</div>
        <div
          ref={slotsRef}
          className="mt-(--space-3) flex flex-wrap gap-(--space-2)"
          data-testid="intent-slots"
        >
          {Array.from({ length: max }, (_, i) => (
            <div
              key={i}
              className="flex h-12 min-w-[120px] flex-1 items-center justify-center rounded-md border border-dashed border-text-muted"
            >
              {value[i] ? chip(value[i], true) : <span className="sr-only">Empty slot</span>}
            </div>
          ))}
        </div>
        <div
          className="-mx-(--space-4) mt-(--space-2) flex flex-wrap gap-(--space-3) p-(--space-4)"
          data-testid="intent-options"
          onPointerMove={magnetize}
          onPointerLeave={(e) =>
            e.currentTarget
              .querySelectorAll<HTMLElement>("[data-magnetic]")
              .forEach((el) => (el.style.translate = ""))
          }
        >
          {options.filter((o) => !value.includes(o)).map((o) => chip(o, false))}
        </div>
      </div>
    </LayoutGroup>
  );
}

function MagneticChip({
  label,
  layoutId,
  selected,
  disabled,
  magnetic,
  onTap,
  onDropInSlots,
  transition,
}: {
  label: string;
  layoutId: string;
  selected: boolean;
  disabled: boolean;
  magnetic: boolean;
  onTap: () => void;
  onDropInSlots: (point: { x: number; y: number }) => void;
  transition: object;
}) {
  const dragged = useRef(false);

  return (
    <motion.button
      data-magnetic={magnetic || undefined}
      type="button"
      layoutId={layoutId}
      aria-pressed={selected}
      aria-disabled={disabled || undefined}
      aria-label={selected ? `${label}, picked. Tap to remove` : label}
      drag={!selected}
      dragSnapToOrigin
      dragElastic={0.6}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(_, info) => {
        onDropInSlots(info.point);
        setTimeout(() => (dragged.current = false), 0);
      }}
      onClick={() => {
        if (!dragged.current) onTap();
      }}
      whileTap={{ scale: 0.92 }}
      transition={{ ...spring.snappy, ...transition }}
      className={cn(
        "relative inline-flex h-6 items-center rounded-md bg-line px-(--space-2) text-label font-medium whitespace-nowrap text-lime select-none",
        "transition-[translate] duration-(--dur-fast) ease-(--ease-out)",
        "before:absolute before:inset-x-0 before:-inset-y-(--space-2) before:content-['']",
        disabled && "opacity-50",
      )}
    >
      {label}
    </motion.button>
  );
}
