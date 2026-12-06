/** Shared shapes for the mock data (spec section 10). Shaped so a real API can replace them later. */
export type LinkKey =
  "linkedin" | "instagram" | "whatsapp" | "x" | "github" | "portfolio" | "email" | "custom";

export type Person = {
  id: string;
  name: string;
  role: string;
  company: string;
  intents: string[];
  canHelpWith: string[];
  links: LinkKey[];
  avatarSrc?: string;
};

export type Me = Omit<Person, "links"> & {
  handle: string;
  city: string;
  cards: { id: string; label: string; links: LinkKey[] }[];
  links: Partial<Record<LinkKey, string>>;
};

export type EventStatus = "upcoming" | "live" | "ended";

export type OhaiEvent = {
  id: string;
  slug: string;
  title: string;
  community: string;
  verified?: boolean;
  start: string;
  end?: string;
  venue: string;
  capacity: number;
  going: number;
  visibility?: "public" | "private" | "approval";
  intentOptions?: string[];
  status: EventStatus;
  myRsvp: "going" | "requested" | "waitlist" | null;
  checkedIn?: boolean;
  matches?: { personId: string; reason: string }[];
};

export type Connection = {
  personId: string;
  metAt: { type: "event"; eventId: string; label: string } | { type: "place"; label: string };
  date: string;
  note: string;
  followedUp: boolean;
};
