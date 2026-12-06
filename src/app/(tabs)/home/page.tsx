import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { APP_NAME } from "@/lib/brand";
import { Greeting } from "./Greeting";

export const metadata: Metadata = { title: `Home · ${APP_NAME}` };

/** Home (spec 7.2). Events, matches and communities arrive in Phase 3; until then, its empty state. */
export default function HomePage() {
  return (
    <main className="flex flex-col gap-(--space-6) px-(--space-4) pt-(--space-6)">
      <Greeting />
      <EmptyState
        title="No events yet."
        body="Find one near you, or share your card with someone you met today."
        action={
          <Link
            href="/card"
            className="inline-flex h-11 items-center rounded-md bg-lime px-(--space-4) text-label font-medium text-on-lime"
          >
            Share card
          </Link>
        }
      />
    </main>
  );
}
