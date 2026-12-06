"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { Button } from "./Button";
import { Input } from "./Input";

export type ScannerProps = {
  onResult: (text: string) => void;
  /** Start the camera. Keep false until the user asks, so the permission prompt has context. */
  active?: boolean;
  className?: string;
};

type State = "idle" | "starting" | "scanning" | "found" | "denied";

/**
 * QR scanner (spec 5.6, 7.5). Camera feed in a radius-lg frame with lime corner
 * brackets that breathe. On a scan the brackets snap closed. Uses
 * @zxing/browser, loaded only when the camera starts.
 * Permission denied: explains why and offers a "Type a link" input.
 */
export function Scanner({ onResult, active = true, className }: ScannerProps) {
  const { allowDecorative, allowTravel } = useMotionPrefs();
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<State>("idle");
  const [typed, setTyped] = useState("");
  const onResultRef = useRef(onResult);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    if (!active) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      try {
        await Promise.resolve();
        if (cancelled) return;
        setState("starting");
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("No camera");
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        const reader = new BrowserQRCodeReader();
        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: "environment" } },
          video.current ?? undefined,
          (result) => {
            if (!result || cancelled) return;
            cancelled = true;
            controls.stop();
            haptic("success");
            setState("found");
            onResultRef.current(result.getText());
          },
        );
        stop = () => controls.stop();
        if (cancelled) stop();
        else setState("scanning");
      } catch {
        if (!cancelled) setState("denied");
      }
    })();
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [active]);

  if (state === "denied") {
    return (
      <div className={cn("rounded-lg bg-surface-raised p-(--space-6)", className)} data-state="denied">
        <p className="text-heading font-medium">ohai needs your camera to scan codes.</p>
        <p className="mt-(--space-1) text-body text-text-muted">You can also type a card link.</p>
        <form
          className="mt-(--space-4) flex flex-col gap-(--space-3)"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed.trim()) onResult(typed.trim());
          }}
        >
          <Input
            label="Type a link"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            inputMode="url"
          />
          <Button type="submit" variant="secondary">
            Open link
          </Button>
        </form>
        <p className="mt-(--space-3) text-caption text-text-muted">
          To scan, allow camera access for this site in your browser settings.
        </p>
      </div>
    );
  }

  const snapped = state === "found";
  const breathe =
    allowDecorative && !snapped
      ? {
          animate: { scale: [1, 1.03, 1] },
          transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" as const },
        }
      : { animate: { scale: snapped && allowTravel ? 0.82 : 1 }, transition: spring.snappy };

  return (
    <div
      className={cn("relative aspect-square w-full overflow-hidden rounded-lg bg-surface-raised", className)}
      data-state={state}
    >
      <video
        ref={video}
        className="absolute inset-0 size-full object-cover"
        muted
        playsInline
        aria-label="Camera"
      />
      <motion.div className="absolute inset-(--space-10)" aria-hidden="true" {...breathe}>
        {(
          [
            "top-0 left-0 border-t-4 border-l-4",
            "top-0 right-0 border-t-4 border-r-4",
            "bottom-0 left-0 border-b-4 border-l-4",
            "bottom-0 right-0 border-b-4 border-r-4",
          ] as const
        ).map((pos) => (
          <span key={pos} className={cn("absolute size-10 rounded-sm border-lime", pos)} />
        ))}
      </motion.div>
      <p className="absolute inset-x-0 bottom-(--space-4) text-center text-label font-medium" role="status">
        {state === "starting"
          ? "Starting camera…"
          : state === "found"
            ? "Got it"
            : state === "idle"
              ? "Camera off"
              : "Point at an ohai code"}
      </p>
    </div>
  );
}
