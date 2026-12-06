"use client";

import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowUp,
  IconGripVertical,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import { AnimatePresence, motion, Reorder, useDragControls } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ConnectCard, Input, IntentPicker, SegmentedControl } from "@/components/ui";
import { ICON_STROKE, LINK_META } from "@/components/ui/links";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { dur } from "@/lib/motion";
import { LINK_ORDER, normaliseLink } from "@/lib/people";
import { profileCard } from "@/lib/profileCard";
import { useStore, type Profile } from "@/lib/store";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { events } from "@/mocks/data";
import type { LinkKey } from "@/mocks/types";

const INTENTS = events[0]?.intentOptions ?? [];

/**
 * Card editor (spec 7.7): live preview at 0.6 scale, then Basics, Links (drag
 * to reorder with a lift), Intent chips, and which links each card shows.
 * Every change updates the preview with a quick crossfade.
 */
export function CardEditor() {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const activeCardId = useStore((s) => s.activeCardId);
  const setActiveCard = useStore((s) => s.setActiveCard);
  const card = profile.cards.find((c) => c.id === activeCardId) ?? profile.cards[0];
  const preview = profileCard(profile, card?.id);
  const order = (Object.keys(profile.links) as LinkKey[]).filter((k) => profile.links[k]);
  const missing = LINK_ORDER.filter((k) => !profile.links[k]);
  const [adding, setAdding] = useState<LinkKey | null>(null);

  const setOrder = (next: LinkKey[]) => {
    const links: Profile["links"] = {};
    for (const k of next) links[k] = profile.links[k];
    const rank = (k: LinkKey) => next.indexOf(k);
    const cards = profile.cards.map((c) => ({ ...c, links: [...c.links].sort((a, b) => rank(a) - rank(b)) }));
    updateProfile({ links, cards });
  };

  const setLink = (key: LinkKey, raw: string) => {
    const href = normaliseLink(key, raw);
    if (!href) return removeLink(key);
    const isNew = !profile.links[key];
    updateProfile({
      links: { ...profile.links, [key]: href },
      // A new link shows on the card you're editing.
      cards: isNew
        ? profile.cards.map((c) => (c.id === card?.id ? { ...c, links: [...c.links, key] } : c))
        : profile.cards,
    });
  };

  const removeLink = (key: LinkKey) => {
    const links = { ...profile.links };
    delete links[key];
    updateProfile({
      links,
      cards: profile.cards.map((c) => ({ ...c, links: c.links.filter((k) => k !== key) })),
    });
  };

  const toggleOnCard = (cardId: string, key: LinkKey, on: boolean) => {
    haptic("select");
    updateProfile({
      cards: profile.cards.map((c) =>
        c.id !== cardId
          ? c
          : {
              ...c,
              links: on
                ? order.filter((k) => k === key || c.links.includes(k))
                : c.links.filter((k) => k !== key),
            },
      ),
    });
  };

  return (
    <main className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-4)">
      <header className="flex items-center gap-(--space-2)">
        <Link
          href="/card"
          aria-label="Back to your card"
          className="-ml-(--space-2) flex size-11 items-center justify-center rounded-md"
        >
          <IconArrowLeft size={24} stroke={ICON_STROKE} aria-hidden="true" />
        </Link>
        <h1 className="text-title font-bold">Edit card</h1>
      </header>

      {profile.cards.length > 1 && (
        <SegmentedControl
          label="Card to edit"
          value={card.id}
          onChange={setActiveCard}
          options={profile.cards.map((c) => ({ value: c.id, label: c.label }))}
          className="w-full"
        />
      )}

      <Preview person={preview} />

      <Section title="Basics">
        <Input label="Name" value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} />
        <Input label="Role" value={profile.role} onChange={(e) => updateProfile({ role: e.target.value })} />
        <Input
          label="Company"
          value={profile.company}
          onChange={(e) => updateProfile({ company: e.target.value })}
        />
      </Section>

      <Section title="Links" hint="Drag to reorder. Cards show links in this order.">
        <Reorder.Group axis="y" values={order} onReorder={setOrder} className="flex flex-col gap-(--space-2)">
          {order.map((key, i) => (
            <LinkRow
              key={key}
              linkKey={key}
              value={profile.links[key] ?? ""}
              onSave={(v) => setLink(key, v)}
              onRemove={() => removeLink(key)}
              onMove={(d) => {
                const next = [...order];
                const j = i + d;
                if (j < 0 || j >= next.length) return;
                [next[i], next[j]] = [next[j], next[i]];
                setOrder(next);
              }}
              first={i === 0}
              last={i === order.length - 1}
            />
          ))}
        </Reorder.Group>
        {adding ? (
          <AddLink
            linkKey={adding}
            onDone={(v) => {
              if (v) setLink(adding, v);
              setAdding(null);
            }}
          />
        ) : (
          missing.length > 0 && (
            <div className="flex flex-wrap gap-(--space-2)">
              {missing.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAdding(k)}
                  className="inline-flex h-11 items-center gap-(--space-1) rounded-md bg-line px-(--space-3) text-label font-medium"
                >
                  <IconPlus size={16} stroke={ICON_STROKE} aria-hidden="true" />
                  {LINK_META[k].label}
                </button>
              ))}
            </div>
          )
        )}
      </Section>

      <Section title="Intent chips">
        <IntentPicker
          prompt="What are you here for?"
          options={INTENTS}
          max={2}
          value={profile.intents}
          onChange={(intents) => updateProfile({ intents })}
        />
      </Section>

      <Section title="Which links each card shows">
        {profile.cards.map((c) => (
          <fieldset key={c.id} className="rounded-lg bg-surface-raised p-(--space-4)">
            <legend className="sr-only">{c.label} card</legend>
            <p className="mb-(--space-2) text-heading font-medium" aria-hidden="true">
              {c.label}
            </p>
            {order.length === 0 && <p className="text-body text-text-muted">Add a link first.</p>}
            {order.map((k) => {
              const on = c.links.includes(k);
              return (
                <label
                  key={k}
                  className="flex min-h-11 items-center justify-between gap-(--space-3) text-body"
                >
                  {LINK_META[k].label}
                  <Switch checked={on} onChange={(v) => toggleOnCard(c.id, k, v)} />
                </label>
              );
            })}
          </fieldset>
        ))}
      </Section>
    </main>
  );
}

function Preview({ person }: { person: ReturnType<typeof profileCard> }) {
  const key = JSON.stringify(person);
  return (
    <div className="mx-auto h-[312px] w-[206px]" aria-label="Card preview" role="group">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={key}
          className="w-[342px] origin-top-left scale-[0.6]"
          initial={{ opacity: 0.4 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: dur.fast, ease: "linear" }}
          inert
        >
          <ConnectCard person={person} interactive={false} tilt={false} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-(--space-3)">
      <div>
        <h2 className="text-heading font-medium">{title}</h2>
        {hint && <p className="text-caption text-text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function LinkRow({
  linkKey,
  value,
  onSave,
  onRemove,
  onMove,
  first,
  last,
}: {
  linkKey: LinkKey;
  value: string;
  onSave: (v: string) => void;
  onRemove: () => void;
  onMove: (delta: number) => void;
  first: boolean;
  last: boolean;
}) {
  const controls = useDragControls();
  const { allowTravel } = useMotionPrefs();
  const [draft, setDraft] = useState(value);
  const [dragging, setDragging] = useState(false);
  const { Icon, label } = LINK_META[linkKey];
  return (
    <Reorder.Item
      value={linkKey}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      whileDrag={allowTravel ? { scale: 1.03 } : undefined}
      className={cn(
        "relative flex items-center gap-(--space-2) rounded-md border bg-surface-raised p-(--space-2)",
        dragging ? "z-10 border-line" : "border-transparent",
      )}
      data-testid="link-row"
      data-link={linkKey}
    >
      <span
        onPointerDown={(e) => controls.start(e)}
        className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center text-text-muted"
        aria-hidden="true"
      >
        <IconGripVertical size={20} stroke={ICON_STROKE} />
      </span>
      <Icon size={24} stroke={ICON_STROKE} className="shrink-0 text-text-muted" aria-hidden="true" />
      <Input
        label={label}
        value={draft}
        className="min-w-0 flex-1"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== value) onSave(draft);
        }}
      />
      <div className="flex flex-col">
        <button
          type="button"
          aria-label={`Move ${label} up`}
          disabled={first}
          onClick={() => onMove(-1)}
          className="flex size-6 items-center justify-center rounded-sm text-text-muted disabled:opacity-30"
        >
          <IconArrowUp size={16} stroke={ICON_STROKE} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`Move ${label} down`}
          disabled={last}
          onClick={() => onMove(1)}
          className="flex size-6 items-center justify-center rounded-sm text-text-muted disabled:opacity-30"
        >
          <IconArrowDown size={16} stroke={ICON_STROKE} aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
        className="flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted"
      >
        <IconTrash size={20} stroke={ICON_STROKE} aria-hidden="true" />
      </button>
    </Reorder.Item>
  );
}

function AddLink({ linkKey, onDone }: { linkKey: LinkKey; onDone: (v: string) => void }) {
  const [v, setV] = useState("");
  const { label } = LINK_META[linkKey];
  return (
    <form
      className="flex items-center gap-(--space-2)"
      onSubmit={(e) => {
        e.preventDefault();
        onDone(v);
      }}
    >
      <Input label={label} value={v} autoFocus className="flex-1" onChange={(e) => setV(e.target.value)} />
      <button type="submit" className="h-14 rounded-md bg-line px-(--space-4) text-label font-medium">
        {v.trim() ? "Add" : "Cancel"}
      </button>
    </form>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  const { transition } = useMotionPrefs();
  return (
    <span className="relative inline-flex">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        className={cn(
          "flex h-7 w-12 items-center rounded-full p-(--space-1) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime",
          checked ? "justify-end bg-text" : "justify-start bg-line",
        )}
      >
        <motion.span
          layout
          transition={transition("snappy")}
          className={cn("size-5 rounded-full", checked ? "bg-surface" : "bg-text-muted")}
        />
      </span>
    </span>
  );
}
