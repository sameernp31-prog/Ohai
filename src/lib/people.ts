import { events, me, people } from "@/mocks/data";
import type { Connection, LinkKey, Me, Person } from "@/mocks/types";

/** The short-link host shown under QR codes. The prototype serves the same pages at /c/[handle]. */
export const SHORT_HOST = "ohai.link";

/** Order links are offered in (onboarding grid, editor, tiles). */
export const LINK_ORDER: LinkKey[] = [
  "linkedin",
  "instagram",
  "whatsapp",
  "x",
  "github",
  "portfolio",
  "email",
  "custom",
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24);

/**
 * Handles for mock people: first name ("ananya"), or first + last when two
 * people share a first name. Deterministic so server and client agree.
 */
const HANDLES: Map<string, string> = (() => {
  const firstCount = new Map<string, number>();
  for (const p of people) {
    const f = slug(p.name.split(" ")[0]);
    firstCount.set(f, (firstCount.get(f) ?? 0) + 1);
  }
  const used = new Set<string>([me.handle]);
  const out = new Map<string, string>();
  for (const p of people) {
    const [first, ...rest] = p.name.split(" ");
    let h = slug(first);
    if ((firstCount.get(h) ?? 0) > 1 || used.has(h)) h = slug(first + rest.join(""));
    let n = 2;
    const base = h;
    while (used.has(h)) h = `${base}${n++}`;
    used.add(h);
    out.set(p.id, h);
  }
  return out;
})();

export const handleFor = (p: Pick<Person, "id">) => HANDLES.get(p.id) ?? p.id;

export function personByHandle(handle: string): Person | undefined {
  return people.find((p) => handleFor(p) === handle);
}

export function personById(id: string): Person | undefined {
  return people.find((p) => p.id === id);
}

export const allHandles = () => [me.handle, ...people.map(handleFor)];

/** A stable fake phone number per handle, for WhatsApp links in the mock data. */
function fakeNumber(handle: string) {
  let h = 0;
  for (const c of handle) h = (h * 31 + c.charCodeAt(0)) % 100000000;
  return `9198${String(h).padStart(8, "0")}`;
}

/** Where a mock person's link points (spec 7.9: links open the app directly). */
export function linkHref(key: LinkKey, handle: string): string {
  switch (key) {
    case "linkedin":
      return `https://linkedin.com/in/${handle}`;
    case "instagram":
      return `https://instagram.com/${handle}`;
    case "whatsapp":
      return `https://wa.me/${fakeNumber(handle)}`;
    case "x":
      return `https://x.com/${handle}`;
    case "github":
      return `https://github.com/${handle}`;
    case "portfolio":
    case "custom":
      return `https://${handle}.example.com`;
    case "email":
      return `mailto:${handle}@example.com`;
  }
}

/** Links someone shows, as [key, href] pairs. */
export function personLinks(p: Person): [LinkKey, string][] {
  const h = handleFor(p);
  return p.links.map((k) => [k, linkHref(k, h)]);
}

/** Links one of my cards shows, as [key, href] pairs, skipping links I haven't filled in. */
export function cardLinks(profile: Pick<Me, "links" | "cards">, cardId?: string): [LinkKey, string][] {
  const card = profile.cards.find((c) => c.id === cardId) ?? profile.cards[0];
  if (!card) return [];
  return card.links.filter((k) => profile.links[k]).map((k) => [k, profile.links[k] as string]);
}

/**
 * Turns what someone typed for a platform into a link: a full URL stays as it
 * is, a bare handle or number becomes that platform's URL.
 */
export function normaliseLink(key: LinkKey, raw: string): string {
  const v = raw.trim();
  if (!v) return "";
  if (/^(https?:|mailto:)/i.test(v)) return v;
  const handle = v.replace(/^@/, "");
  switch (key) {
    case "email":
      return `mailto:${handle}`;
    case "whatsapp":
      return `https://wa.me/${handle.replace(/[^\d]/g, "")}`;
    case "portfolio":
    case "custom":
      return `https://${handle}`;
    default:
      return handle.includes(".") || handle.includes("/") ? `https://${handle}` : linkHref(key, handle);
  }
}

/** The short link for a handle, without the protocol: "ohai.link/sameer". */
export const shortLink = (handle: string) => `${SHORT_HOST}/${handle}`;

/** Makes a handle from a name: "Sameer N" → "sameer". */
export const handleFromName = (name: string) => slug(name.split(" ")[0] || name) || "me";

// ---------------------------------------------------------------------------
// Dates. Everything formats in Asia/Kolkata (the mock data's time zone).

const TZ = "Asia/Kolkata";
const DAY_MS = 86_400_000;

/** Today's date as YYYY-MM-DD in Asia/Kolkata. */
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

const dayNumber = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY_MS);

/** Whole days between a YYYY-MM-DD date and today (negative = in the future). */
export const daysAgo = (iso: string, now = new Date()) => dayNumber(todayISO(now)) - dayNumber(iso);

export function weekday(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export function longDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function relativeDay(iso: string, now = new Date()) {
  const d = daysAgo(iso, now);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 7) return `${d} days ago`;
  return longDate(iso);
}

/** "Met at Design Mixer · Sun" or "Met at Third Wave Café · 2 days ago" (spec 7.8). */
export function metLine(c: Connection, now = new Date()) {
  const when = c.metAt.type === "event" ? weekday(c.date) : relativeDay(c.date, now);
  return `Met at ${c.metAt.label} · ${when}`;
}

export type MetGroup = "This week" | "Earlier this month" | "Older";

export function metGroup(iso: string, now = new Date()): MetGroup {
  const d = daysAgo(iso, now);
  if (d < 7) return "This week";
  if (d < 31) return "Earlier this month";
  return "Older";
}

export const eventById = (id: string) => events.find((e) => e.id === id);
