"use client";

import { IconHome, IconId, IconRadar2, IconUser, IconUsers } from "@tabler/icons-react";
import { usePathname, useRouter } from "next/navigation";
import { TabBar, type Tab } from "@/components/ui";

const TABS: (Tab & { href: string })[] = [
  { id: "home", label: "Home", icon: IconHome, href: "/home" },
  { id: "here", label: "Here", icon: IconRadar2, href: "/here" },
  { id: "card", label: "Card", icon: IconId, href: "/card", center: true },
  { id: "people", label: "People", icon: IconUsers, href: "/people" },
  { id: "you", label: "You", icon: IconUser, href: "/you" },
];

/**
 * The attendee tab bar (spec 6.1), fixed to the bottom. A long press on the
 * centre Card button opens the scanner from anywhere.
 */
export function AppTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const active = TABS.find((t) => pathname === t.href || pathname.startsWith(`${t.href}/`))?.id ?? "";
  return (
    <TabBar
      tabs={TABS}
      active={active}
      onChange={(id) => router.push(TABS.find((t) => t.id === id)!.href)}
      onCenterLongPress={() => router.push("/scan")}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px]"
    />
  );
}
