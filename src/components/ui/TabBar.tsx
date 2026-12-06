"use client";

import { LayoutGroup, motion } from "motion/react";
import { useId, useRef, type ComponentType } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { spring } from "@/lib/motion";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { ICON_STROKE } from "./links";

export type Tab = {
  id: string;
  label: string;
  icon: ComponentType<{ size?: number; stroke?: number; "aria-hidden"?: boolean }>;
  /** The raised 56px lime centre action (Card, or Create in organizer mode). */
  center?: boolean;
  disabled?: boolean;
};

export type TabBarProps = {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
  /** Long press on the centre action (opens the scanner from anywhere, spec 6.1). */
  onCenterLongPress?: () => void;
  className?: string;
};

const LONG_PRESS_MS = 500;

/**
 * Bottom tab bar (spec 6.1). 72px plus safe area, surface with a 1px line top
 * border. Active tab: lime icon and a lime dot that slides between tabs.
 */
export function TabBar({ tabs, active, onChange, onCenterLongPress, className }: TabBarProps) {
  const { transition, allowTravel } = useMotionPrefs();
  const group = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);

  return (
    <LayoutGroup id={group}>
      <nav
        aria-label="Main"
        className={cn("border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]", className)}
      >
        <ul className="flex h-[72px] items-stretch">
          {tabs.map((tab) => {
            const isActive = tab.id === active;
            const Icon = tab.icon;
            return (
              <li key={tab.id} className="flex flex-1 justify-center">
                <motion.button
                  type="button"
                  disabled={tab.disabled}
                  aria-current={isActive ? "page" : undefined}
                  whileTap={allowTravel ? { scale: 0.96 } : undefined}
                  transition={spring.snappy}
                  onPointerDown={() => {
                    if (!tab.center || !onCenterLongPress) return;
                    longPressed.current = false;
                    timer.current = setTimeout(() => {
                      longPressed.current = true;
                      haptic("select");
                      onCenterLongPress();
                    }, LONG_PRESS_MS);
                  }}
                  onPointerUp={() => timer.current && clearTimeout(timer.current)}
                  onPointerLeave={() => timer.current && clearTimeout(timer.current)}
                  onContextMenu={(e) => tab.center && e.preventDefault()}
                  onClick={() => {
                    if (longPressed.current) return;
                    haptic("select");
                    onChange(tab.id);
                  }}
                  className={cn(
                    "relative flex min-w-11 flex-col items-center justify-center gap-(--space-1) rounded-md text-caption disabled:opacity-40",
                    isActive ? "text-text" : "text-text-muted",
                  )}
                >
                  {tab.center ? (
                    <span className="-mt-(--space-2) flex size-14 items-center justify-center rounded-md bg-lime text-on-lime">
                      <Icon size={28} stroke={ICON_STROKE} aria-hidden />
                    </span>
                  ) : (
                    <span className={isActive ? "text-lime" : undefined}>
                      <Icon size={24} stroke={ICON_STROKE} aria-hidden />
                    </span>
                  )}
                  <span className={tab.center ? "sr-only" : undefined}>{tab.label}</span>
                  {isActive && !tab.center && (
                    <motion.span
                      layoutId="tab-dot"
                      className="absolute bottom-(--space-1) size-1 rounded-full bg-lime"
                      transition={transition("snappy")}
                      aria-hidden="true"
                    />
                  )}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>
    </LayoutGroup>
  );
}
