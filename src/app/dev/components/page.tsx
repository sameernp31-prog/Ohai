import type { Metadata } from "next";
import { ComponentGallery } from "@/components/dev/ComponentGallery";
import { APP_NAME } from "@/lib/brand";
import { readTokens } from "@/lib/tokens.server";

export const metadata: Metadata = { title: `Components · ${APP_NAME}` };

/** The 9 colour tokens, in design-system order, with their use (spec 2.1). */
const COLOURS = [
  { token: "surface", use: "Page background" },
  { token: "surface-raised", use: "Cards, sheets, the connect card" },
  { token: "line", use: "Chip fills, dividers, inputs. Decorative only." },
  { token: "text", use: "Primary text and icons" },
  { token: "text-muted", use: "Roles, places, timestamps, captions" },
  { token: "lime", use: "Brand, and the one main action per screen" },
  { token: "on-lime", use: "Text and icons on lime or violet fills" },
  { token: "violet", use: "People and identity" },
  { token: "danger", use: "Errors, block, report" },
] as const;

/** The 6 type styles (spec 2.2). Classes come from the Tailwind theme. */
const TYPE_STYLES = [
  {
    name: "display",
    className: "text-display font-bold",
    spec: "48 / 52 · 700 · -0.02em",
    sample: "ohai, Ananya",
  },
  {
    name: "title",
    className: "text-title font-bold",
    spec: "28 / 34 · 700 · -0.02em",
    sample: "3 people you should meet",
  },
  { name: "heading", className: "text-heading font-medium", spec: "20 / 26 · 500", sample: "Your 3 people" },
  {
    name: "body",
    className: "text-body font-normal",
    spec: "16 / 24 · 400",
    sample: "You're hiring, she's looking for a design role.",
  },
  { name: "label", className: "text-label font-medium", spec: "14 / 20 · 500", sample: "Hold to say ohai" },
  {
    name: "caption",
    className: "text-caption font-normal",
    spec: "12 / 16 · 400",
    sample: "7:00 pm · Indiranagar",
  },
] as const;

const group = (prefix: string) => readTokens().filter((t) => t.name.startsWith(prefix));

export default function DevComponentsPage() {
  const tokens = new Map(readTokens().map((t) => [t.name, t.value]));

  return (
    <main className="mx-auto w-full max-w-5xl px-(--space-4) py-(--space-12)">
      <header className="mb-(--space-12)">
        <p className="text-label font-medium text-text-muted">{APP_NAME} · dev</p>
        <h1 className="text-title font-bold">Design tokens and components</h1>
        <p className="mt-(--space-2) text-body text-text-muted">
          Every value on this page is read from <code>src/styles/tokens.css</code>.
        </p>
      </header>

      <section aria-labelledby="colour-heading" className="mb-(--space-16)">
        <h2 id="colour-heading" className="mb-(--space-6) text-heading font-medium">
          Colour
        </h2>
        <ul className="grid grid-cols-1 gap-(--space-4) sm:grid-cols-2 lg:grid-cols-3" data-testid="swatches">
          {COLOURS.map(({ token, use }) => (
            <li
              key={token}
              data-testid="swatch"
              className="overflow-hidden rounded-lg border border-line bg-surface-raised"
            >
              <div className="h-24 border-b border-line" style={{ background: `var(--${token})` }} />
              <div className="p-(--space-4)">
                <p className="text-label font-medium">{token}</p>
                <p className="font-mono text-caption text-text-muted">{tokens.get(token)}</p>
                <p className="mt-(--space-1) text-caption text-text-muted">{use}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="type-heading" className="mb-(--space-16)">
        <h2 id="type-heading" className="mb-(--space-6) text-heading font-medium">
          Type · Space Grotesk
        </h2>
        <ul className="divide-y divide-line" data-testid="type-scale">
          {TYPE_STYLES.map(({ name, className, spec, sample }) => (
            <li
              key={name}
              data-testid="type-style"
              className="grid gap-(--space-2) py-(--space-4) sm:grid-cols-[160px_1fr] sm:items-baseline"
            >
              <div>
                <p className="text-label font-medium">{name}</p>
                <p className="text-caption text-text-muted">{spec}</p>
              </div>
              <p className={className}>{sample}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="space-heading" className="mb-(--space-16)">
        <h2 id="space-heading" className="mb-(--space-6) text-heading font-medium">
          Spacing
        </h2>
        <ul className="space-y-(--space-3)">
          {group("space-").map(({ name, value }) => (
            <li key={name} className="flex items-center gap-(--space-4)">
              <span className="w-24 text-label font-medium">{name}</span>
              <span className="h-(--space-4) rounded-sm bg-line" style={{ width: `var(--${name})` }} />
              <span className="font-mono text-caption text-text-muted">{value}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="radius-heading" className="mb-(--space-16)">
        <h2 id="radius-heading" className="mb-(--space-6) text-heading font-medium">
          Radius
        </h2>
        <ul className="flex flex-wrap gap-(--space-6)">
          {group("radius-").map(({ name, value }) => (
            <li key={name} className="text-center">
              <div
                className="mb-(--space-2) size-(--space-16) border border-line bg-surface-raised"
                style={{ borderRadius: `var(--${name})` }}
              />
              <p className="text-label font-medium">{name}</p>
              <p className="font-mono text-caption text-text-muted">{value}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="motion-heading" className="mb-(--space-16)">
        <h2 id="motion-heading" className="mb-(--space-6) text-heading font-medium">
          Motion
        </h2>
        <ul className="grid gap-(--space-2) sm:grid-cols-2">
          {[...group("dur-"), ...group("ease-")].map(({ name, value }) => (
            <li
              key={name}
              className="flex justify-between rounded-sm bg-surface-raised px-(--space-3) py-(--space-2)"
            >
              <span className="text-label font-medium">{name}</span>
              <span className="font-mono text-caption text-text-muted">{value}</span>
            </li>
          ))}
        </ul>
        <p className="mt-(--space-3) text-caption text-text-muted">
          Springs (snappy, bouncy, gentle) live in <code>src/lib/motion.ts</code>.
        </p>
      </section>
      <section aria-labelledby="components-heading">
        <h2 id="components-heading" className="mb-(--space-6) text-heading font-medium">
          Components
        </h2>
        <ComponentGallery />
      </section>
    </main>
  );
}
