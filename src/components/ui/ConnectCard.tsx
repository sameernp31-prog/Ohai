"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import type { LinkKey } from "@/mocks/types";
import { Avatar } from "./Avatar";
import { Chip } from "./Chip";
import { ICON_STROKE, LINK_META } from "./links";
import { QRCode } from "./QRCode";
import { Typewriter } from "./Typewriter";

export type CardPerson = {
  name: string;
  role: string;
  company?: string;
  handle: string;
  intents: string[];
  links: LinkKey[];
  avatarSrc?: string;
};

export type ConnectCardProps = {
  person: CardPerson;
  /** Controlled side. Leave out to let taps flip the card. */
  side?: "front" | "back";
  onSideChange?: (side: "front" | "back") => void;
  /** Tilt up to ±8° following the pointer. Off under reduced motion. */
  tilt?: boolean;
  /** Tap to flip. Off for the public card page (tilt, no flip). */
  interactive?: boolean;
  tone?: "self" | "person";
  /** Short link shown under the QR. */
  shortLink?: string;
  /**
   * Also tilt with the phone's motion (device orientation). On iOS the
   * permission prompt is asked on the first tap of the card.
   */
  orientationTilt?: boolean;
  /** Build the front in: avatar drops in, name types out, chips and links pop in (onboarding step 4). */
  intro?: boolean;
  className?: string;
};

const MAX_TILT = 8;

/**
 * The connect card (spec 5.3). 342 x 520, surface-raised, radius-lg.
 * Front: avatar, name in display, role, intent chips, link icons.
 * Back: a 260px QR and the short link. Flips 180° on Y (reduced: crossfade).
 * While the back shows it holds a screen wake lock so the phone doesn't dim.
 */
export function ConnectCard({
  person,
  side,
  onSideChange,
  tilt = true,
  interactive = true,
  tone = "self",
  shortLink,
  orientationTilt = false,
  intro = false,
  className,
}: ConnectCardProps) {
  const { allowTravel, allowDecorative, transition } = useMotionPrefs();
  const [ownSide, setOwnSide] = useState<"front" | "back">("front");
  const current = side ?? ownSide;
  const link = shortLink ?? `ohai.link/${person.handle}`;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, spring.gentle);
  const rotateY = useSpring(ry, spring.gentle);
  const canTilt = tilt && allowDecorative;

  useWakeLock(current === "back");
  const askMotionPermission = useOrientationTilt(canTilt && orientationTilt, rx, ry);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!canTilt || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 2 * MAX_TILT);
    rx.set(-py * 2 * MAX_TILT);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const flip = () => {
    askMotionPermission();
    const next = current === "front" ? "back" : "front";
    if (side === undefined) setOwnSide(next);
    onSideChange?.(next);
  };

  const faces = (
    <>
      <Face
        hidden={current !== "front"}
        flipped={false}
        allowTravel={allowTravel}
        transition={transition("gentle")}
      >
        <Front person={person} tone={tone} intro={intro && allowDecorative} />
      </Face>
      <Face hidden={current !== "back"} flipped allowTravel={allowTravel} transition={transition("gentle")}>
        <div className="flex h-full flex-col items-center justify-center gap-(--space-4)">
          {current === "back" && (
            <QRCode value={`https://${link}`} size={260} label={`QR code for ${link}`} />
          )}
          <p className="text-heading font-medium">{link}</p>
        </div>
      </Face>
    </>
  );

  return (
    <div className={cn("[perspective:1000px]", className)} onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div
        style={canTilt ? { rotateX, rotateY } : undefined}
        className="[transform-style:preserve-3d]"
      >
        <motion.div
          {...(interactive
            ? {
                role: "button",
                tabIndex: 0,
                onClick: flip,
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    flip();
                  }
                },
                "aria-label":
                  current === "front"
                    ? `${person.name}'s card. Show QR code`
                    : `QR code for ${link}. Show card front`,
              }
            : { role: "group", "aria-label": `${person.name}'s card` })}
          animate={{ rotateY: allowTravel && current === "back" ? 180 : 0 }}
          transition={transition("gentle")}
          className={cn(
            "relative block h-[520px] w-[342px] max-w-full rounded-lg [transform-style:preserve-3d]",
            interactive && "cursor-pointer",
          )}
          data-side={current}
        >
          {faces}
        </motion.div>
      </motion.div>
    </div>
  );
}

function Face({
  children,
  hidden,
  flipped,
  allowTravel,
  transition,
}: {
  children: React.ReactNode;
  hidden: boolean;
  flipped: boolean;
  allowTravel: boolean;
  transition: ReturnType<ReturnType<typeof useMotionPrefs>["transition"]>;
}) {
  return (
    <motion.div
      aria-hidden={hidden}
      className="absolute inset-0 overflow-hidden rounded-lg bg-surface-raised p-(--space-6) [backface-visibility:hidden]"
      style={allowTravel && flipped ? { rotateY: 180 } : undefined}
      // Reduced motion: no rotation, the faces crossfade instead.
      animate={{ opacity: allowTravel ? 1 : hidden ? 0 : 1 }}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}

function Front({ person, tone, intro }: { person: CardPerson; tone: "self" | "person"; intro: boolean }) {
  // Onboarding step 4: the card builds itself (avatar, then name, then chips and links, 60ms apart).
  const nameStart = 0.35;
  const nameDone = nameStart + person.name.length * 0.04;
  const pop = (i: number) =>
    intro
      ? {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { ...spring.bouncy, delay: nameDone + i * 0.06 },
        }
      : {};
  const roleProps = intro
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: nameDone, duration: 0.24 } }
    : {};
  return (
    <div className="flex h-full flex-col">
      <motion.span
        className="inline-flex"
        {...(intro
          ? { initial: { y: -120, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: spring.bouncy }
          : {})}
      >
        <Avatar name={person.name} src={person.avatarSrc} size={96} tone={tone} decorative />
      </motion.span>
      <p className="mt-(--space-6) text-display font-bold break-words">
        {intro ? <IntroName text={person.name} delay={nameStart} /> : person.name}
      </p>
      <motion.p className="mt-(--space-2) text-body text-text-muted" {...roleProps}>
        {person.role}
        {person.company ? ` · ${person.company}` : ""}
      </motion.p>
      <div className="mt-(--space-4) flex flex-wrap gap-(--space-2)">
        {person.intents.map((i, n) => (
          <motion.span key={i} className="inline-flex" {...pop(n)}>
            <Chip>{i}</Chip>
          </motion.span>
        ))}
      </div>
      <ul className="mt-auto flex gap-(--space-3) text-text-muted" aria-label="Links">
        {person.links.map((k, n) => {
          const { Icon, label } = LINK_META[k];
          return (
            <motion.li key={k} {...pop(person.intents.length + n)}>
              <Icon size={24} stroke={ICON_STROKE} aria-hidden="true" />
              <span className="sr-only">{label}</span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

/** Types the name out after `delay` seconds. Screen readers get it whole. */
function IntroName({ text, delay }: { text: string; delay: number }) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay * 1000);
    return () => clearTimeout(t);
  }, [delay]);
  return <Typewriter text={text} msPerChar={40} start={started} />;
}

/**
 * Tilt from device orientation (spec 5.3, mobile). Uses the first reading as
 * "flat", maps ±20° of phone movement to ±8° of card tilt. Returns a function
 * to call from a tap: on iOS it asks for motion permission.
 */
function useOrientationTilt(
  on: boolean,
  rx: ReturnType<typeof useMotionValue<number>>,
  ry: ReturnType<typeof useMotionValue<number>>,
) {
  const [granted, setGranted] = useState(false);
  useEffect(() => {
    if (!on || typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
    const Ctor = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof Ctor.requestPermission === "function" && !granted) return;
    let base: { b: number; g: number } | null = null;
    const clamp = (v: number) => Math.max(-MAX_TILT, Math.min(MAX_TILT, v));
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      base ??= { b: e.beta, g: e.gamma };
      ry.set(clamp(((e.gamma - base.g) / 20) * MAX_TILT));
      rx.set(clamp((-(e.beta - base.b) / 20) * MAX_TILT));
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => {
      window.removeEventListener("deviceorientation", onOrient);
      rx.set(0);
      ry.set(0);
    };
  }, [on, granted, rx, ry]);

  return () => {
    if (!on || granted || typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
    const Ctor = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof Ctor.requestPermission !== "function") return;
    Ctor.requestPermission()
      .then((r) => r === "granted" && setGranted(true))
      .catch(() => {});
  };
}

/** Keeps the screen awake while `active` (Screen Wake Lock API, where supported). */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    navigator.wakeLock
      .request("screen")
      .then((l) => {
        if (cancelled) void l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      void lock?.release();
    };
  }, [active]);
}
