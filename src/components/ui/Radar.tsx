"use client";

import { usePinch } from "@use-gesture/react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { Avatar } from "./Avatar";

type RadarPerson = { id: string; name: string; avatarSrc?: string };

export type RadarProps = {
  me: { name: string; avatarSrc?: string };
  /** Checked-in people, strongest match first. */
  people: RadarPerson[];
  /** Ids of your matches. They sit on the inner ring. */
  matches: string[];
  onSelect?: (person: RadarPerson) => void;
  /** "matches" shows the inner ring only. Pinch also switches it. */
  zoom?: "everyone" | "matches";
  onZoomChange?: (zoom: "everyone" | "matches") => void;
  size?: number;
  className?: string;
};

const MAX_VISIBLE = 60;
const TURN_SECONDS = 90;
/** Ring radii as fractions of size. The outer ring leaves room for a 40px avatar inside the box. */
const ringFractions = (size: number) => [0.2, 0.33, 0.5 - 24 / size];

type Placed = { person: RadarPerson; x: number; y: number; match: boolean; index: number };

function place(
  people: RadarPerson[],
  matches: string[],
  size: number,
  zoom: "everyone" | "matches",
): Placed[] {
  const r = (f: number) => f * size;
  const matchSet = new Set(matches);
  const ms = people.filter((p) => matchSet.has(p.id));
  const others = people.filter((p) => !matchSet.has(p.id));
  const out: Placed[] = [];
  const RINGS = ringFractions(size);
  const innerR = zoom === "matches" ? r(0.3) : r(RINGS[0]);
  ms.forEach((p, i) => {
    const a = -Math.PI / 2 + (i / Math.max(ms.length, 1)) * Math.PI * 2;
    out.push({ person: p, x: Math.cos(a) * innerR, y: Math.sin(a) * innerR, match: true, index: i });
  });
  // Fill the middle ring first, then the outer one. Small deterministic jitter so it feels organic.
  const midCap = Math.floor((2 * Math.PI * r(RINGS[1])) / 44);
  others.forEach((p, i) => {
    const onMid = i < midCap;
    const ringIdx = onMid ? i : i - midCap;
    const ringCount = onMid ? Math.min(others.length, midCap) : others.length - midCap;
    const radius = r(onMid ? RINGS[1] : RINGS[2]) + (((i * 37) % 7) - 3);
    const a = (onMid ? 0.3 : 0.1) + (ringIdx / Math.max(ringCount, 1)) * Math.PI * 2;
    out.push({ person: p, x: Math.cos(a) * radius, y: Math.sin(a) * radius, match: false, index: i });
  });
  return out;
}

/**
 * Radar: who's here (spec 5.4). Three 1px rings, you at the centre, matches on
 * the inner ring, everyone else further out (by match strength, not location).
 * Rings turn once per 90s while faces counter-rotate; matches pulse. New
 * arrivals drop in from the top. Reduced motion: no orbit or pulse; matches
 * get a violet ring. Pinch zooms between "Everyone" and "Matches".
 */
export function Radar({
  me,
  people,
  matches,
  onSelect,
  zoom: zoomProp,
  onZoomChange,
  size = 342,
  className,
}: RadarProps) {
  const { allowDecorative, allowTravel, transition, fade } = useMotionPrefs();
  const [ownZoom, setOwnZoom] = useState<"everyone" | "matches">("everyone");
  const zoom = zoomProp ?? ownZoom;
  const ref = useRef<HTMLDivElement>(null);

  const setZoom = (z: "everyone" | "matches") => {
    if (z === zoom) return;
    if (zoomProp === undefined) setOwnZoom(z);
    onZoomChange?.(z);
  };

  usePinch(
    ({ offset: [s], last }) => {
      if (!last) return;
      setZoom(s > 1.15 ? "matches" : s < 0.9 ? "everyone" : zoom);
    },
    { target: ref, scaleBounds: { min: 0.5, max: 2 }, eventOptions: { passive: false } },
  );

  const visible = people.slice(0, MAX_VISIBLE);
  const hidden = people.length - visible.length;
  const placed = place(visible, matches, size, zoom);
  const half = size / 2;
  const spin = allowDecorative
    ? {
        animate: { rotate: 360 },
        transition: { duration: TURN_SECONDS, ease: "linear" as const, repeat: Infinity },
      }
    : {};
  const counterSpin = allowDecorative
    ? {
        animate: { rotate: -360 },
        transition: { duration: TURN_SECONDS, ease: "linear" as const, repeat: Infinity },
      }
    : {};

  return (
    <div
      ref={ref}
      className={cn("relative touch-pan-y overflow-hidden select-none", className)}
      style={{ width: size, height: size }}
      data-zoom={zoom}
      data-orbit={allowDecorative ? "on" : "off"}
    >
      <svg width={size} height={size} className="absolute inset-0" aria-hidden="true">
        {ringFractions(size).map((f, i) => (
          <motion.circle
            key={f}
            cx={half}
            cy={half}
            fill="none"
            stroke="var(--line)"
            strokeWidth={1}
            initial={false}
            animate={{
              r: zoom === "matches" && i === 0 ? 0.3 * size : f * size,
              opacity: zoom === "matches" && i > 0 ? 0 : 1,
            }}
            transition={transition("gentle")}
          />
        ))}
      </svg>

      <motion.ul className="absolute inset-0" aria-label="People here" {...spin}>
        <AnimatePresence initial={false}>
          {placed.map(({ person, x, y, match, index }) => {
            const out = zoom === "matches" && !match;
            return (
              <motion.li
                key={person.id}
                className="absolute top-0 left-0"
                initial={
                  allowTravel
                    ? { x: half + x - 20, y: -size, opacity: 0 }
                    : { x: half + x - 20, y: half + y - 20, opacity: 0 }
                }
                animate={{ x: half + x - 20, y: half + y - 20, opacity: out ? 0 : 1 }}
                exit={{ opacity: 0 }}
                transition={allowTravel ? spring.bouncy : fade}
                style={{ pointerEvents: out ? "none" : undefined }}
              >
                <motion.div {...counterSpin}>
                  <motion.button
                    type="button"
                    tabIndex={out ? -1 : 0}
                    aria-hidden={out || undefined}
                    onClick={() => onSelect?.(person)}
                    aria-label={match ? `${person.name}, one of your matches` : person.name}
                    className="block rounded-md"
                    whileTap={allowTravel ? { scale: 0.96 } : undefined}
                    animate={match && allowDecorative ? { scale: [1, 1.08, 1] } : undefined}
                    transition={
                      match && allowDecorative
                        ? {
                            duration: 0.6,
                            repeat: Infinity,
                            repeatDelay: 1.8,
                            delay: index * 0.8,
                            ease: "easeInOut",
                          }
                        : spring.snappy
                    }
                  >
                    <Avatar
                      name={person.name}
                      src={person.avatarSrc}
                      size={40}
                      ring={match && !allowDecorative}
                      decorative
                    />
                  </motion.button>
                </motion.div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>

      <div className="absolute" style={{ left: half - 28, top: half - 28 }}>
        <Avatar name={me.name} src={me.avatarSrc} size={56} tone="self" />
      </div>

      {hidden > 0 && zoom === "everyone" && (
        <span className="absolute right-0 bottom-0 rounded-md bg-line px-(--space-2) text-label font-medium">
          and {hidden} more
        </span>
      )}
    </div>
  );
}
