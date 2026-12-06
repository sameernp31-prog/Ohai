"use client";

import Link from "next/link";
import { ConnectCard } from "@/components/ui";
import { LinkTiles } from "@/components/features/LinkTiles";
import { APP_NAME } from "@/lib/brand";
import { firstName } from "@/lib/names";
import { cardLinks } from "@/lib/people";
import { profileCard } from "@/lib/profileCard";
import type { PublicCardData } from "@/lib/publicCard";
import { useStore } from "@/lib/store";

/**
 * The public card (spec 7.10): the card with tilt (no flip), the link tiles as
 * the one lime row, Save contact, then a quiet "get your own card" block.
 *
 * The prototype has no backend, so a card made in onboarding only exists in
 * this browser: when the owner opens their own link, they see their saved card.
 */
export function PublicCardView({ handle, data }: { handle: string; data: PublicCardData | null }) {
  const onboarded = useStore((s) => s.onboarded);
  const profile = useStore((s) => s.profile);
  const own = onboarded && profile.handle === handle;
  const shown: PublicCardData | null = own ? { card: profileCard(profile), links: cardLinks(profile) } : data;

  if (!shown) {
    return (
      <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center gap-(--space-4) px-(--space-4)">
        <h1 className="text-title font-bold">No card here.</h1>
        <p className="text-body text-text-muted">
          There&apos;s no {APP_NAME} card at this link. Check the spelling, or ask for a new link.
        </p>
        <Link href="/onboarding" className="text-label font-medium underline underline-offset-4">
          Make my card
        </Link>
      </main>
    );
  }

  const name = firstName(shown.card.name);
  return (
    <main
      className="mx-auto flex w-full max-w-[430px] flex-1 flex-col items-center gap-(--space-6) px-(--space-4) py-(--space-6)"
      data-testid="public-card"
    >
      <h1 className="sr-only">{shown.card.name}</h1>
      <ConnectCard person={shown.card} interactive={false} tone="person" />
      <section className="flex w-full max-w-[342px] flex-col gap-(--space-3)">
        <h2 className="text-heading font-medium">Say ohai to {name}</h2>
        <LinkTiles links={shown.links} name={name} tone="lime" />
        {!own && (
          <a
            href={`/c/${handle}/vcard`}
            download
            className="flex h-11 items-center justify-center rounded-md bg-line text-label font-medium"
          >
            Save contact
          </a>
        )}
      </section>
      <section className="mt-(--space-6) w-full max-w-[342px] rounded-lg bg-surface-raised p-(--space-4)">
        <p className="text-body">Get your own card. {APP_NAME} is free.</p>
        <Link
          href="/onboarding"
          className="mt-(--space-3) inline-flex h-11 items-center rounded-md bg-line px-(--space-4) text-label font-medium"
        >
          Make my card
        </Link>
      </section>
    </main>
  );
}
