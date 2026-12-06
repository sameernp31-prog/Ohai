import type { CardPerson } from "@/components/ui";
import { me } from "@/mocks/data";
import type { LinkKey } from "@/mocks/types";
import { cardLinks, handleFor, personByHandle, personLinks } from "./people";

export type PublicCardData = { card: CardPerson; links: [LinkKey, string][]; email?: string };

/**
 * What a public card page shows for a handle (spec 7.10), from the mock data.
 * Mine shows my first card (Work) and its links.
 */
export function publicCard(handle: string): PublicCardData | null {
  if (handle === me.handle) {
    const links = cardLinks(me);
    return {
      card: { ...me, links: links.map(([k]) => k) },
      links,
    };
  }
  const p = personByHandle(handle);
  if (!p) return null;
  return {
    card: {
      name: p.name,
      role: p.role,
      company: p.company,
      handle: handleFor(p),
      intents: p.intents,
      links: p.links,
      avatarSrc: p.avatarSrc,
    },
    links: personLinks(p),
  };
}

/** A vCard 3.0 for "Save contact". */
export function vCard({ card, links }: PublicCardData): string {
  const esc = (s: string) => s.replace(/([,;\\])/g, "\\$1");
  const [first, ...rest] = card.name.split(" ");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(rest.join(" "))};${esc(first)};;;`,
    `FN:${esc(card.name)}`,
    card.company ? `ORG:${esc(card.company)}` : "",
    card.role ? `TITLE:${esc(card.role)}` : "",
    ...links.map(([k, href]) =>
      k === "email"
        ? `EMAIL:${href.replace(/^mailto:/, "")}`
        : k === "whatsapp"
          ? `TEL;TYPE=CELL:+${href.replace(/\D/g, "")}`
          : `URL:${href}`,
    ),
    "END:VCARD",
  ];
  return lines.filter(Boolean).join("\r\n") + "\r\n";
}
