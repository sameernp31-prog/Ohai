"use client";

import { IconQrcode, IconScan, IconX } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BottomSheet, Button, QRCode, Scanner, toast } from "@/components/ui";
import { ICON_STROKE } from "@/components/ui/links";
import { parseCode, type ScanResult } from "@/lib/codes";
import { dur } from "@/lib/motion";
import { shortLink } from "@/lib/people";
import { useStore } from "@/lib/store";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { events } from "@/mocks/data";

/**
 * Scan (spec 7.5). Full-screen camera with the breathing viewfinder. Detects
 * an ohai card (opens the person sheet), an ohai event code, or any other
 * link ("This isn't an ohai code"). "Show my code" flips the view to your own
 * QR so two people can face each other.
 */
export function ScanScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const openSheet = useStore((s) => s.openSheet);
  const { allowTravel, transition } = useMotionPrefs();
  const [mine, setMine] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ScanResult | null>(null);

  const onResult = (text: string) => {
    const r = parseCode(text, [window.location.host], profile.handle);
    if (r.kind === "card" && r.personId) {
      openSheet({ personId: r.personId, mode: "preview" });
      setAttempt((n) => n + 1);
      return;
    }
    if (r.kind === "card" && r.self) {
      toast("That's your own card");
      setAttempt((n) => n + 1);
      return;
    }
    setResult(r);
  };

  const again = () => {
    setResult(null);
    setAttempt((n) => n + 1);
  };

  const event = result?.kind === "event" ? events.find((e) => e.slug === result.slug) : undefined;

  return (
    <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col px-(--space-4) pt-(--space-4) pb-(--space-6)">
      <header className="flex items-center justify-between">
        <h1 className="text-title font-bold">{mine ? "My code" : "Scan"}</h1>
        <button
          type="button"
          aria-label="Close scanner"
          onClick={() => (window.history.length > 1 ? router.back() : router.push("/card"))}
          className="flex size-11 items-center justify-center rounded-md"
        >
          <IconX size={24} stroke={ICON_STROKE} aria-hidden="true" />
        </button>
      </header>

      <div className="relative mt-(--space-6) flex flex-1 flex-col [perspective:1000px]">
        <AnimatePresence mode="wait" initial={false}>
          {mine ? (
            <motion.div
              key="mine"
              className="flex flex-col items-center gap-(--space-4) rounded-lg bg-surface-raised p-(--space-6)"
              initial={allowTravel ? { rotateY: -90, opacity: 0 } : { opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={allowTravel ? { rotateY: 90, opacity: 0 } : { opacity: 0 }}
              transition={allowTravel ? { duration: dur.base } : transition()}
              data-testid="my-code"
            >
              <QRCode
                value={`https://${shortLink(profile.handle)}`}
                size={260}
                label={`QR code for ${shortLink(profile.handle)}`}
              />
              <p className="text-heading font-medium">{shortLink(profile.handle)}</p>
            </motion.div>
          ) : (
            <motion.div
              key="scan"
              initial={allowTravel ? { rotateY: 90, opacity: 0 } : { opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={allowTravel ? { rotateY: -90, opacity: 0 } : { opacity: 0 }}
              transition={allowTravel ? { duration: dur.base } : transition()}
            >
              {result?.kind === "other" ? (
                <div className="rounded-lg bg-surface-raised p-(--space-6)" data-testid="not-ohai">
                  <p className="text-heading font-medium">This isn&apos;t an ohai code</p>
                  <p className="mt-(--space-2) text-body break-all text-text-muted">{result.text}</p>
                  <div className="mt-(--space-6) flex gap-(--space-3)">
                    {result.url && (
                      <a
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-11 flex-1 items-center justify-center rounded-md bg-line text-label font-medium"
                      >
                        Open link
                      </a>
                    )}
                    <Button variant="secondary" className="flex-1" onClick={again}>
                      Scan again
                    </Button>
                  </div>
                </div>
              ) : (
                <Scanner key={attempt} onResult={onResult} active={!mine} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-(--space-6)">
        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          aria-pressed={mine}
          icon={
            mine ? (
              <IconScan size={20} stroke={ICON_STROKE} aria-hidden="true" />
            ) : (
              <IconQrcode size={20} stroke={ICON_STROKE} aria-hidden="true" />
            )
          }
          onClick={() => setMine((m) => !m)}
        >
          {mine ? "Scan a code" : "Show my code"}
        </Button>
      </div>

      <BottomSheet
        open={Boolean(event)}
        onClose={again}
        title={event?.title ?? "Event"}
        showTitle
        snapPoints={[0.45]}
      >
        {event && (
          <div className="flex flex-col gap-(--space-4)" data-testid="event-code">
            <p className="text-body text-text-muted">
              {event.venue} · {event.going} going
            </p>
            <p className="text-body">
              That&apos;s the venue code. Checking in arrives with events in the next update.
            </p>
            <Button variant="secondary" onClick={again}>
              Scan again
            </Button>
          </div>
        )}
      </BottomSheet>
    </main>
  );
}
