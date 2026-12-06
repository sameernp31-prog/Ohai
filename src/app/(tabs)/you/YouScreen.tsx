"use client";

import { IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";
import { Avatar } from "@/components/ui";
import { ICON_STROKE } from "@/components/ui/links";
import { shortLink } from "@/lib/people";
import { useStore } from "@/lib/store";

/**
 * You (spec 7.12). Phase 2 has the profile header and the card editor; the
 * rest of settings (privacy, notifications, organizer mode) lands in Phase 4.
 */
export function YouScreen() {
  const profile = useStore((s) => s.profile);
  const setDevPanel = useStore((s) => s.setDevPanel);
  const row =
    "flex min-h-14 w-full items-center justify-between gap-(--space-3) border-b border-line py-(--space-3) text-left text-body";
  return (
    <main className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-6)">
      <header className="flex items-center gap-(--space-4)">
        <Avatar name={profile.name} src={profile.avatarSrc} size={72} tone="self" decorative />
        <div className="min-w-0">
          <h1 className="text-title font-bold">{profile.name}</h1>
          <p className="text-caption text-text-muted">{shortLink(profile.handle)}</p>
        </div>
      </header>
      <nav aria-label="Settings">
        <Link href="/card/edit" className={row}>
          Cards and links
          <IconChevronRight size={20} stroke={ICON_STROKE} aria-hidden="true" />
        </Link>
        <Link href={`/c/${profile.handle}`} className={row}>
          See my public card
          <IconChevronRight size={20} stroke={ICON_STROKE} aria-hidden="true" />
        </Link>
        <button type="button" className={row} onClick={() => setDevPanel(true)}>
          Demo controls
          <span className="text-caption text-text-muted">or press D</span>
        </button>
      </nav>
    </main>
  );
}
