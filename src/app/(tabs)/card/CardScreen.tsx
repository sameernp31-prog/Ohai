"use client";

import { IconCopy, IconPencil, IconShare, IconWallet } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { CardStack } from "@/components/features/CardStack";
import { Button, SegmentedControl, toast } from "@/components/ui";
import { ICON_STROKE } from "@/components/ui/links";
import { profileCard } from "@/lib/profileCard";
import { cardUrl, copyText, shareCard } from "@/lib/share";
import { useStore } from "@/lib/store";

/**
 * Your card (spec 7.7, 5.3). Flip to the QR, tilt, swipe between cards.
 * Below: card switcher, Show QR (the one lime action), Copy link, Share,
 * Add to Wallet (coming soon), and the stat line.
 */
export function CardScreen() {
  const profile = useStore((s) => s.profile);
  const activeCardId = useStore((s) => s.activeCardId);
  const setActiveCard = useStore((s) => s.setActiveCard);
  const shareCount = useStore((s) => s.shareCount);
  const countShare = useStore((s) => s.countShare);
  const [side, setSide] = useState<"front" | "back">("front");

  const cards = profile.cards.slice(0, 3).map((c) => ({
    id: c.id,
    label: c.label,
    person: profileCard(profile, c.id),
  }));
  const activeId = cards.some((c) => c.id === activeCardId) ? activeCardId : cards[0]?.id;

  const secondary =
    "flex h-11 flex-1 items-center justify-center gap-(--space-2) rounded-md bg-line text-label font-medium";

  return (
    <main className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-6)">
      <header className="flex items-center justify-between">
        <h1 className="text-title font-bold">Your card</h1>
        <Link
          href="/card/edit"
          aria-label="Edit card"
          className="flex size-11 items-center justify-center rounded-md text-text-muted"
        >
          <IconPencil size={24} stroke={ICON_STROKE} aria-hidden="true" />
        </Link>
      </header>

      {cards.length > 1 && (
        <SegmentedControl
          label="Which card"
          value={activeId}
          onChange={(id) => {
            setSide("front");
            setActiveCard(id);
          }}
          options={cards.map((c) => ({ value: c.id, label: c.label }))}
          className="w-full"
        />
      )}

      <CardStack
        cards={cards}
        activeId={activeId}
        onActiveChange={setActiveCard}
        side={side}
        onSideChange={setSide}
      />

      <div className="flex flex-col gap-(--space-3)">
        <Button size="lg" onClick={() => setSide(side === "front" ? "back" : "front")}>
          {side === "front" ? "Show QR" : "Show card"}
        </Button>
        <div className="flex gap-(--space-3)">
          <button
            type="button"
            className={secondary}
            onClick={async () => {
              if (await copyText(cardUrl(profile.handle))) toast("Link copied");
            }}
          >
            <IconCopy size={20} stroke={ICON_STROKE} aria-hidden="true" />
            Copy link
          </button>
          <button
            type="button"
            className={secondary}
            onClick={async () => {
              const r = await shareCard(profile.handle, profile.name);
              if (r !== "failed") countShare();
            }}
          >
            <IconShare size={20} stroke={ICON_STROKE} aria-hidden="true" />
            Share
          </button>
          <span className="group relative flex flex-1">
            <button
              type="button"
              disabled
              aria-describedby="wallet-tip"
              className={`${secondary} w-full opacity-50`}
            >
              <IconWallet size={20} stroke={ICON_STROKE} aria-hidden="true" />
              <span className="sr-only">Add to Wallet</span>
              Wallet
            </button>
            <span
              id="wallet-tip"
              role="tooltip"
              className="pointer-events-none absolute -top-(--space-10) right-0 rounded-sm bg-surface-raised px-(--space-2) py-(--space-1) text-caption whitespace-nowrap opacity-0 transition-opacity duration-(--dur-fast) group-hover:opacity-100"
            >
              Coming soon
            </span>
          </span>
        </div>
      </div>
      <p className="text-center text-caption text-text-muted">
        Shared {shareCount} times · 9 people saved you this month
      </p>
    </main>
  );
}
