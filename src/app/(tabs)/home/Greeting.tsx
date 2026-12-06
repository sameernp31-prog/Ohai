"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Avatar } from "@/components/ui";
import { firstName } from "@/lib/names";
import { useStore } from "@/lib/store";

function partOfDay(h: number) {
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
}

const noop = () => () => {};

export function Greeting() {
  const profile = useStore((s) => s.profile);
  // Time of day differs between server and phone, so the greeting only reads it on the client.
  const part = useSyncExternalStore(
    noop,
    () => partOfDay(new Date().getHours()),
    () => null,
  );
  return (
    <header className="flex items-center justify-between gap-(--space-3)">
      <h1 className="text-title font-bold">
        {part ? `Good ${part}, ` : "Hi, "}
        {firstName(profile.name)}
      </h1>
      <Link href="/you" aria-label="You">
        <Avatar name={profile.name} src={profile.avatarSrc} size={40} tone="self" decorative />
      </Link>
    </header>
  );
}
