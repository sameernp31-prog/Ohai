import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: `Here · ${APP_NAME}` };

/** Here, not checked in (spec 7.6): a dimmed radar and a Scan button. The live radar comes in Phase 3. */
export default function HerePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-(--space-6) px-(--space-4) pt-(--space-6)">
      <svg viewBox="0 0 240 240" className="w-60 opacity-40" aria-hidden="true">
        {[40, 80, 116].map((r) => (
          <circle key={r} cx="120" cy="120" r={r} fill="none" stroke="var(--line)" strokeWidth="1" />
        ))}
        <rect x="92" y="92" width="56" height="56" rx="17" fill="var(--text-muted)" />
      </svg>
      <h1 className="text-center text-heading font-medium">Scan the venue code to see who&apos;s here</h1>
      <Link
        href="/scan"
        className="inline-flex h-14 items-center rounded-md bg-lime px-(--space-6) text-label font-medium text-on-lime"
      >
        Scan
      </Link>
    </main>
  );
}
