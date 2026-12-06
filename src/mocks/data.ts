import type { Connection, LinkKey, Me, OhaiEvent, Person } from "./types";

/** Mock data for the whole prototype (spec section 10). */
export const me: Me = {
  id: "u_me",
  handle: "sameer",
  name: "Sameer",
  role: "Senior UX/UI Designer",
  company: "Koru UX Design",
  city: "Bengaluru",
  intents: ["Meeting peers", "Finding clients"],
  canHelpWith: ["Product design", "Design systems"],
  cards: [
    { id: "work", label: "Work", links: ["linkedin", "portfolio", "email"] },
    { id: "personal", label: "Personal", links: ["instagram", "whatsapp"] },
  ],
  links: {
    linkedin: "https://linkedin.com/in/example",
    instagram: "https://instagram.com/example",
    whatsapp: "https://wa.me/910000000000",
    portfolio: "https://example.com",
    email: "mailto:hello@example.com",
  },
};

const named: Person[] = [
  {
    id: "u1",
    name: "Ananya Rao",
    role: "Product designer",
    company: "Swiggy",
    intents: ["Looking for a role"],
    canHelpWith: ["Mobile UX"],
    links: ["linkedin", "instagram"],
  },
  {
    id: "u2",
    name: "Rahul Menon",
    role: "Founder",
    company: "Stackbird",
    intents: ["Hiring designers", "Raising seed"],
    canHelpWith: ["Fundraising"],
    links: ["linkedin", "x"],
  },
  {
    id: "u3",
    name: "Meera Iyer",
    role: "Design lead",
    company: "Razorpay",
    intents: ["Hiring designers"],
    canHelpWith: ["Portfolio reviews"],
    links: ["linkedin", "whatsapp"],
  },
  {
    id: "u4",
    name: "Kabir Shah",
    role: "Angel investor",
    company: "",
    intents: ["Investing"],
    canHelpWith: ["Go-to-market"],
    links: ["linkedin", "x"],
  },
  {
    id: "u5",
    name: "Divya Nair",
    role: "UX researcher",
    company: "Freshworks",
    intents: ["Learning", "Meeting peers"],
    canHelpWith: ["User interviews"],
    links: ["linkedin", "instagram"],
  },
  {
    id: "u6",
    name: "Arjun Patel",
    role: "Frontend engineer",
    company: "CRED",
    intents: ["Finding a cofounder"],
    canHelpWith: ["React", "Motion"],
    links: ["github", "linkedin"],
  },
  {
    id: "u7",
    name: "Sana Qureshi",
    role: "Brand designer",
    company: "Freelance",
    intents: ["Finding clients"],
    canHelpWith: ["Branding"],
    links: ["instagram", "portfolio"],
  },
  {
    id: "u8",
    name: "Vikram Rao",
    role: "PM",
    company: "Zepto",
    intents: ["Hiring designers"],
    canHelpWith: ["Product strategy"],
    links: ["linkedin"],
  },
];

// 34 more generated people so the radar and lists feel full. Deterministic, so
// server and client renders match.
const FIRST = [
  "Aditi",
  "Rohan",
  "Ishaan",
  "Priya",
  "Neha",
  "Karan",
  "Tara",
  "Nikhil",
  "Zoya",
  "Aman",
  "Riya",
  "Dev",
  "Pooja",
  "Siddharth",
  "Anika",
  "Varun",
  "Maya",
];
const LAST = [
  "Kulkarni",
  "Reddy",
  "Gupta",
  "Das",
  "Pillai",
  "Joshi",
  "Khan",
  "Bose",
  "Hegde",
  "Shetty",
  "Malhotra",
];
const ROLES: [string, string][] = [
  ["Product designer", "Meesho"],
  ["Engineering manager", "Flipkart"],
  ["Founder", "Tinkerloop"],
  ["Data scientist", "PhonePe"],
  ["UX writer", "Atlassian"],
  ["Design intern", "Srishti"],
  ["Growth marketer", "Dunzo"],
  ["Mobile engineer", "Groww"],
  ["VC associate", "Blume"],
  ["Illustrator", "Freelance"],
  ["Product manager", "Urban Company"],
  ["Design director", "Ola"],
];
const INTENTS = [
  "Hiring designers",
  "Looking for a role",
  "Finding a cofounder",
  "Raising seed",
  "Investing",
  "Learning",
  "Meeting peers",
  "Finding clients",
];
const HELP = [
  "Hiring",
  "Pitch decks",
  "Figma",
  "Research ops",
  "Career advice",
  "Accessibility",
  "Pricing",
  "Hiring engineers",
];
const LINKS: LinkKey[][] = [
  ["linkedin"],
  ["linkedin", "instagram"],
  ["github", "linkedin"],
  ["instagram", "portfolio"],
  ["linkedin", "whatsapp"],
  ["linkedin", "x"],
];

const generated: Person[] = Array.from({ length: 34 }, (_, i) => {
  const [role, company] = ROLES[(i * 5) % ROLES.length];
  const intents = [INTENTS[(i * 3) % INTENTS.length]];
  if (i % 3 === 0) intents.push(INTENTS[(i * 3 + 5) % INTENTS.length]);
  return {
    id: `u${i + 9}`,
    name: `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`,
    role,
    company,
    intents,
    canHelpWith: [HELP[i % HELP.length]],
    links: LINKS[i % LINKS.length],
  };
});

export const people: Person[] = [...named, ...generated];

export const events: OhaiEvent[] = [
  {
    id: "e1",
    slug: "design-mixer-dec",
    title: "Design Mixer",
    community: "Bengaluru Design Club",
    verified: true,
    start: "2026-12-13T19:00:00+05:30",
    end: "2026-12-13T22:00:00+05:30",
    venue: "Third Wave Coffee, Indiranagar",
    capacity: 50,
    going: 42,
    visibility: "public",
    intentOptions: [
      "Hiring designers",
      "Looking for a role",
      "Finding a cofounder",
      "Raising seed",
      "Investing",
      "Learning",
      "Meeting peers",
      "Finding clients",
    ],
    status: "live",
    myRsvp: "going",
    checkedIn: false,
    matches: [
      { personId: "u2", reason: "Rahul is hiring designers, and you've built design systems at scale." },
      {
        personId: "u3",
        reason: "You both care about design systems. Meera leads a team you could learn from.",
      },
      { personId: "u7", reason: "You're both looking for clients. Swap referrals." },
    ],
  },
  {
    id: "e2",
    slug: "ai-builders-jan",
    title: "AI Builders Night",
    community: "Blr AI Club",
    start: "2027-01-10T18:30:00+05:30",
    venue: "91springboard, Koramangala",
    going: 128,
    capacity: 150,
    status: "upcoming",
    myRsvp: null,
  },
];

export const connections: Connection[] = [
  {
    personId: "u1",
    metAt: { type: "event", eventId: "e1", label: "Design Mixer" },
    date: "2026-12-13",
    note: "Talk about the hiring tool",
    followedUp: false,
  },
  {
    personId: "u5",
    metAt: { type: "place", label: "Third Wave Café" },
    date: "2026-12-04",
    note: "",
    followedUp: true,
  },
];

export const personById = (id: string) => people.find((p) => p.id === id);
