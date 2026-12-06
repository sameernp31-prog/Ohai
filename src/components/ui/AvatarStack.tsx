"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { spring, stagger } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { Avatar, type AvatarSize } from "./Avatar";

export type AvatarStackProps = {
  people: { id: string; name: string; src?: string }[];
  max?: number;
  /** Total count, if more people exist than are passed in. */
  total?: number;
  size?: AvatarSize;
  className?: string;
};

/** Overlapping avatars (−8px), with a "+N" bubble in line. Staggers in. */
export function AvatarStack({ people, max = 4, total, size = 32, className }: AvatarStackProps) {
  const { allowTravel, fade } = useMotionPrefs();
  const shown = people.slice(0, max);
  const extra = (total ?? people.length) - shown.length;
  const label = `${total ?? people.length} people`;

  return (
    <div role="img" aria-label={label} className={cn("flex items-center", className)}>
      {shown.map((p, i) => (
        <motion.span
          key={p.id}
          className={cn("rounded-md outline-2 outline-surface", i > 0 && "-ml-(--space-2)")}
          initial={{ opacity: 0, x: allowTravel ? -8 : 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={allowTravel ? { ...spring.gentle, ...stagger(i) } : fade}
        >
          <Avatar name={p.name} src={p.src} size={size} decorative />
        </motion.span>
      ))}
      {extra > 0 && (
        <motion.span
          className="-ml-(--space-2) inline-flex items-center justify-center rounded-md bg-line px-(--space-2) text-caption font-medium text-text outline-2 outline-surface"
          style={{ height: size, minWidth: size }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={allowTravel ? { ...spring.gentle, ...stagger(shown.length) } : fade}
          aria-hidden="true"
        >
          +{extra}
        </motion.span>
      )}
    </div>
  );
}
