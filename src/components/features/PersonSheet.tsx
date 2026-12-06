"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Avatar, BottomSheet, Chip, HoldButton } from "@/components/ui";
import { firstName } from "@/lib/names";
import { handleFor, personById } from "@/lib/people";
import { useStore } from "@/lib/store";

const AUTO_ACCEPT_MS = 1400;

/**
 * The person preview sheet (spec 7.5): opens after scanning someone's card,
 * or from an incoming connect request. "Hold to say ohai" sends the request
 * (5.1). Once both sides have said ohai, the Venn merge plays (5.2).
 */
export function PersonSheet() {
  const sheet = useStore((s) => s.sheet);
  const openSheet = useStore((s) => s.openSheet);
  const pending = useStore((s) => s.pending);
  const connections = useStore((s) => s.connections);
  const sendRequest = useStore((s) => s.sendRequest);
  const acceptIncoming = useStore((s) => s.acceptIncoming);
  const person = sheet ? personById(sheet.personId) : undefined;

  const isPending = person ? pending.includes(person.id) : false;
  const isConnected = person ? connections.some((c) => c.personId === person.id) : false;

  return (
    <BottomSheet open={Boolean(person)} onClose={() => openSheet(null)} title={person?.name ?? "Person"}>
      {person && sheet && (
        <div className="flex flex-col items-start gap-(--space-4) pb-(--space-4)" data-testid="person-sheet">
          <Avatar name={person.name} size={96} decorative />
          <div>
            <p className="text-title font-bold" aria-hidden="true">
              {person.name}
            </p>
            <p className="text-body text-text-muted">
              {person.role}
              {person.company ? ` · ${person.company}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-(--space-2)">
            {person.intents.map((i) => (
              <Chip key={i}>{i}</Chip>
            ))}
          </div>
          {sheet.mode === "incoming" && (
            <p className="text-body">{firstName(person.name)} wants to say ohai.</p>
          )}
          <div className="mt-auto flex w-full flex-col gap-(--space-3) pt-(--space-4)">
            {isConnected ? (
              <Link
                href={`/people/${person.id}`}
                onClick={() => openSheet(null)}
                className="flex h-14 items-center justify-center rounded-md bg-line text-label font-medium"
              >
                You&apos;re connected. Open
              </Link>
            ) : (
              <>
                <HoldButton
                  key={`${person.id}-${sheet.mode}`}
                  label={sheet.mode === "incoming" ? "Hold to say ohai back" : "Hold to say ohai"}
                  accessibleLabel={
                    sheet.mode === "incoming"
                      ? `Accept connect request from ${firstName(person.name)}`
                      : `Send connect request to ${firstName(person.name)}`
                  }
                  onComplete={() =>
                    sheet.mode === "incoming" ? acceptIncoming(person.id) : sendRequest(person.id)
                  }
                />
                <AutoAccept personId={person.id} active={sheet.mode === "preview" && isPending} />
                {isPending && sheet.mode === "preview" && (
                  <p className="text-caption text-text-muted" role="status">
                    Sent. You&apos;ll both see each other&apos;s links once {firstName(person.name)} says ohai
                    back.
                  </p>
                )}
              </>
            )}
            <a
              href={`/c/${handleFor(person)}/vcard`}
              download
              className="flex h-14 items-center justify-center rounded-md bg-line text-label font-medium"
            >
              Save contact
            </a>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

/** Demo stand-in for the other phone: with auto-accept on, they say ohai back after a moment. */
function AutoAccept({ personId, active }: { personId: string; active: boolean }) {
  const autoAccept = useStore((s) => s.autoAccept);
  const acceptPending = useStore((s) => s.acceptPending);
  useEffect(() => {
    if (!active || !autoAccept) return;
    const t = setTimeout(() => acceptPending(personId), AUTO_ACCEPT_MS);
    return () => clearTimeout(t);
  }, [active, autoAccept, personId, acceptPending]);
  return null;
}
