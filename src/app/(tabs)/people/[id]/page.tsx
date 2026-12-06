import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { personById } from "@/lib/people";
import { people } from "@/mocks/data";
import { ConnectionDetail } from "./ConnectionDetail";

export function generateStaticParams() {
  return people.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/people/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `${personById(id)?.name ?? "Connection"} · ${APP_NAME}` };
}

export default async function ConnectionPage({ params }: PageProps<"/people/[id]">) {
  const { id } = await params;
  return <ConnectionDetail id={id} />;
}
