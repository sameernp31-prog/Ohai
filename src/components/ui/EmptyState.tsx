"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type EmptyStateProps = {
  title: string;
  body?: string;
  /** Buttons. Keep to one primary. */
  action?: ReactNode;
  /** Block colour. Lime for most; violet when the empty state is about people. */
  tone?: "lime" | "violet";
  /** Which edge the block bleeds off. */
  edge?: "right" | "top";
  className?: string;
};

/**
 * Empty state (spec section 9). A flat colour block slides in from the edge and
 * bleeds off it. Never an illustration. Reduced motion: the block fades in.
 */
export function EmptyState({
  title,
  body,
  action,
  tone = "lime",
  edge = "right",
  className,
}: EmptyStateProps) {
  const { allowTravel, transition } = useMotionPrefs();
  const from = edge === "right" ? { x: "100%" } : { y: "-100%" };
  return (
    <section className={cn("relative overflow-hidden rounded-lg bg-surface-raised p-(--space-6)", className)}>
      <motion.div
        aria-hidden="true"
        data-testid="empty-block"
        className={cn(
          "absolute rounded-lg",
          tone === "lime" ? "bg-lime" : "bg-violet",
          edge === "right"
            ? "top-(--space-6) -right-(--space-16) h-24 w-40"
            : "-top-(--space-12) right-(--space-6) h-24 w-32",
        )}
        initial={allowTravel ? { ...from, opacity: 1 } : { opacity: 0 }}
        animate={{ x: 0, y: 0, opacity: 1 }}
        transition={transition("gentle")}
      />
      <div
        className={cn("relative", edge === "right" ? "mt-(--space-16) pt-(--space-12)" : "mt-(--space-12)")}
      >
        <h3 className="text-title font-bold">{title}</h3>
        {body && <p className="mt-(--space-2) text-body text-text-muted">{body}</p>}
        {action && <div className="mt-(--space-6) flex flex-wrap gap-(--space-3)">{action}</div>}
      </div>
    </section>
  );
}
