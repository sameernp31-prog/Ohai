"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Venn } from "@/components/ui";
import { useStore } from "@/lib/store";

/** "/" sends you to onboarding the first time, and home after that (spec 6.3). */
export default function Root() {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  const onboarded = useStore((s) => s.onboarded);
  useEffect(() => {
    if (hydrated) router.replace(onboarded ? "/home" : "/onboarding");
  }, [hydrated, onboarded, router]);
  return (
    <main className="flex flex-1 items-center justify-center" aria-busy="true">
      <Venn size={64} />
      <span className="sr-only">Loading</span>
    </main>
  );
}
