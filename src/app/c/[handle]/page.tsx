import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { allHandles } from "@/lib/people";
import { publicCard } from "@/lib/publicCard";
import { PublicCardView } from "./PublicCardView";

/** Every mock handle is prerendered; other handles render on request. */
export function generateStaticParams() {
  return allHandles().map((handle) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<"/c/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const data = publicCard(handle);
  return {
    title: data ? `${data.card.name} · ${APP_NAME}` : APP_NAME,
    description: data ? `${data.card.role}. Say ohai.` : undefined,
  };
}

/**
 * Public card page (spec 7.10). Server-rendered, no login, no app. Link tiles
 * are plain anchors so they work before (or without) JavaScript.
 */
export default async function PublicCardPage({ params }: PageProps<"/c/[handle]">) {
  const { handle } = await params;
  return <PublicCardView handle={handle} data={publicCard(handle)} />;
}
