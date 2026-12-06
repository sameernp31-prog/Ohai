import Link from "next/link";
import { APP_NAME } from "@/lib/brand";

// Phase 0 placeholder. In Phase 2 this redirects to /home or /onboarding (spec 6.3).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-start justify-center gap-(--space-6) px-(--space-4)">
      <h1 className="text-display font-bold">{APP_NAME}</h1>
      <Link
        href="/dev/components"
        className="rounded-md bg-lime px-(--space-6) py-(--space-3) text-label font-medium text-on-lime"
      >
        Open tokens
      </Link>
    </main>
  );
}
