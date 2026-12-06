import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { CardEditor } from "./CardEditor";

export const metadata: Metadata = { title: `Edit card · ${APP_NAME}` };

export default function CardEditPage() {
  return <CardEditor />;
}
