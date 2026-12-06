import type { CardPerson } from "@/components/ui";
import type { Profile } from "./store";

/** My profile as one of my cards shows it: only that card's links, and only ones I've filled in. */
export function profileCard(profile: Profile, cardId?: string): CardPerson {
  const card = profile.cards.find((c) => c.id === cardId) ?? profile.cards[0];
  return {
    name: profile.name || "Your name",
    role: profile.role,
    company: profile.company,
    handle: profile.handle,
    intents: profile.intents,
    links: (card?.links ?? []).filter((k) => profile.links[k]),
    avatarSrc: profile.avatarSrc,
  };
}
