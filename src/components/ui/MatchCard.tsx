"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { Avatar } from "./Avatar";
import { Typewriter } from "./Typewriter";
import { Venn } from "./Venn";

export type MatchCardProps = {
  person: { id: string; name: string; role: string; company?: string; avatarSrc?: string };
  reason: string;
  /** Start face down. Tapping flips it face up once (spec 5.5). */
  faceDown?: boolean;
  onReveal?: () => void;
  /** 220 x 132 carousel version: avatar left, name, why line clamped to 2 lines. */
  compact?: boolean;
  className?: string;
};

/**
 * Match card (spec 5.5 and section 9). Face down shows the Venn motif. A tap
 * flips it face up (reduced: crossfade), fires haptic `match`, and types the
 * why line in at 18ms per character.
 */
export function MatchCard({
  person,
  reason,
  faceDown = false,
  onReveal,
  compact,
  className,
}: MatchCardProps) {
  const { allowTravel, transition } = useMotionPrefs();
  const [down, setDown] = useState(faceDown);
  const roleLine = person.company ? `${person.role} · ${person.company}` : person.role;

  if (compact) {
    return (
      <div
        className={cn(
          "flex h-[132px] w-[220px] shrink-0 gap-(--space-3) rounded-lg bg-surface-raised p-(--space-3)",
          className,
        )}
      >
        <Avatar
          name={person.name}
          src={person.avatarSrc}
          size={48}
          layoutId={`match-avatar-${person.id}`}
          decorative
        />
        <div className="min-w-0">
          <p className="truncate text-label font-medium">{person.name}</p>
          <p className="truncate text-caption text-text-muted">{roleLine}</p>
          <p className="mt-(--space-1) line-clamp-2 text-caption">{reason}</p>
        </div>
      </div>
    );
  }

  const reveal = () => {
    if (!down) return;
    setDown(false);
    haptic("match");
    onReveal?.();
  };

  const face = "absolute inset-0 rounded-lg bg-surface-raised p-(--space-4) [backface-visibility:hidden]";

  return (
    <div className={cn("h-[300px] w-[220px] [perspective:1000px]", className)}>
      <motion.button
        type="button"
        onClick={reveal}
        aria-label={down ? "Reveal match" : `${person.name}, ${roleLine}. ${reason}`}
        aria-disabled={!down || undefined}
        data-face={down ? "down" : "up"}
        className="relative block size-full rounded-lg text-left [transform-style:preserve-3d]"
        initial={false}
        animate={{ rotateY: allowTravel && !down ? 180 : 0 }}
        transition={transition("gentle")}
      >
        <motion.span
          aria-hidden="true"
          className={cn(face, "flex items-center justify-center")}
          initial={false}
          animate={{ opacity: allowTravel || down ? 1 : 0 }}
          transition={transition("gentle")}
        >
          <Venn size={96} />
        </motion.span>
        <motion.span
          aria-hidden="true"
          className={cn(face, "flex flex-col")}
          style={allowTravel ? { rotateY: 180 } : undefined}
          initial={false}
          animate={{ opacity: allowTravel || !down ? 1 : 0 }}
          transition={transition("gentle")}
        >
          <Avatar name={person.name} src={person.avatarSrc} size={72} decorative />
          <span className="mt-(--space-4) block text-heading font-medium">{person.name}</span>
          <span className="block text-caption text-text-muted">{roleLine}</span>
          <span className="mt-(--space-3) block text-body">
            <Typewriter text={reason} start={!down} />
          </span>
        </motion.span>
      </motion.button>
    </div>
  );
}
