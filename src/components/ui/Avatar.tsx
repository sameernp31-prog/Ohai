"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

export type AvatarSize = 32 | 40 | 48 | 56 | 72 | 96 | 120;

export type AvatarProps = {
  name: string;
  size?: AvatarSize;
  src?: string;
  tone?: "self" | "person";
  /** A 2px violet ring: matches, and the reduced-motion stand-in for pulsing. */
  ring?: boolean;
  /** Shared-element id so the avatar travels between screens (spec 4.1). */
  layoutId?: string;
  className?: string;
  /** Set when a parent already names the person (e.g. a labelled button). */
  decorative?: boolean;
};

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/**
 * Squircle avatar (spec 3.2). Never a circle. radius-md up to 48px, 30% above.
 * No photo: violet fill (self: lime) with on-lime initials.
 */
export function Avatar({
  name,
  size = 48,
  src,
  tone = "person",
  ring,
  layoutId,
  className,
  decorative,
}: AvatarProps) {
  const radius = size > 48 ? "rounded-[30%]" : "rounded-md";
  return (
    <motion.span
      layoutId={layoutId}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden font-bold text-on-lime select-none",
        radius,
        tone === "self" ? "bg-lime" : "bg-violet",
        ring && "outline-2 outline-offset-2 outline-violet",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), lineHeight: 1 }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </motion.span>
  );
}
