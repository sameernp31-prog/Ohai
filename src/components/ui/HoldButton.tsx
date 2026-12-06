"use client";

import { IconCheck } from "@tabler/icons-react";
import { animate, motion, useAnimate, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { ICON_STROKE } from "./links";

type Phase = "idle" | "holding" | "early" | "done";

export type HoldButtonProps = {
  /** How long the hold takes, in ms (spec 5.1: 600). */
  duration?: number;
  onComplete?: () => void;
  label?: string;
  holdingLabel?: string;
  earlyLabel?: string;
  doneLabel?: string;
  /** What a screen reader or keyboard user hears, e.g. "Send connect request to Ananya". */
  accessibleLabel?: string;
  className?: string;
};

/**
 * Hold to connect, the "ohai" button (spec 5.1).
 * Pointer: hold for `duration` ms while an on-lime fill sweeps across. Letting
 * go early springs the fill back. Keyboard and screen readers: a normal button
 * that acts on press with no hold.
 */
export function HoldButton({
  duration = 600,
  onComplete,
  label = "Hold to say ohai",
  holdingLabel = "Keep holding…",
  earlyLabel = "Hold a bit longer",
  doneLabel = "Sent",
  accessibleLabel,
  className,
}: HoldButtonProps) {
  const { allowTravel } = useMotionPrefs();
  const [phase, setPhaseState] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const progress = useMotionValue(0);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const lastQuarter = useRef(0);
  const [scope, animateScope] = useAnimate<HTMLButtonElement>();

  // Haptic tick at 25, 50 and 75% of the hold.
  useEffect(
    () =>
      progress.on("change", (v) => {
        const q = Math.floor(v * 4);
        if (q > lastQuarter.current && q < 4) haptic("hold-progress");
        lastQuarter.current = q;
      }),
    [progress],
  );

  useEffect(() => () => run.current?.stop(), []);

  const complete = () => {
    run.current?.stop();
    progress.set(1);
    setPhase("done");
    haptic("success");
    if (allowTravel && scope.current) {
      animateScope(scope.current, { scale: [1, 1.04, 1] }, spring.bouncy);
    }
    onComplete?.();
  };

  const start = () => {
    if (phaseRef.current === "done") return;
    setPhase("holding");
    lastQuarter.current = 0;
    run.current?.stop();
    const remaining = (1 - progress.get()) * duration;
    run.current = animate(progress, 1, { duration: remaining / 1000, ease: "linear", onComplete: complete });
  };

  const cancel = () => {
    if (phaseRef.current !== "holding") return;
    run.current?.stop();
    setPhase("early");
    run.current = allowTravel ? animate(progress, 0, spring.snappy) : (progress.set(0), null);
  };

  const text = { idle: label, holding: holdingLabel, early: earlyLabel, done: doneLabel }[phase];

  return (
    <motion.button
      ref={scope}
      type="button"
      aria-label={phase === "done" ? doneLabel : (accessibleLabel ?? label)}
      aria-disabled={phase === "done" || undefined}
      data-phase={phase}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        // detail === 0 means the click came from a keyboard or assistive tech: no hold needed.
        if (e.detail === 0 && phaseRef.current !== "done") complete();
      }}
      className={cn(
        "relative flex h-14 w-full touch-manipulation items-center justify-center gap-(--space-2) overflow-hidden rounded-md bg-lime text-label font-medium text-on-lime select-none",
        className,
      )}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-on-lime/12"
        style={{ scaleX: progress }}
      />
      <span className="relative inline-flex items-center gap-(--space-2)">
        {phase === "done" && <IconCheck size={20} stroke={ICON_STROKE} aria-hidden="true" />}
        {text}
      </span>
    </motion.button>
  );
}
