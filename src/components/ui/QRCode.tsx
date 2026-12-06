"use client";

import { QRCodeSVG } from "qrcode.react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { dur } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type QRCodeProps = {
  value: string;
  size?: number;
  /** Accessible name, e.g. "QR code for ohai.link/sameer". */
  label?: string;
  className?: string;
};

const QUIET_ZONE = 4;
const CHUNKS = 48;
const SPIRAL_MS = 640;

/** Cells of an n x n grid in spiral order, from the centre outwards. */
function spiral(n: number): [number, number][] {
  const out: [number, number][] = [];
  let x = Math.floor((n - 1) / 2);
  let y = Math.floor((n - 1) / 2);
  const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  let step = 1;
  let d = 0;
  const push = () => {
    if (x >= 0 && y >= 0 && x < n && y < n) out.push([x, y]);
  };
  push();
  while (out.length < n * n) {
    for (let k = 0; k < 2; k++) {
      for (let s = 0; s < step; s++) {
        x += dirs[d][0];
        y += dirs[d][1];
        push();
      }
      d = (d + 1) % 4;
    }
    step++;
  }
  return out;
}

/**
 * QR code (spec section 9): lime modules on surface-raised with a 4-module
 * quiet zone. Modules fade in along a spiral: a surface-raised cover is laid
 * over the code in spiral-ordered chunks that fade out one after another.
 */
export function QRCode({ value, size = 260, label, className }: QRCodeProps) {
  const { reduced } = useMotionPrefs();
  const ref = useRef<HTMLDivElement>(null);
  const [modules, setModules] = useState(0);

  // Read the module count from the rendered SVG before the first paint.
  useLayoutEffect(() => {
    const svg = ref.current?.querySelector("svg");
    const n = svg?.viewBox.baseVal.width ?? 0;
    setModules(n);
  }, [value]);

  const chunks = useMemo(() => {
    if (!modules || reduced) return [];
    const cells = spiral(modules);
    const per = Math.ceil(cells.length / CHUNKS);
    const paths: string[] = [];
    for (let i = 0; i < cells.length; i += per) {
      paths.push(
        cells
          .slice(i, i + per)
          .map(([x, y]) => `M${x} ${y}h1v1h-1z`)
          .join(""),
      );
    }
    return paths;
  }, [modules, reduced]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label ?? `QR code for ${value}`}
      className={cn("relative inline-block overflow-hidden rounded-md", className)}
      style={{ width: size, height: size, opacity: modules ? 1 : 0 }}
      data-testid="qr"
    >
      <QRCodeSVG
        key={value}
        value={value}
        size={size}
        level="M"
        marginSize={QUIET_ZONE}
        fgColor="var(--lime)"
        bgColor="var(--surface-raised)"
        aria-hidden="true"
        className={cn("block", reduced && "animate-[qr-fade_var(--dur-fast)_linear]")}
      />
      {chunks.length > 0 && (
        <svg
          key={`cover-${value}`}
          aria-hidden="true"
          viewBox={`0 0 ${modules} ${modules}`}
          width={size}
          height={size}
          shapeRendering="crispEdges"
          className="pointer-events-none absolute inset-0"
        >
          {chunks.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="var(--surface-raised)"
              className="animate-[qr-cover_var(--dur-fast)_linear_forwards]"
              style={{ animationDelay: `${Math.round((i / chunks.length) * SPIRAL_MS)}ms` }}
            />
          ))}
        </svg>
      )}
    </div>
  );
}

/** Seconds the spiral takes, for callers that want to wait on it. */
export const QR_REVEAL_SECONDS = SPIRAL_MS / 1000 + dur.fast;
