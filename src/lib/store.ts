"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { connections as mockConnections, events, me as mockMe } from "@/mocks/data";
import type { Connection, EventStatus, Me } from "@/mocks/types";
import { personById, todayISO } from "./people";

export type Profile = Me & { avatarSrc?: string };

/** A person sheet opened by a card scan, or by an incoming request. */
export type PersonSheet = { personId: string; mode: "preview" | "incoming" } | null;

type State = {
  /** True once the persisted state has loaded on the client. */
  hydrated: boolean;
  onboarded: boolean;
  profile: Profile;
  activeCardId: string;
  connections: Connection[];
  /** Requests I sent that haven't been accepted yet (person ids). */
  pending: string[];
  /** Requests waiting for me (person ids). */
  incoming: string[];
  /** Dev: the other person accepts my request on their own after a moment. */
  autoAccept: boolean;
  /** Dev: the mock event's status (used from Phase 3). */
  eventStatus: EventStatus;
  shareCount: number;

  // Transient UI (not persisted)
  sheet: PersonSheet;
  /** Person id the Venn merge is playing for. */
  merge: string | null;
  devPanelOpen: boolean;
};

type Actions = {
  updateProfile: (patch: Partial<Profile>) => void;
  completeOnboarding: () => void;
  setActiveCard: (id: string) => void;
  setFollowedUp: (personId: string, followedUp: boolean) => void;
  setNote: (personId: string, note: string) => void;
  openSheet: (sheet: PersonSheet) => void;
  sendRequest: (personId: string) => void;
  /** The other person accepted my request: we're connected, play the merge. */
  acceptPending: (personId: string) => void;
  receiveRequest: (personId: string) => void;
  /** I said ohai back to an incoming request: we're connected, play the merge. */
  acceptIncoming: (personId: string) => void;
  closeMerge: () => void;
  setDevPanel: (open: boolean) => void;
  setAutoAccept: (on: boolean) => void;
  setEventStatus: (s: EventStatus) => void;
  countShare: () => void;
  resetDemo: () => void;
};

const initial = () => ({
  onboarded: false,
  profile: structuredClone(mockMe) as Profile,
  activeCardId: mockMe.cards[0].id,
  connections: structuredClone(mockConnections),
  pending: [] as string[],
  incoming: [] as string[],
  autoAccept: true,
  eventStatus: (events[0]?.status ?? "live") as EventStatus,
  shareCount: 14,
});

/** Where a new connection was made: the live event if there is one, else "Scanned a card". */
function newConnection(personId: string, eventStatus: EventStatus): Connection {
  const live = events[0];
  return {
    personId,
    metAt:
      eventStatus === "live" && live
        ? { type: "event", eventId: live.id, label: live.title }
        : { type: "place", label: "Card scan" },
    date: todayISO(),
    note: "",
    followedUp: false,
  };
}

/**
 * Client state for the prototype (spec 11.1: Zustand). Profile, cards and
 * connections persist in localStorage so a demo survives reloads. Data that
 * would come from a server still comes from the mock API.
 */
export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      hydrated: false,
      ...initial(),
      sheet: null,
      merge: null,
      devPanelOpen: false,

      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      completeOnboarding: () => set({ onboarded: true }),
      setActiveCard: (id) => set({ activeCardId: id }),
      setFollowedUp: (personId, followedUp) =>
        set((s) => ({
          connections: s.connections.map((c) => (c.personId === personId ? { ...c, followedUp } : c)),
        })),
      setNote: (personId, note) =>
        set((s) => ({
          connections: s.connections.map((c) =>
            c.personId === personId ? { ...c, note: note.slice(0, 100) } : c,
          ),
        })),
      openSheet: (sheet) => set({ sheet }),
      sendRequest: (personId) => {
        set((s) => ({ pending: s.pending.includes(personId) ? s.pending : [...s.pending, personId] }));
      },
      acceptPending: (personId) => {
        const s = get();
        if (!s.pending.includes(personId)) return;
        set({
          pending: s.pending.filter((id) => id !== personId),
          connections: connect(s.connections, personId, s.eventStatus),
          sheet: null,
          merge: personId,
        });
      },
      receiveRequest: (personId) =>
        set((s) => ({ incoming: s.incoming.includes(personId) ? s.incoming : [...s.incoming, personId] })),
      acceptIncoming: (personId) => {
        const s = get();
        set({
          incoming: s.incoming.filter((id) => id !== personId),
          pending: s.pending.filter((id) => id !== personId),
          connections: connect(s.connections, personId, s.eventStatus),
          sheet: null,
          merge: personId,
        });
      },
      closeMerge: () => set({ merge: null }),
      setDevPanel: (open) => set({ devPanelOpen: open }),
      setAutoAccept: (on) => set({ autoAccept: on }),
      setEventStatus: (eventStatus) => set({ eventStatus }),
      countShare: () => set((s) => ({ shareCount: s.shareCount + 1 })),
      resetDemo: () => set({ ...initial(), sheet: null, merge: null, devPanelOpen: false }),
    }),
    {
      name: "ohai-demo",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Server renders use the defaults; Providers rehydrates after mount so the first client render matches.
      skipHydration: true,
      partialize: (s) => ({
        onboarded: s.onboarded,
        profile: s.profile,
        activeCardId: s.activeCardId,
        connections: s.connections,
        pending: s.pending,
        incoming: s.incoming,
        autoAccept: s.autoAccept,
        eventStatus: s.eventStatus,
        shareCount: s.shareCount,
      }),
      onRehydrateStorage: () => () => useStore.setState({ hydrated: true }),
    },
  ),
);

function connect(list: Connection[], personId: string, status: EventStatus) {
  if (list.some((c) => c.personId === personId)) return list;
  return [newConnection(personId, status), ...list];
}

/** People I'm not connected to and haven't asked yet, in mock-data order. */
export function strangers(s: Pick<State, "connections" | "pending" | "incoming">, ids: string[]) {
  return ids.filter(
    (id) =>
      personById(id) &&
      !s.connections.some((c) => c.personId === id) &&
      !s.pending.includes(id) &&
      !s.incoming.includes(id),
  );
}
