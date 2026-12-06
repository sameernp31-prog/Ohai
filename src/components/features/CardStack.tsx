"use client";

import { animate, motion, useMotionValue, type PanInfo } from "motion/react";
import { useRef } from "react";
import { ConnectCard, type CardPerson } from "@/components/ui";
import { haptic } from "@/lib/haptics";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

export type StackCard = { id: string; label: string; person: CardPerson };

const SWIPE_PX = 90;
const SWIPE_VELOCITY = 500;

/**
 * Swipe between my cards (spec 5.3). The front card follows the finger 1:1 on
 * the x axis and releases with its velocity; past a threshold it moves to the
 * next or previous card. The cards behind sit scaled to 0.94 and offset.
 * Reduced motion: no stack travel, the segmented control still switches.
 */
export function CardStack({
  cards,
  activeId,
  onActiveChange,
  side,
  onSideChange,
}: {
  cards: StackCard[];
  activeId: string;
  onActiveChange: (id: string) => void;
  side: "front" | "back";
  onSideChange: (side: "front" | "back") => void;
}) {
  const { allowTravel, transition } = useMotionPrefs();
  const index = Math.max(
    0,
    cards.findIndex((c) => c.id === activeId),
  );
  const x = useMotionValue(0);
  const dragged = useRef(false);

  const go = (delta: number) => {
    const next = index + delta;
    if (next < 0 || next >= cards.length) return false;
    haptic("select");
    onSideChange("front");
    onActiveChange(cards[next].id);
    return true;
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    let moved = false;
    if (offset.x < -SWIPE_PX || velocity.x < -SWIPE_VELOCITY) moved = go(1);
    else if (offset.x > SWIPE_PX || velocity.x > SWIPE_VELOCITY) moved = go(-1);
    if (!moved) animate(x, 0, { ...transition("snappy"), velocity: velocity.x });
    else x.set(0);
    // Let the click that ends a drag fall through without flipping.
    setTimeout(() => (dragged.current = false), 0);
  };

  const canSwipe = cards.length > 1 && side === "front";

  return (
    <div
      className="relative mx-auto h-[536px] w-[342px] max-w-full"
      data-testid="card-stack"
      data-active={activeId}
    >
      {cards.map((card, i) => {
        const depth = i - index;
        // Cards already swiped past stay hidden; ones ahead stack behind.
        if (depth < 0 || depth > 2) return null;
        const isFront = depth === 0;
        return (
          <motion.div
            key={card.id}
            className="absolute inset-x-0 top-0"
            style={{ zIndex: 10 - depth, x: isFront ? x : 0 }}
            initial={false}
            animate={
              allowTravel
                ? { scale: isFront ? 1 : 0.94 ** depth, y: depth * 16, opacity: depth > 1 ? 0 : 1 }
                : { opacity: isFront ? 1 : 0 }
            }
            transition={transition("gentle")}
            drag={isFront && canSwipe && allowTravel ? "x" : false}
            dragElastic={1}
            dragConstraints={{ left: 0, right: 0 }}
            dragMomentum={false}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={onDragEnd}
            onClickCapture={(e) => {
              if (dragged.current) e.stopPropagation();
            }}
            aria-hidden={!isFront || undefined}
            inert={!isFront || undefined}
            data-card={card.id}
          >
            <ConnectCard
              person={card.person}
              side={isFront ? side : "front"}
              onSideChange={onSideChange}
              orientationTilt={isFront}
              tilt={isFront}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
