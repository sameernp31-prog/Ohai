"use client";

import { IconCheck, IconDots, IconSearch } from "@tabler/icons-react";
import { animate, motion, useMotionValue, type PanInfo } from "motion/react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Avatar, BottomSheet, Chip, EmptyState, Input } from "@/components/ui";
import { ICON_STROKE, LINK_META } from "@/components/ui/links";
import { haptic } from "@/lib/haptics";
import { stagger } from "@/lib/motion";
import { metGroup, metLine, personById, personLinks, type MetGroup } from "@/lib/people";
import { useStore } from "@/lib/store";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import type { Connection, LinkKey, Person } from "@/mocks/types";

const FILTERS = ["All", "Events", "Everyday", "Follow up"] as const;
type Filter = (typeof FILTERS)[number];
const GROUPS: MetGroup[] = ["This week", "Earlier this month", "Older"];
const QUICK: LinkKey[] = ["linkedin", "whatsapp"];
const REVEAL = 128;

type Row = { c: Connection; p: Person };

/**
 * People (spec 7.8): everyone you've met, with where and when. Search, filter
 * chips, grouped by when you met. Swipe a row left to mark it followed up,
 * right to reveal quick links. The "⋯" button does the same without a swipe.
 */
export function PeopleScreen() {
  const connections = useStore((s) => s.connections);
  const hydrated = useStore((s) => s.hydrated);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [menu, setMenu] = useState<Row | null>(null);
  const setFollowedUp = useStore((s) => s.setFollowedUp);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return connections
      .map((c) => ({ c, p: personById(c.personId) }))
      .filter((r): r is Row => Boolean(r.p))
      .filter(({ c }) =>
        filter === "Events"
          ? c.metAt.type === "event"
          : filter === "Everyday"
            ? c.metAt.type === "place"
            : filter === "Follow up"
              ? !c.followedUp
              : true,
      )
      .filter(
        ({ c, p }) =>
          !q || [p.name, p.role, p.company, c.metAt.label].some((s) => s.toLowerCase().includes(q)),
      )
      .sort((a, b) => b.c.date.localeCompare(a.c.date));
  }, [connections, query, filter]);

  // Connections live in this browser, and "this week" depends on today: render the list on the client.
  if (!hydrated) return <PeopleSkeleton />;

  if (connections.length === 0) {
    return (
      <main className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-6)">
        <h1 className="text-title font-bold">People</h1>
        <EmptyState
          title="Nobody here yet."
          body="Show your card to the next person you meet."
          action={
            <Link
              href="/card"
              className="inline-flex h-11 items-center rounded-md bg-lime px-(--space-4) text-label font-medium text-on-lime"
            >
              Show my card
            </Link>
          }
        />
      </main>
    );
  }

  let index = 0;
  return (
    <main className="flex flex-col gap-(--space-4) pt-(--space-6)">
      <div className="flex flex-col gap-(--space-4) px-(--space-4)">
        <h1 className="text-title font-bold">People</h1>
        <Input
          label="Search people"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          prefix={
            <IconSearch size={16} stroke={ICON_STROKE} aria-hidden="true" className="mr-(--space-1) inline" />
          }
        />
        <div className="flex flex-wrap gap-(--space-2)" role="group" aria-label="Filter people">
          {FILTERS.map((f) => (
            <Chip key={f} tone="filter" selected={filter === f} onToggle={() => setFilter(f)}>
              {f}
            </Chip>
          ))}
        </div>
      </div>

      {rows.length === 0 && (
        <p className="px-(--space-4) text-body text-text-muted">
          No one matches. Try another search or filter.
        </p>
      )}

      {GROUPS.map((g) => {
        const inGroup = rows.filter((r) => metGroup(r.c.date) === g);
        if (!inGroup.length) return null;
        return (
          <section key={g} aria-labelledby={`group-${g}`}>
            <h2
              id={`group-${g}`}
              className="px-(--space-4) pb-(--space-2) text-label font-medium text-text-muted"
            >
              {g}
            </h2>
            <ul>
              {inGroup.map((r) => (
                <SwipeRow
                  key={r.c.personId}
                  row={r}
                  index={index++}
                  onFollowedUp={() => setFollowedUp(r.c.personId, true)}
                  onMenu={() => setMenu(r)}
                />
              ))}
            </ul>
          </section>
        );
      })}

      <BottomSheet
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
        title={menu ? menu.p.name : "Options"}
        showTitle
        snapPoints={[0.45]}
      >
        {menu && (
          <div className="flex flex-col">
            <button
              type="button"
              className="flex min-h-14 items-center border-b border-line text-left text-body"
              onClick={() => {
                setFollowedUp(menu.c.personId, !menu.c.followedUp);
                setMenu(null);
              }}
            >
              {menu.c.followedUp ? "Mark as not followed up" : "Mark as followed up"}
            </button>
            {quickLinks(menu.p).map(([k, href]) => (
              <a
                key={k}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center border-b border-line text-body"
              >
                Open {LINK_META[k].label}
              </a>
            ))}
            <Link
              href={`/people/${menu.c.personId}`}
              onClick={() => setMenu(null)}
              className="flex min-h-14 items-center text-body"
            >
              See details
            </Link>
          </div>
        )}
      </BottomSheet>
    </main>
  );
}

/** LinkedIn and WhatsApp where they have them, else their first two links. */
function quickLinks(p: Person) {
  const all = personLinks(p);
  const preferred = all.filter(([k]) => QUICK.includes(k));
  return (preferred.length ? preferred : all).slice(0, 2);
}

function SwipeRow({
  row,
  index,
  onFollowedUp,
  onMenu,
}: {
  row: Row;
  index: number;
  onFollowedUp: () => void;
  onMenu: () => void;
}) {
  const { c, p } = row;
  const { allowTravel, transition, fade } = useMotionPrefs();
  const x = useMotionValue(0);
  const ref = useRef<HTMLLIElement>(null);
  const dragged = useRef(false);
  const [open, setOpen] = useState(false);

  const snap = (to: number, velocity = 0) =>
    allowTravel ? animate(x, to, { ...transition("snappy"), velocity }) : x.set(to);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const w = ref.current?.offsetWidth ?? 390;
    const dx = info.offset.x + (open ? REVEAL : 0);
    if (dx < -w * 0.3) {
      if (!c.followedUp) {
        haptic("success");
        onFollowedUp();
      }
      setOpen(false);
      snap(0, info.velocity.x);
    } else if (dx > w * 0.3 || (open && dx > REVEAL / 2)) {
      setOpen(true);
      snap(REVEAL, info.velocity.x);
    } else {
      setOpen(false);
      snap(0, info.velocity.x);
    }
    setTimeout(() => (dragged.current = false), 0);
  };

  const enter =
    index < 8 ? { ...transition("gentle"), ...stagger(index) } : { ...transition("gentle"), ...stagger(7) };

  return (
    <motion.li
      ref={ref}
      className="relative h-[72px] overflow-hidden"
      initial={allowTravel ? { opacity: 0, y: 12 } : { opacity: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={allowTravel ? enter : fade}
      data-testid="person-row"
      data-person={p.id}
      data-followed-up={c.followedUp}
    >
      {/* Revealed by swiping right: quick links */}
      <div
        className="absolute inset-y-0 left-0 flex items-center gap-(--space-2) bg-line px-(--space-3)"
        style={{ width: REVEAL }}
      >
        {quickLinks(p).map(([k, href]) => {
          const { Icon, label } = LINK_META[k];
          return (
            <a
              key={k}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              aria-hidden={!open || undefined}
              aria-label={`${p.name} on ${label}`}
              className="flex size-12 items-center justify-center rounded-md bg-surface-raised"
            >
              <Icon size={24} stroke={ICON_STROKE} aria-hidden="true" />
            </a>
          );
        })}
      </div>
      {/* Revealed by swiping left: followed up */}
      <div
        className="absolute inset-y-0 right-0 flex w-1/2 items-center justify-end gap-(--space-2) bg-surface-raised px-(--space-4) text-label font-medium"
        aria-hidden="true"
      >
        Followed up <IconCheck size={20} stroke={ICON_STROKE} />
      </div>

      <motion.div
        className="relative flex h-full items-center gap-(--space-3) bg-surface pl-(--space-4) pr-(--space-2)"
        style={{ x }}
        drag="x"
        dragDirectionLock
        dragMomentum={false}
        dragElastic={0.2}
        dragConstraints={{ left: -260, right: 220 }}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={onDragEnd}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
          } else if (open) {
            e.preventDefault();
            setOpen(false);
            snap(0);
          }
        }}
      >
        <Link
          href={`/people/${p.id}`}
          className="flex min-w-0 flex-1 items-center gap-(--space-3) self-stretch"
          draggable={false}
        >
          <Avatar name={p.name} size={48} layoutId={`avatar-${p.id}`} decorative />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-heading font-medium">{p.name}</span>
            <span className="block truncate text-caption text-text-muted">{metLine(c)}</span>
          </span>
          {!c.followedUp && (
            <span className="flex items-center" data-testid="follow-up-dot">
              <span className="size-2 rounded-full bg-lime" aria-hidden="true" />
              <span className="sr-only">Follow up</span>
            </span>
          )}
        </Link>
        <button
          type="button"
          aria-label={`More for ${p.name}`}
          onClick={onMenu}
          className="flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted"
        >
          <IconDots size={20} stroke={ICON_STROKE} aria-hidden="true" />
        </button>
      </motion.div>
    </motion.li>
  );
}

function PeopleSkeleton() {
  return (
    <main className="flex flex-col gap-(--space-4) px-(--space-4) pt-(--space-6)" aria-busy="true">
      <h1 className="text-title font-bold">People</h1>
      <div className="h-14 rounded-sm bg-line" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex h-[72px] items-center gap-(--space-3)">
          <span className="size-12 rounded-md bg-line" />
          <span className="flex flex-1 flex-col gap-(--space-2)">
            <span className="h-4 w-2/5 rounded-sm bg-line" />
            <span className="h-3 w-3/5 rounded-sm bg-line" />
          </span>
        </div>
      ))}
    </main>
  );
}
