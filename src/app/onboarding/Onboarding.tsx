"use client";

import { IconCheck, IconPhoto } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Avatar, BottomSheet, Button, ConnectCard, Input, IntentPicker } from "@/components/ui";
import { ICON_STROKE, LINK_META } from "@/components/ui/links";
import { APP_NAME } from "@/lib/brand";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { dur, easeIn, easeOut } from "@/lib/motion";
import { handleFromName, LINK_ORDER, normaliseLink } from "@/lib/people";
import { profileCard } from "@/lib/profileCard";
import { shareCard } from "@/lib/share";
import { useStore } from "@/lib/store";
import { useMotionPrefs } from "@/lib/useMotionPrefs";
import { events, me } from "@/mocks/data";
import type { LinkKey } from "@/mocks/types";

const STEPS = 4;
const INTENTS = events[0]?.intentOptions ?? [];

/**
 * Onboarding (spec 7.1): open the app → shareable card in under 60 seconds.
 * 1 welcome, 2 you, 3 your links, 4 your card is ready.
 */
export function Onboarding() {
  const router = useRouter();
  const { allowTravel, fade, transition } = useMotionPrefs();
  const updateProfile = useStore((s) => s.updateProfile);
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const profile = useStore((s) => s.profile);
  const [step, setStep] = useState(0);
  const [dirn, setDirn] = useState(1);

  const go = (to: number) => {
    setDirn(to > step ? 1 : -1);
    setStep(to);
  };

  const start = (google: boolean) => {
    // Google prefills name, role and company; email starts blank. Both start a fresh card.
    updateProfile({
      name: google ? me.name : "",
      role: google ? me.role : "",
      company: google ? me.company : "",
      handle: google ? me.handle : "",
      intents: [],
      avatarSrc: undefined,
      links: {},
      cards: [
        { id: "work", label: "Work", links: [] },
        { id: "personal", label: "Personal", links: [] },
      ],
    });
    go(1);
  };

  const enter = allowTravel ? { x: `${dirn * 40}%`, opacity: 0 } : { opacity: 0 };
  const exit = allowTravel
    ? { x: `${dirn * -40}%`, opacity: 0, transition: { duration: dur.base * 0.7, ease: easeIn } }
    : { opacity: 0, transition: fade };

  return (
    <main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col overflow-x-hidden">
      {step > 0 && (
        <div
          className="flex gap-(--space-1) px-(--space-4) pt-(--space-4)"
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={STEPS}
          aria-valuenow={step + 1}
        >
          {Array.from({ length: STEPS }, (_, i) => (
            <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <motion.span
                className="block h-full origin-left bg-lime"
                initial={false}
                animate={{ scaleX: i <= step ? 1 : 0 }}
                transition={{ duration: dur.base, ease: easeOut }}
              />
            </span>
          ))}
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          className="flex flex-1 flex-col"
          initial={enter}
          animate={{ x: 0, opacity: 1 }}
          exit={exit}
          transition={transition("gentle")}
        >
          {step === 0 && <Welcome onGoogle={() => start(true)} onEmail={() => start(false)} />}
          {step === 1 && <AboutYou onNext={() => go(2)} />}
          {step === 2 && <YourLinks onNext={() => go(3)} />}
          {step === 3 && (
            <Ready
              onShare={async () => {
                completeOnboarding();
                const r = await shareCard(profile.handle, profile.name);
                if (r !== "failed") useStore.getState().countShare();
              }}
              onEvents={() => {
                completeOnboarding();
                router.push("/home");
              }}
              onOpenCard={() => {
                completeOnboarding();
                router.push("/card");
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function Welcome({ onGoogle, onEmail }: { onGoogle: () => void; onEmail: () => void }) {
  const { allowDecorative } = useMotionPrefs();
  const drift = (dir: -1 | 1) =>
    allowDecorative
      ? {
          animate: { x: [0, dir * 14, 0] },
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const },
        }
      : {};
  return (
    <div className="flex flex-1 flex-col">
      <div className="relative h-[300px] overflow-hidden">
        <div className="absolute -top-(--space-16) right-0 left-0 h-[300px] rounded-b-lg bg-violet" />
        <svg
          viewBox="0 0 200 120"
          className="absolute top-(--space-16) left-1/2 w-[220px] -translate-x-1/2"
          aria-hidden="true"
          data-testid="welcome-venn"
        >
          <motion.circle
            cx="78"
            cy="60"
            r="44"
            fill="none"
            stroke="var(--on-lime)"
            strokeWidth="5"
            {...drift(-1)}
          />
          <motion.circle
            cx="122"
            cy="60"
            r="44"
            fill="none"
            stroke="var(--on-lime)"
            strokeWidth="5"
            {...drift(1)}
          />
        </svg>
      </div>
      <div className="flex flex-1 flex-col px-(--space-4) pb-(--space-6)">
        <h1 className="text-display font-bold">{APP_NAME}</h1>
        <p className="mt-(--space-2) text-title font-bold">Say hi to the right people, anywhere.</p>
        <div className="mt-auto flex flex-col gap-(--space-3) pt-(--space-8)">
          <Button size="lg" onClick={onGoogle}>
            Continue with Google
          </Button>
          <Button size="lg" variant="secondary" onClick={onEmail}>
            Continue with email
          </Button>
          <p className="text-caption text-text-muted">
            By continuing you agree to the Terms and Privacy Policy. This prototype stores everything in your
            browser.
          </p>
        </div>
      </div>
    </div>
  );
}

function AboutYou({ onNext }: { onNext: () => void }) {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const [photo, setPhoto] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const file = useRef<HTMLInputElement>(null);
  const ready = profile.name.trim().length > 0;

  return (
    <form
      className="flex flex-1 flex-col gap-(--space-4) px-(--space-4) pt-(--space-6) pb-(--space-6)"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        updateProfile({ handle: profile.handle || handleFromName(profile.name) });
        onNext();
      }}
    >
      <h1 className="text-title font-bold">You</h1>
      <div className="flex items-center gap-(--space-4)">
        <Avatar name={profile.name || "?"} src={profile.avatarSrc} size={72} tone="self" decorative />
        <Button
          variant="secondary"
          icon={<IconPhoto size={20} stroke={ICON_STROKE} aria-hidden="true" />}
          onClick={() => file.current?.click()}
        >
          {profile.avatarSrc ? "Change photo" : "Add a photo"}
        </Button>
        <input
          ref={file}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setZoom(1);
            setPhoto(URL.createObjectURL(f));
            e.target.value = "";
          }}
        />
      </div>
      <Input
        label="Name"
        value={profile.name}
        autoComplete="name"
        required
        onChange={(e) => updateProfile({ name: e.target.value, handle: handleFromName(e.target.value) })}
      />
      <Input
        label="Role"
        value={profile.role}
        autoComplete="organization-title"
        onChange={(e) => updateProfile({ role: e.target.value })}
      />
      <Input
        label="Company"
        value={profile.company}
        autoComplete="organization"
        onChange={(e) => updateProfile({ company: e.target.value })}
      />
      <IntentPicker
        prompt="What are you here for?"
        options={INTENTS}
        max={2}
        value={profile.intents}
        onChange={(intents) => updateProfile({ intents })}
        className="mt-(--space-2)"
      />
      <div className="mt-auto pt-(--space-4)">
        <Button type="submit" size="lg" className="w-full" disabled={!ready}>
          Continue
        </Button>
      </div>

      <BottomSheet open={Boolean(photo)} onClose={() => setPhoto(null)} title="Crop your photo" showTitle>
        {photo && (
          <div className="flex flex-col items-center gap-(--space-6)">
            <div
              className="relative size-60 overflow-hidden rounded-[30%] bg-line"
              data-testid="crop-preview"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt="Your photo, cropped to a squircle"
                className="size-full object-cover"
                style={{ transform: `scale(${zoom})` }}
              />
            </div>
            <label className="flex w-full flex-col gap-(--space-2) text-label">
              Zoom
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="accent-[var(--lime)]"
              />
            </label>
            <Button
              size="lg"
              className="w-full"
              onClick={async () => {
                updateProfile({ avatarSrc: await cropToDataUrl(photo, zoom) });
                URL.revokeObjectURL(photo);
                setPhoto(null);
              }}
            >
              Use photo
            </Button>
          </div>
        )}
      </BottomSheet>
    </form>
  );
}

/** Crops the centre square at the chosen zoom to a 240px JPEG (avatars render at 2x, max 120). */
async function cropToDataUrl(src: string, zoom: number): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const side = Math.min(img.naturalWidth, img.naturalHeight) / zoom;
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 240;
  canvas.getContext("2d")!.drawImage(img, sx, sy, side, side, 0, 0, 240, 240);
  return canvas.toDataURL("image/jpeg", 0.85);
}

const PLACEHOLDER: Record<LinkKey, string> = {
  linkedin: "Profile URL or handle",
  instagram: "@handle",
  whatsapp: "Phone number with country code",
  x: "@handle",
  github: "Username",
  portfolio: "yoursite.com",
  email: "you@example.com",
  custom: "Any link",
};

function YourLinks({ onNext }: { onNext: () => void }) {
  const profile = useStore((s) => s.profile);
  const updateProfile = useStore((s) => s.updateProfile);
  const { transition } = useMotionPrefs();
  const [open, setOpen] = useState<LinkKey | null>(null);
  const [draft, setDraft] = useState("");

  const save = (key: LinkKey) => {
    const href = normaliseLink(key, draft);
    const links = { ...profile.links };
    if (href) links[key] = href;
    else delete links[key];
    // New links go on the Work card, except Instagram and WhatsApp which feel personal (spec 10).
    const personal = key === "instagram" || key === "whatsapp";
    const cards = profile.cards.map((c) => {
      const has = c.links.includes(key);
      const wants = Boolean(href) && (c.id === (personal ? "personal" : "work") || has);
      if (wants && !has) return { ...c, links: [...c.links, key] };
      if (!href && has) return { ...c, links: c.links.filter((k) => k !== key) };
      return c;
    });
    if (href) haptic("select");
    updateProfile({ links, cards });
    setOpen(null);
  };

  return (
    <div className="flex flex-1 flex-col px-(--space-4) pt-(--space-6) pb-(--space-6)">
      <h1 className="text-title font-bold">Your links</h1>
      <p className="mt-(--space-2) text-body text-text-muted">
        Add the apps you actually use. You choose who sees what later.
      </p>
      <motion.ul layout className="mt-(--space-6) grid grid-cols-2 gap-(--space-3)">
        {LINK_ORDER.map((key) => {
          const { Icon, label } = LINK_META[key];
          const added = Boolean(profile.links[key]);
          const expanded = open === key;
          return (
            <motion.li
              key={key}
              layout
              transition={transition("gentle")}
              className={cn("rounded-md bg-surface-raised", expanded && "col-span-2")}
            >
              {expanded ? (
                <form
                  className="flex flex-col gap-(--space-3) p-(--space-3)"
                  onSubmit={(e) => {
                    e.preventDefault();
                    save(key);
                  }}
                >
                  <Input
                    label={label}
                    hint={PLACEHOLDER[key]}
                    value={draft}
                    autoFocus
                    inputMode={key === "whatsapp" ? "tel" : key === "email" ? "email" : "url"}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <div className="flex gap-(--space-3)">
                    <Button type="submit" variant="secondary" className="flex-1">
                      {draft.trim() ? "Add" : added ? "Remove" : "Cancel"}
                    </Button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  className="flex h-14 w-full items-center gap-(--space-3) px-(--space-3) text-label font-medium"
                  aria-label={added ? `${label}, added. Edit` : `Add ${label}`}
                  onClick={() => {
                    setDraft(profile.links[key] ?? "");
                    setOpen(key);
                  }}
                >
                  <Icon size={24} stroke={ICON_STROKE} className="text-text-muted" aria-hidden="true" />
                  <span className="flex-1 text-left">{label}</span>
                  {added && (
                    <IconCheck size={20} stroke={ICON_STROKE} className="text-lime" aria-hidden="true" />
                  )}
                </button>
              )}
            </motion.li>
          );
        })}
      </motion.ul>
      <div className="mt-auto flex flex-col gap-(--space-3) pt-(--space-6)">
        <Button size="lg" onClick={onNext}>
          Continue
        </Button>
      </div>
    </div>
  );
}

function Ready({
  onShare,
  onEvents,
  onOpenCard,
}: {
  onShare: () => void;
  onEvents: () => void;
  onOpenCard: () => void;
}) {
  const profile = useStore((s) => s.profile);
  return (
    <div className="flex flex-1 flex-col items-center gap-(--space-6) px-(--space-4) pt-(--space-6) pb-(--space-6)">
      <h1 className="self-start text-title font-bold">Your card is ready</h1>
      <ConnectCard person={profileCard(profile)} intro tilt />
      <div className="flex w-full flex-col gap-(--space-3)">
        <Button size="lg" onClick={onShare}>
          Share my card
        </Button>
        <div className="flex gap-(--space-3)">
          <Button variant="secondary" className="flex-1" onClick={onOpenCard}>
            Open my card
          </Button>
          <Button variant="secondary" className="flex-1" onClick={onEvents}>
            Find events
          </Button>
        </div>
      </div>
    </div>
  );
}
