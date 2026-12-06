"use client";

import { IconPlayerPause, IconPlayerPlay, IconX } from "@tabler/icons-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  type AnimationPlaybackControls,
} from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { ICON_STROKE } from "./links";

export type Story = {
  id: string;
  /** Accessible name, e.g. "The number". */
  label: string;
  content: ReactNode;
  /** Background block. */
  tone?: "surface" | "lime" | "violet";
};

export type StoryViewerProps = {
  slides: Story[];
  /** ms per slide (spec 5.8: 5000). */
  duration?: number;
  onClose?: () => void;
  onComplete?: () => void;
  className?: string;
};

const HOLD_MS = 200;

const TONES = {
  surface: "bg-surface text-text",
  lime: "bg-lime text-on-lime",
  violet: "bg-violet text-on-lime",
};

/**
 * Story viewer (spec 5.8, section 9). Auto-advances every `duration` ms with a
 * progress bar per slide. Tap right for next, left for back, hold to pause.
 * Keyboard: arrows move, Space pauses. A visible pause button and labelled
 * slides make it usable with a screen reader.
 */
export function StoryViewer({ slides, duration = 5000, onClose, onComplete, className }: StoryViewerProps) {
  const { allowTravel, transition } = useMotionPrefs();
  const [[index, direction], setPos] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const progress = useMotionValue(0);
  const run = useRef<AnimationPlaybackControls | null>(null);

  const indexRef = useRef(0);
  const go = useCallback(
    (delta: number) => {
      const next = indexRef.current + delta;
      if (next >= slides.length) {
        onComplete?.();
        return;
      }
      indexRef.current = Math.max(0, next);
      setPos([indexRef.current, delta]);
    },
    [slides.length, onComplete],
  );

  // (Re)start the timer for the current slide.
  useEffect(() => {
    progress.set(0);
    run.current = animate(progress, 1, {
      duration: duration / 1000,
      ease: "linear",
      onComplete: () => go(1),
    });
    return () => run.current?.stop();
  }, [index, duration, progress, go]);

  useEffect(() => {
    if (paused) run.current?.pause();
    else run.current?.play();
  }, [paused, index]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === " " && e.target === e.currentTarget) {
      e.preventDefault();
      setPaused((p) => !p);
    } else if (e.key === "Escape") onClose?.();
  };

  const slide = slides[index];

  return (
    <section
      aria-roledescription="story"
      aria-label="Story"
      tabIndex={0}
      onKeyDown={onKey}
      className={cn(
        "relative isolate overflow-hidden rounded-lg select-none",
        TONES[slide.tone ?? "surface"],
        className,
      )}
      data-index={index}
      data-paused={paused}
    >
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.div
          key={slide.id}
          role="group"
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
          className="absolute inset-0 flex flex-col justify-end p-(--space-6) pt-(--space-16)"
          initial={allowTravel ? { opacity: 0, x: 24 * direction } : { opacity: 0 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={transition("gentle")}
          aria-live="polite"
        >
          {slide.content}
        </motion.div>
      </AnimatePresence>

      {/* Tap zones: left = back, right = next. Hold anywhere to pause. */}
      <TapZone label="Previous slide" className="left-0 w-1/3" onTap={() => go(-1)} onHold={setPaused} />
      <TapZone label="Next slide" className="right-0 w-2/3" onTap={() => go(1)} onHold={setPaused} />

      <div className="absolute inset-x-0 top-0 z-20 p-(--space-3)">
        <div className="flex gap-(--space-1)" aria-hidden="true">
          {slides.map((s, i) => (
            <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-current/25">
              <motion.span
                className="block h-full origin-left rounded-full bg-current"
                style={{ scaleX: i < index ? 1 : i > index ? 0 : progress }}
              />
            </span>
          ))}
        </div>
        <div className="mt-(--space-2) flex justify-end gap-(--space-1)">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play story" : "Pause story"}
            className="flex size-11 items-center justify-center rounded-md"
          >
            {paused ? (
              <IconPlayerPlay size={24} stroke={ICON_STROKE} aria-hidden="true" />
            ) : (
              <IconPlayerPause size={24} stroke={ICON_STROKE} aria-hidden="true" />
            )}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story"
              className="flex size-11 items-center justify-center rounded-md"
            >
              <IconX size={24} stroke={ICON_STROKE} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Tap to move; hold (over 200ms) to pause until released. */
function TapZone({
  label,
  className,
  onTap,
  onHold,
}: {
  label: string;
  className: string;
  onTap: () => void;
  onHold: (holding: boolean) => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const held = useRef(false);
  const release = () => {
    if (timer.current) clearTimeout(timer.current);
    if (held.current) onHold(false);
  };
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("absolute inset-y-0 z-10 focus-visible:-outline-offset-4", className)}
      onPointerDown={() => {
        held.current = false;
        timer.current = setTimeout(() => {
          held.current = true;
          onHold(true);
        }, HOLD_MS);
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onClick={() => {
        if (!held.current) onTap();
      }}
    />
  );
}
