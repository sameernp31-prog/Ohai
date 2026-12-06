"use client";

import {
  IconHome,
  IconId,
  IconPlus,
  IconRadar2,
  IconSend,
  IconUser,
  IconUsers,
  IconCalendarEvent,
  IconBroadcast,
  IconChartBar,
} from "@tabler/icons-react";
import { MotionConfig } from "motion/react";
import { useState, type ReactNode } from "react";
import {
  Avatar,
  AvatarStack,
  BottomSheet,
  Burst,
  Button,
  Chip,
  ConnectCard,
  EmptyState,
  EventCard,
  HoldButton,
  ICON_STROKE,
  Input,
  IntentPicker,
  MatchCard,
  QRCode,
  Radar,
  Scanner,
  SegmentedControl,
  StatTile,
  StoryViewer,
  TabBar,
  toast,
  type AvatarSize,
} from "@/components/ui";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { events, me, people, personById } from "@/mocks/data";

const event = events[0];
const matchIds = (event.matches ?? []).map((m) => m.personId);
const radarPeople = [
  ...matchIds.map((id) => personById(id)!),
  ...people.filter((p) => !matchIds.includes(p.id)),
];
const myCard = {
  name: me.name,
  role: me.role,
  company: me.company,
  handle: me.handle,
  intents: me.intents,
  links: me.cards[0].links,
};

/**
 * Every section 9 component with its variants (spec 11.3, Phase 1).
 * The "Simulate reduced motion" switch wraps the gallery in
 * <MotionConfig reducedMotion="always">, the same path the OS setting takes.
 */
export function ComponentGallery() {
  const [simulateReduced, setSimulateReduced] = useState(false);
  return (
    <MotionConfig reducedMotion={simulateReduced ? "always" : "user"}>
      <MotionStatus simulate={simulateReduced} onSimulate={setSimulateReduced} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-(--space-6)">
        <Demos />
      </div>
    </MotionConfig>
  );
}

function MotionStatus({ simulate, onSimulate }: { simulate: boolean; onSimulate: (v: boolean) => void }) {
  const { reduced } = useMotionPrefs();
  return (
    <div className="sticky top-0 z-40 -mx-(--space-4) mb-(--space-6) flex flex-wrap items-center gap-(--space-3) border-b border-line bg-surface px-(--space-4) py-(--space-3)">
      <p className="text-label font-medium" data-testid="motion-state" data-reduced={reduced}>
        Motion: {reduced ? "reduced" : "full"}
      </p>
      <label className="flex min-h-11 items-center gap-(--space-2) text-label">
        <input
          type="checkbox"
          checked={simulate}
          onChange={(e) => onSimulate(e.target.checked)}
          className="size-5 accent-lime"
        />
        Simulate reduced motion
      </label>
      <p className="text-caption text-text-muted">Or turn on Reduce motion in your OS settings.</p>
    </div>
  );
}

function Demo({ name, note, children }: { name: string; note?: string; children: ReactNode }) {
  return (
    <section
      data-testid="demo"
      data-component={name}
      aria-labelledby={`demo-${name}`}
      className="min-w-0 rounded-lg border border-line p-(--space-4)"
    >
      <h3 id={`demo-${name}`} className="text-heading font-medium">
        {name}
      </h3>
      {note && <p className="mt-(--space-1) text-caption text-text-muted">{note}</p>}
      <div className="mt-(--space-4)">{children}</div>
    </section>
  );
}

const Row = ({ children, label }: { children: ReactNode; label?: string }) => (
  <div className="mb-(--space-4) last:mb-0">
    {label && <p className="mb-(--space-2) text-caption text-text-muted">{label}</p>}
    <div className="flex flex-wrap items-center gap-(--space-3)">{children}</div>
  </div>
);

function Demos() {
  const [loading, setLoading] = useState(false);
  const [holdKey, setHoldKey] = useState(0);
  const [filters, setFilters] = useState<string[]>(["All"]);
  const [removable, setRemovable] = useState(["Design systems", "Product design", "Motion"]);
  const [cardSide, setCardSide] = useState<"front" | "back">("front");
  const [matchKey, setMatchKey] = useState(0);
  const [arrivals, setArrivals] = useState(40);
  const [zoom, setZoom] = useState<"everyone" | "matches">("everyone");
  const [selected, setSelected] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [tab, setTab] = useState("home");
  const [orgTab, setOrgTab] = useState("live");
  const [qrValue, setQrValue] = useState("https://ohai.link/sameer");
  const [scannerOn, setScannerOn] = useState(false);
  const [scanned, setScanned] = useState<string | null>(null);
  const [intents, setIntents] = useState<string[]>(["Meeting peers"]);
  const [help, setHelp] = useState<string[]>([]);
  const [storyKey, setStoryKey] = useState(0);
  const [checkedIn, setCheckedIn] = useState(38);
  const [segment, setSegment] = useState<"radar" | "list">("radar");
  const [cardSeg, setCardSeg] = useState<"work" | "personal" | "event">("work");
  const [burst, setBurst] = useState(0);
  const [email, setEmail] = useState("");

  const selectedPerson = selected ? personById(selected) : null;

  return (
    <>
      <Demo
        name="Button"
        note="Press scale 0.96 (spring-snappy). Loading morphs the label into a 3-dot pulse. One primary per screen."
      >
        <Row label="size lg (56)">
          <Button size="lg">Check in</Button>
          <Button size="lg" variant="secondary">
            Share card
          </Button>
          <Button size="lg" variant="ghost">
            Skip
          </Button>
          <Button size="lg" variant="danger">
            Block
          </Button>
        </Row>
        <Row label="size md (44), icon, loading, disabled">
          <Button variant="secondary" icon={<IconSend size={20} stroke={ICON_STROKE} aria-hidden="true" />}>
            Share
          </Button>
          <Button
            variant="secondary"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1600);
            }}
          >
            Save
          </Button>
          <Button variant="secondary" disabled>
            Add to Wallet
          </Button>
        </Row>
      </Demo>

      <Demo name="HoldButton" note="Hold 600ms with a pointer. Keyboard (Enter/Space) sends at once.">
        <div className="max-w-[358px]">
          <HoldButton
            key={holdKey}
            accessibleLabel="Send connect request to Ananya"
            onComplete={() => toast("Request sent to Ananya")}
          />
        </div>
        <Button variant="ghost" className="mt-(--space-2)" onClick={() => setHoldKey((k) => k + 1)}>
          Reset
        </Button>
      </Demo>

      <Demo name="Chip" note="24px pills. Intent = line + lime text. Selected filter = lime fill.">
        <Row label="intent">
          {me.intents.map((i) => (
            <Chip key={i}>{i}</Chip>
          ))}
        </Row>
        <Row label="filter (toggle)">
          {["All", "Matches", "Hiring", "Looking", "Founders", "Investors"].map((f) => (
            <Chip
              key={f}
              tone="filter"
              selected={filters.includes(f)}
              onToggle={(on) => setFilters(on ? [...filters, f] : filters.filter((x) => x !== f))}
            >
              {f}
            </Chip>
          ))}
        </Row>
        <Row label="removable">
          {removable.map((r) => (
            <Chip key={r} removable onRemove={() => setRemovable(removable.filter((x) => x !== r))}>
              {r}
            </Chip>
          ))}
          {removable.length === 0 && (
            <Button
              variant="ghost"
              onClick={() => setRemovable(["Design systems", "Product design", "Motion"])}
            >
              Reset
            </Button>
          )}
        </Row>
      </Demo>

      <Demo name="Avatar" note="Squircle. No photo: violet (self: lime) with on-lime initials.">
        <Row label="sizes">
          {([32, 40, 48, 56, 72, 96, 120] as AvatarSize[]).map((s) => (
            <Avatar key={s} name="Ananya Rao" size={s} />
          ))}
        </Row>
        <Row label="self, ring (match), long name">
          <Avatar name={me.name} size={56} tone="self" />
          <Avatar name="Rahul Menon" size={56} ring />
          <Avatar name="Kabir" size={56} />
        </Row>
      </Demo>

      <Demo name="AvatarStack" note="Overlap −8px, +N bubble in line, staggers in.">
        <Row>
          <AvatarStack people={people.slice(0, 8)} total={42} />
          <AvatarStack people={people.slice(0, 3)} />
          <AvatarStack people={people.slice(0, 6)} max={6} size={40} total={128} />
        </Row>
      </Demo>

      <Demo
        name="ConnectCard"
        note="Tilt follows the pointer (±8°). Tap or Show QR flips it. Reduced motion: no tilt, crossfade."
      >
        <div className="flex flex-wrap gap-(--space-6)">
          <div>
            <ConnectCard person={myCard} side={cardSide} onSideChange={setCardSide} />
            <Button
              className="mt-(--space-3)"
              variant="secondary"
              onClick={() => setCardSide(cardSide === "front" ? "back" : "front")}
            >
              {cardSide === "front" ? "Show QR" : "Show card"}
            </Button>
          </div>
          <div>
            <p className="mb-(--space-2) text-caption text-text-muted">Public page variant: tilt, no flip</p>
            <ConnectCard
              interactive={false}
              tone="person"
              person={{ ...people[0], handle: "ananya", company: people[0].company }}
            />
          </div>
        </div>
      </Demo>

      <Demo
        name="MatchCard"
        note="Tap a face-down card to flip it. The why line types in at 18ms per character."
      >
        <div className="flex flex-wrap gap-(--space-4)" key={matchKey}>
          {(event.matches ?? []).map((m, i) => (
            <MatchCard
              key={m.personId}
              person={personById(m.personId)!}
              reason={m.reason}
              faceDown
              className={["-rotate-6", "", "rotate-6"][i]}
            />
          ))}
        </div>
        <Button variant="ghost" className="mt-(--space-2)" onClick={() => setMatchKey((k) => k + 1)}>
          Reset
        </Button>
        <p className="mt-(--space-4) mb-(--space-2) text-caption text-text-muted">compact (220 x 132)</p>
        <div className="flex gap-(--space-3) overflow-x-auto pb-(--space-2)">
          {(event.matches ?? []).map((m) => (
            <MatchCard key={m.personId} person={personById(m.personId)!} reason={m.reason} compact />
          ))}
        </div>
      </Demo>

      <Demo name="EventCard" note="hero (cover block + CTA slot) and row.">
        <div className="max-w-[358px]">
          <EventCard
            variant="hero"
            event={event}
            attendees={people.slice(0, 4)}
            action={
              <Button size="lg" className="w-full" onClick={() => toast("You're in.")}>
                Check in
              </Button>
            }
            onOpen={() => toast("Open Design Mixer")}
          />
          <EventCard event={events[1]} onOpen={() => toast("Open AI Builders Night")} />
          <EventCard event={event} onOpen={() => toast("Open Design Mixer")} />
        </div>
      </Demo>

      <Demo
        name="Radar"
        note="Rings turn once per 90s, faces stay upright, matches pulse. Pinch (or the control) zooms. Reduced: still, matches get a violet ring."
      >
        <Row>
          <SegmentedControl
            label="Radar zoom"
            options={[
              { value: "everyone", label: "Everyone" },
              { value: "matches", label: "Matches" },
            ]}
            value={zoom}
            onChange={setZoom}
          />
          <Button variant="secondary" onClick={() => setArrivals((n) => Math.min(n + 1, people.length))}>
            Simulate arrival
          </Button>
        </Row>
        <Radar
          size={320}
          me={me}
          people={radarPeople.slice(0, arrivals)}
          matches={matchIds}
          zoom={zoom}
          onZoomChange={setZoom}
          onSelect={(p) => {
            setSelected(p.id);
            setSheetOpen(true);
          }}
        />
        <p className="mt-(--space-2) text-caption text-text-muted">Closer to the middle = better match</p>
      </Demo>

      <Demo
        name="BottomSheet"
        note="Drag the handle: follows the finger, releases with velocity. Backdrop surface @ 60%. Esc closes."
      >
        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
          Open sheet
        </Button>
        <BottomSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          snapPoints={[0.45, 0.7]}
          title={selectedPerson?.name ?? "Person"}
        >
          {(() => {
            const p = selectedPerson ?? personById("u1")!;
            const why = event.matches?.find((m) => m.personId === p.id)?.reason;
            return (
              <div className="flex flex-col gap-(--space-4)">
                <Avatar name={p.name} size={96} />
                <div>
                  <p className="text-title font-bold">{p.name}</p>
                  <p className="text-body text-text-muted">
                    {p.role}
                    {p.company ? ` · ${p.company}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-(--space-2)">
                  {p.intents.map((i) => (
                    <Chip key={i}>{i}</Chip>
                  ))}
                </div>
                {why && <p className="text-body text-violet">{why}</p>}
                <HoldButton accessibleLabel={`Send connect request to ${p.name}`} />
              </div>
            );
          })()}
        </BottomSheet>
      </Demo>

      <Demo
        name="TabBar"
        note="Sliding lime dot (layoutId). Centre action is a raised 56px lime squircle; long press it to open the scanner."
      >
        <div className="max-w-[390px] overflow-hidden rounded-lg">
          <TabBar
            active={tab}
            onChange={setTab}
            onCenterLongPress={() => toast("Scanner opens here")}
            tabs={[
              { id: "home", label: "Home", icon: IconHome },
              { id: "here", label: "Here", icon: IconRadar2 },
              { id: "card", label: "Card", icon: IconId, center: true },
              { id: "people", label: "People", icon: IconUsers },
              { id: "you", label: "You", icon: IconUser },
            ]}
          />
        </div>
        <p className="mt-(--space-4) mb-(--space-2) text-caption text-text-muted">organizer mode</p>
        <div className="max-w-[390px] overflow-hidden rounded-lg">
          <TabBar
            active={orgTab}
            onChange={setOrgTab}
            tabs={[
              { id: "events", label: "Events", icon: IconCalendarEvent },
              { id: "live", label: "Live", icon: IconBroadcast },
              { id: "create", label: "Create", icon: IconPlus, center: true },
              { id: "guests", label: "Guests", icon: IconUsers },
              { id: "reports", label: "Reports", icon: IconChartBar },
            ]}
          />
        </div>
      </Demo>

      <Demo name="Toast" note="Slides down from the top, auto-dismisses after 3s, swipe up to dismiss.">
        <Row>
          <Button variant="secondary" onClick={() => toast("Rahul just checked in")}>
            Show toast
          </Button>
          <Button
            variant="secondary"
            onClick={() => toast("Share link copied", { label: "Undo", onClick: () => {} })}
          >
            With action
          </Button>
        </Row>
      </Demo>

      <Demo
        name="QRCode"
        note="Lime modules on surface-raised, 4-module quiet zone, modules fade in in a spiral."
      >
        <Row>
          <QRCode value={qrValue} size={260} />
          <QRCode value="https://ohai.link/e/design-mixer-dec" size={160} />
        </Row>
        <Button
          variant="ghost"
          onClick={() =>
            setQrValue(qrValue.endsWith("sameer") ? "https://ohai.link/ananya" : "https://ohai.link/sameer")
          }
        >
          Change value
        </Button>
      </Demo>

      <Demo name="Scanner" note="Camera starts on request. If permission is denied it offers a typed link.">
        <div className="max-w-[358px]">
          {scannerOn ? (
            <Scanner
              onResult={(t) => {
                setScanned(t);
                setScannerOn(false);
              }}
            />
          ) : (
            <Button variant="secondary" onClick={() => setScannerOn(true)}>
              Start camera
            </Button>
          )}
          {scanned && (
            <p className="mt-(--space-2) text-caption text-text-muted" role="status">
              Scanned: {scanned}
            </p>
          )}
        </div>
      </Demo>

      <Demo
        name="IntentPicker"
        note="Tap or drag a chip into a slot; tap a slotted chip to send it back. Reduced motion: a plain toggle list."
      >
        <div className="grid max-w-[390px] gap-(--space-6)">
          <IntentPicker
            prompt="What are you here for?"
            options={event.intentOptions ?? []}
            max={2}
            value={intents}
            onChange={setIntents}
          />
          <IntentPicker
            prompt="What can you help with?"
            options={[
              "Product design",
              "Design systems",
              "Portfolio reviews",
              "Hiring",
              "Motion",
              "Research",
            ]}
            max={3}
            value={help}
            onChange={setHelp}
          />
        </div>
      </Demo>

      <Demo
        name="StoryViewer"
        note="Auto-advances every 5s. Tap right/left, hold to pause, arrows and Space on a keyboard."
      >
        <StoryViewer
          key={storyKey}
          className="h-[520px] max-w-[300px]"
          onComplete={() => setStoryKey((k) => k + 1)}
          slides={[
            {
              id: "cover",
              label: "Cover",
              tone: "lime",
              content: (
                <>
                  <p className="text-display font-bold">Your night at Design Mixer</p>
                  <p className="mt-(--space-2) text-body">Sat 13 Dec · Third Wave Coffee</p>
                </>
              ),
            },
            {
              id: "number",
              label: "The number",
              content: (
                <>
                  <p className="text-[160px] leading-none font-bold">5</p>
                  <p className="text-heading font-medium">people met</p>
                </>
              ),
            },
            {
              id: "faces",
              label: "The faces",
              content: (
                <div className="grid grid-cols-3 gap-(--space-3)">
                  {people.slice(0, 5).map((p) => (
                    <Avatar key={p.id} name={p.name} size={72} />
                  ))}
                </div>
              ),
            },
          ]}
        />
      </Demo>

      <Demo name="StatTile" note="Counts up on mount and when the value changes. Organizer only.">
        <div className="grid max-w-[720px] grid-cols-2 gap-(--space-3) sm:grid-cols-4">
          <StatTile label="Checked in" value={checkedIn} suffix="/ 42" delta={6} />
          <StatTile label="Connections" value={64} delta="+18%" />
          <StatTile label="Satisfaction" value={92} delta={-2} />
          <StatTile label="New attendees" value={17} />
        </div>
        <Button
          variant="secondary"
          className="mt-(--space-3)"
          onClick={() => setCheckedIn((n) => Math.min(n + 1, 42))}
        >
          Simulate check-in
        </Button>
      </Demo>

      <Demo
        name="Input"
        note="line fill, radius-sm, the label floats on focus (dur-fast). Focus: 2px lime ring with a surface gap."
      >
        <div className="grid max-w-[358px] gap-(--space-4)">
          <Input label="Name" defaultValue="Sameer" />
          <Input label="Card link" prefix="ohai.link/" hint="Letters and numbers only" />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={email && !email.includes("@") ? "That email needs an @" : undefined}
          />
        </div>
      </Demo>

      <Demo
        name="SegmentedControl"
        note="Sliding surface-raised thumb (layoutId). Arrow keys move between options."
      >
        <Row>
          <SegmentedControl
            label="View"
            options={[
              { value: "radar", label: "Radar" },
              { value: "list", label: "List" },
            ]}
            value={segment}
            onChange={setSegment}
          />
          <SegmentedControl
            label="Card"
            options={[
              { value: "work", label: "Work" },
              { value: "personal", label: "Personal" },
              { value: "event", label: "Event" },
            ]}
            value={cardSeg}
            onChange={setCardSeg}
          />
        </Row>
      </Demo>

      <Demo
        name="EmptyState"
        note="A colour block slides in from the edge and bleeds off it. Never an illustration."
      >
        <div className="grid max-w-[720px] gap-(--space-4) sm:grid-cols-2">
          <EmptyState
            title="No events yet"
            body="Find one near you, or share your card with someone you met today."
            action={
              <>
                <Button>Find events</Button>
                <Button variant="secondary">Share card</Button>
              </>
            }
          />
          <EmptyState
            tone="violet"
            edge="top"
            title="Nobody here yet"
            body="Show your card to the next person you meet."
            action={<Button variant="secondary">Show my card</Button>}
          />
        </div>
      </Demo>

      <Demo name="Burst" note="Discs fly out and fade over dur-slow. Off under reduced motion.">
        <div className="relative flex h-40 max-w-[358px] items-center justify-center rounded-lg bg-surface-raised">
          {burst > 0 && <Burst key={burst} origin={{ x: 179, y: 80 }} count={14} seed={burst} />}
          <Button variant="secondary" onClick={() => setBurst((b) => b + 1)}>
            Burst
          </Button>
        </div>
      </Demo>
    </>
  );
}
