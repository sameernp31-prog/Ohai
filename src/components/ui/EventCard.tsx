"use client";

import { IconCalendarEvent, IconMapPin } from "@tabler/icons-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import type { OhaiEvent } from "@/mocks/types";
import { AvatarStack } from "./AvatarStack";
import { ICON_STROKE } from "./links";
import { Venn } from "./Venn";

export type EventCardProps = {
  event: Pick<OhaiEvent, "id" | "title" | "start" | "venue" | "going" | "community">;
  variant?: "hero" | "row";
  /** People to show in the hero's avatar stack. */
  attendees?: { id: string; name: string }[];
  /** Hero only: the call to action (e.g. a primary "Check in" button). */
  action?: ReactNode;
  onOpen?: () => void;
  className?: string;
};

/** "Sat 13 Dec, 7:00 pm" in the event's own time zone, so server and client agree. */
export function formatEventTime(iso: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return `${parts.weekday} ${parts.day} ${parts.month}, ${parts.hour}:${parts.minute} ${String(parts.dayPeriod).toLowerCase()}`;
}

/** Event card (spec section 9). Hero has a cover block and a CTA slot; row is a compact list item. */
export function EventCard({
  event,
  variant = "row",
  attendees = [],
  action,
  onOpen,
  className,
}: EventCardProps) {
  const { allowTravel } = useMotionPrefs();
  const press = allowTravel ? { scale: 0.96 } : undefined;
  const time = formatEventTime(event.start);
  const shortVenue = event.venue.split(",").pop()?.trim();

  if (variant === "row") {
    return (
      <motion.button
        type="button"
        onClick={onOpen}
        whileTap={press}
        transition={spring.snappy}
        className={cn(
          "flex w-full items-center gap-(--space-3) rounded-lg py-(--space-3) text-left",
          className,
        )}
      >
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-md bg-surface-raised"
          aria-hidden="true"
        >
          <Venn size={36} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-heading font-medium">{event.title}</span>
          <span className="block truncate text-caption text-text-muted">
            {time} · {shortVenue} · {event.going} going
          </span>
        </span>
      </motion.button>
    );
  }

  return (
    <article className={cn("rounded-lg bg-surface-raised", className)}>
      <motion.button
        type="button"
        onClick={onOpen}
        whileTap={press}
        transition={spring.snappy}
        className="block w-full rounded-lg text-left"
        aria-label={`${event.title}, ${time}, ${event.venue}`}
      >
        <span className="flex h-32 items-center justify-center rounded-t-lg bg-line" aria-hidden="true">
          <Venn size={120} />
        </span>
        <span className="block px-(--space-4) pt-(--space-4)" aria-hidden="true">
          <span className="block text-heading font-medium">{event.title}</span>
          <span className="mt-(--space-1) flex items-center gap-(--space-1) text-caption text-text-muted">
            <IconCalendarEvent size={16} stroke={ICON_STROKE} /> {time}
          </span>
          <span className="flex items-center gap-(--space-1) text-caption text-text-muted">
            <IconMapPin size={16} stroke={ICON_STROKE} /> {event.venue}
          </span>
        </span>
      </motion.button>
      <div className="flex items-center gap-(--space-2) px-(--space-4) pt-(--space-3)">
        <AvatarStack people={attendees} total={event.going} />
        <span className="text-caption text-text-muted">{event.going} going</span>
      </div>
      {action && <div className="p-(--space-4)">{action}</div>}
      {!action && <div className="h-(--space-4)" />}
    </article>
  );
}
