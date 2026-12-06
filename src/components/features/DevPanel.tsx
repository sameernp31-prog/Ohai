"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BottomSheet, Button, SegmentedControl, toast } from "@/components/ui";
import { firstName } from "@/lib/names";
import { personById } from "@/lib/people";
import { strangers, useStore } from "@/lib/store";
import { people } from "@/mocks/data";
import type { EventStatus } from "@/mocks/types";

const SHAKE = 18; // m/s², roughly a firm shake

/**
 * Hidden demo controls (spec section 10). Press D, or shake the phone.
 * Lets you play every Phase 2 moment without a backend: scan someone's card,
 * have them accept, or receive a request and say ohai back.
 */
export function DevPanel() {
  const router = useRouter();
  const open = useStore((s) => s.devPanelOpen);
  const setDevPanel = useStore((s) => s.setDevPanel);
  const s = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "d" || e.key === "D") setDevPanel(!useStore.getState().devPanelOpen);
    };
    let last = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.acceleration;
      if (!a) return;
      const m = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const now = Date.now();
      if (m > SHAKE && now - last > 1500) {
        last = now;
        setDevPanel(true);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("devicemotion", onMotion);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("devicemotion", onMotion);
    };
  }, [setDevPanel]);

  const ids = people.map((p) => p.id);
  const nextStranger = strangers(s, ids)[0];
  const lastPending = s.pending[s.pending.length - 1];

  const run = (fn: () => void) => {
    setDevPanel(false);
    // Let the panel close before the next sheet opens.
    setTimeout(fn, 250);
  };

  return (
    <BottomSheet
      open={open}
      onClose={() => setDevPanel(false)}
      title="Demo controls"
      showTitle
      snapPoints={[0.8]}
    >
      <div className="flex flex-col gap-(--space-6) pb-(--space-6)" data-testid="dev-panel">
        <section className="flex flex-col gap-(--space-3)">
          <h3 className="text-label font-medium text-text-muted">Connect</h3>
          <Button
            variant="secondary"
            disabled={!nextStranger}
            onClick={() => run(() => s.openSheet({ personId: nextStranger, mode: "preview" }))}
          >
            {nextStranger
              ? `Scan ${firstName(personById(nextStranger)!.name)}'s card`
              : "Everyone's connected"}
          </Button>
          <Button
            variant="secondary"
            disabled={!lastPending}
            onClick={() => run(() => s.acceptPending(lastPending))}
          >
            {lastPending
              ? `${firstName(personById(lastPending)!.name)} accepts my request`
              : "No request waiting"}
          </Button>
          <Button
            variant="secondary"
            disabled={!nextStranger}
            onClick={() =>
              run(() => {
                s.receiveRequest(nextStranger);
                const name = firstName(personById(nextStranger)!.name);
                toast(`${name} wants to say ohai`, {
                  label: "See",
                  onClick: () => useStore.getState().openSheet({ personId: nextStranger, mode: "incoming" }),
                });
              })
            }
          >
            Incoming connect request
          </Button>
          <label className="flex min-h-11 items-center justify-between gap-(--space-3) text-body">
            Auto-accept my requests
            <input
              type="checkbox"
              className="size-5 accent-[var(--lime)]"
              checked={s.autoAccept}
              onChange={(e) => s.setAutoAccept(e.target.checked)}
            />
          </label>
        </section>

        <section className="flex flex-col gap-(--space-3)">
          <h3 className="text-label font-medium text-text-muted">Design Mixer</h3>
          <SegmentedControl<EventStatus>
            label="Event status"
            value={s.eventStatus}
            onChange={s.setEventStatus}
            options={[
              { value: "upcoming", label: "Upcoming" },
              { value: "live", label: "Live" },
              { value: "ended", label: "Ended" },
            ]}
          />
          <p className="text-caption text-text-muted">
            New connections are tagged with the event while it&apos;s live. Arrivals and the recap come with
            events (Phase 3 and 4).
          </p>
        </section>

        <section className="flex flex-col gap-(--space-3)">
          <h3 className="text-label font-medium text-text-muted">Demo</h3>
          <Button
            variant="ghost"
            onClick={() =>
              run(() => {
                s.resetDemo();
                router.push("/onboarding");
              })
            }
          >
            Start over as a new user
          </Button>
        </section>
      </div>
    </BottomSheet>
  );
}
