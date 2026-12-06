"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar, Burst } from "@/components/ui";
import { haptic } from "@/lib/haptics";
import { dur, easeIn, easeOut, spring } from "@/lib/motion";
import { firstName } from "@/lib/names";
import { personById, personLinks } from "@/lib/people";
import { useStore } from "@/lib/store";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { LinkTiles } from "./LinkTiles";

const SIZE = 96;
/** Overlap by 40%: centres sit 60% of a width apart. */
const HALF_GAP = (SIZE * 0.6) / 2;
const LAND_MS = 520;
const WORD_MS = 80;
/** When the overlay hands over to the connection detail screen. */
const SETTLE_MS = 3200;

/**
 * The Venn merge (spec 5.2): full-screen moment when both people have said
 * ohai. Avatars fly in on curved paths and overlap 40%, the overlap flashes,
 * discs burst out, "ohai, Ananya" types in word by word, then their links rise
 * in. Haptic "match". Then it settles into the connection detail screen, with
 * their avatar travelling as a shared element. Tap to skip.
 * Reduced motion: avatars appear overlapping with a fade, no particles, text all at once.
 */
export function VennMerge() {
  const merge = useStore((s) => s.merge);
  return <AnimatePresence>{merge && <Merge key={merge} personId={merge} />}</AnimatePresence>;
}

function Merge({ personId }: { personId: string }) {
  const router = useRouter();
  const closeMerge = useStore((s) => s.closeMerge);
  const profile = useStore((s) => s.profile);
  const { allowTravel, allowDecorative, fade } = useMotionPrefs();
  const person = personById(personId);
  const [landed, setLanded] = useState(!allowTravel);
  const [words, setWords] = useState(allowDecorative ? 0 : 2);
  const done = useRef(false);

  const settle = () => {
    if (done.current) return;
    done.current = true;
    router.push(`/people/${personId}`);
    closeMerge();
  };

  useEffect(() => {
    haptic("match");
    const timers = [
      setTimeout(() => setLanded(true), LAND_MS),
      setTimeout(() => setWords(1), LAND_MS + 100),
      setTimeout(() => setWords(2), LAND_MS + 100 + WORD_MS),
      setTimeout(settle, SETTLE_MS),
    ];
    return () => timers.forEach(clearTimeout);
    // settle is stable for this mount (guarded by a ref)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!person) return null;
  const name = firstName(person.name);
  const shownWords = allowDecorative ? words : 2;
  const centreY = 0;

  const fly = (dir: -1 | 1) =>
    allowTravel
      ? {
          initial: { x: dir * 260, y: 90, opacity: 1 },
          animate: { x: dir * HALF_GAP, y: [90, -50, centreY], opacity: 1 },
          transition: {
            x: spring.bouncy,
            y: { duration: LAND_MS / 1000, ease: easeOut, times: [0, 0.55, 1] },
          },
        }
      : {
          initial: { x: dir * HALF_GAP, opacity: 0 },
          animate: { x: dir * HALF_GAP, opacity: 1 },
          transition: fade,
        };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`You and ${name} are connected`}
      data-testid="venn-merge"
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-surface px-(--space-4)"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: dur.base * 0.7, ease: easeIn } }}
      transition={fade}
      onClick={settle}
    >
      <div className="relative h-[120px] w-full max-w-[358px]">
        <motion.span className="absolute top-3 left-1/2 -ml-12" {...fly(-1)}>
          <Avatar name={profile.name} src={profile.avatarSrc} size={SIZE} tone="self" decorative />
        </motion.span>
        <motion.span className="absolute top-3 left-1/2 -ml-12" {...fly(1)}>
          <Avatar name={person.name} size={SIZE} layoutId={`avatar-${person.id}`} decorative />
        </motion.span>
        {landed && allowDecorative && (
          <>
            <motion.span
              aria-hidden="true"
              className="absolute top-3 left-1/2 h-24 rounded-md bg-on-lime"
              style={{ width: SIZE - HALF_GAP * 2, marginLeft: -(SIZE - HALF_GAP * 2) / 2 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.12, ease: "linear" }}
              data-testid="venn-flash"
            />
            <Burst origin={{ x: 179, y: 60 }} count={14} distance={110} />
          </>
        )}
      </div>

      <h2 className="mt-(--space-8) text-center text-display font-bold" aria-label={`ohai, ${name}`}>
        {["ohai,", name].map((w, i) => (
          <motion.span
            key={w}
            aria-hidden="true"
            className="inline-block"
            initial={false}
            animate={{ opacity: i < shownWords ? 1 : 0, y: i < shownWords || !allowTravel ? 0 : 12 }}
            transition={{ duration: dur.fast, ease: easeOut }}
          >
            {w}
            {i === 0 ? " " : ""}
          </motion.span>
        ))}
      </h2>

      {shownWords >= 2 && (
        <motion.div
          className="mt-(--space-4) flex flex-col items-center gap-(--space-6)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: dur.fast }}
        >
          <p className="text-center text-body text-text-muted">
            You&apos;re connected. Here&apos;s how to reach {name}.
          </p>
          <div onClick={(e) => e.stopPropagation()}>
            <LinkTiles links={personLinks(person)} name={name} className="justify-center" />
          </div>
        </motion.div>
      )}
      <p className="absolute bottom-(--space-8) text-caption text-text-muted">Tap to continue</p>
    </motion.div>
  );
}
