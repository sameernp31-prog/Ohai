"use client";

import { IconArrowLeft, IconCheck, IconDots, IconMapPin } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { LinkTiles } from "@/components/features/LinkTiles";
import { Avatar, BottomSheet, Burst, Chip, toast } from "@/components/ui";
import { ICON_STROKE } from "@/components/ui/links";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { firstName } from "@/lib/names";
import { handleFor, longDate, personById, personLinks } from "@/lib/people";
import { copyText } from "@/lib/share";
import { useStore } from "@/lib/store";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

/**
 * Connection detail (spec 7.9). Avatar travels in from the list (shared
 * element), link tiles stagger in, where you met, your note (100 chars), and
 * "Mark as followed up", which morphs into a check with a small disc burst.
 */
export function ConnectionDetail({ id }: { id: string }) {
  const person = personById(id);
  const connection = useStore((s) => s.connections.find((c) => c.personId === id));
  const hydrated = useStore((s) => s.hydrated);
  const setFollowedUp = useStore((s) => s.setFollowedUp);
  const setNote = useStore((s) => s.setNote);
  const { allowTravel, transition } = useMotionPrefs();
  const [menu, setMenu] = useState(false);
  const [burst, setBurst] = useState(0);

  if (!person) return null;
  const name = firstName(person.name);

  const header = (
    <header className="flex items-center justify-between">
      <Link
        href="/people"
        aria-label="Back to people"
        className="-ml-(--space-2) flex size-11 items-center justify-center rounded-md"
      >
        <IconArrowLeft size={24} stroke={ICON_STROKE} aria-hidden="true" />
      </Link>
      <button
        type="button"
        aria-label={`More for ${person.name}`}
        onClick={() => setMenu(true)}
        className="-mr-(--space-2) flex size-11 items-center justify-center rounded-md"
      >
        <IconDots size={24} stroke={ICON_STROKE} aria-hidden="true" />
      </button>
    </header>
  );

  if (!connection) {
    return (
      <main className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-4)">
        {header}
        {hydrated && (
          <p className="text-body text-text-muted">
            You and {name} aren&apos;t connected yet. Scan their card to say ohai.
          </p>
        )}
      </main>
    );
  }

  const done = connection.followedUp;

  return (
    <main
      className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-4)"
      data-testid="connection-detail"
    >
      {header}
      <section className="flex flex-col items-center gap-(--space-3) text-center">
        <Avatar
          name={person.name}
          src={person.avatarSrc}
          size={120}
          layoutId={`avatar-${person.id}`}
          decorative
        />
        <h1 className="text-title font-bold">{person.name}</h1>
        <p className="text-body text-text-muted">
          {person.role}
          {person.company ? ` · ${person.company}` : ""}
        </p>
        <div className="flex flex-wrap justify-center gap-(--space-2)">
          {person.intents.map((i) => (
            <Chip key={i}>{i}</Chip>
          ))}
        </div>
      </section>

      <LinkTiles links={personLinks(person)} name={name} className="justify-center" delay={0.1} />

      <section>
        <h2 className="text-label font-medium text-text-muted">Where you met</h2>
        <p className="mt-(--space-1) flex items-center gap-(--space-2) text-body">
          <IconMapPin size={20} stroke={ICON_STROKE} className="text-text-muted" aria-hidden="true" />
          {connection.metAt.label}, {longDate(connection.date)}
        </p>
      </section>

      <NoteField note={connection.note} onSave={(n) => setNote(id, n)} />

      <div className="flex flex-col gap-(--space-3) pb-(--space-6)">
        <div className="relative">
          <motion.button
            type="button"
            aria-pressed={done}
            onClick={() => {
              if (!done) {
                haptic("success");
                setBurst((b) => b + 1);
              }
              setFollowedUp(id, !done);
            }}
            layout
            transition={transition("bouncy")}
            whileTap={allowTravel ? { scale: 0.96 } : undefined}
            className={cn(
              "relative mx-auto flex h-14 items-center justify-center gap-(--space-2) rounded-md text-label font-medium",
              done ? "w-14 bg-line text-text" : "w-full bg-lime text-on-lime",
            )}
            data-testid="followed-up"
          >
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.span
                  key="done"
                  initial={allowTravel ? { scale: 0 } : { opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={allowTravel ? spring.bouncy : transition()}
                  className="flex"
                >
                  <IconCheck size={24} stroke={ICON_STROKE} aria-hidden="true" />
                  <span className="sr-only">Followed up. Tap to undo</span>
                </motion.span>
              ) : (
                <motion.span key="todo" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  Mark as followed up
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          {burst > 0 && done && (
            <span className="pointer-events-none absolute top-0 left-1/2 size-0">
              <Burst key={burst} origin={{ x: 0, y: 28 }} count={6} distance={48} colors={["var(--lime)"]} />
            </span>
          )}
        </div>
        {done && <p className="text-center text-caption text-text-muted">Followed up</p>}
        <a
          href={`/c/${handleFor(person)}/vcard`}
          className="flex h-11 items-center justify-center rounded-md text-label font-medium"
        >
          Save to phone contacts
        </a>
      </div>

      <BottomSheet
        open={menu}
        onClose={() => setMenu(false)}
        title={person.name}
        showTitle
        snapPoints={[0.4]}
      >
        <div className="flex flex-col">
          <button
            type="button"
            className="flex min-h-14 items-center border-b border-line text-left text-body"
            onClick={async () => {
              setMenu(false);
              if (await copyText(`${window.location.origin}/c/${handleFor(person)}`)) toast("Link copied");
            }}
          >
            Copy {name}&apos;s card link
          </button>
          <button
            type="button"
            className="flex min-h-14 items-center border-b border-line text-left text-body text-danger"
            onClick={() => {
              setMenu(false);
              toast("Block and report arrive with privacy settings");
            }}
          >
            Block
          </button>
          <button
            type="button"
            className="flex min-h-14 items-center text-left text-body text-danger"
            onClick={() => {
              setMenu(false);
              toast("Block and report arrive with privacy settings");
            }}
          >
            Report
          </button>
        </div>
      </BottomSheet>
    </main>
  );
}

function NoteField({ note, onSave }: { note: string; onSave: (n: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note);
  return (
    <section>
      <h2 className="text-label font-medium text-text-muted" id="note-label">
        Your note
      </h2>
      {editing ? (
        <form
          className="mt-(--space-2)"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(draft.trim());
            setEditing(false);
          }}
        >
          <div
            data-focus-ring
            className="rounded-sm bg-line has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-lime"
          >
            <textarea
              aria-labelledby="note-label"
              autoFocus
              maxLength={100}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => {
                onSave(draft.trim());
                setEditing(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              className="block w-full resize-none bg-transparent p-(--space-3) text-body outline-none"
            />
          </div>
          <p className="mt-(--space-1) text-right text-caption text-text-muted">{draft.length}/100</p>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setDraft(note);
            setEditing(true);
          }}
          className="mt-(--space-1) min-h-11 w-full text-left text-body"
        >
          {note ? `“${note}”` : <span className="text-text-muted">Add a note</span>}
        </button>
      )}
    </section>
  );
}
