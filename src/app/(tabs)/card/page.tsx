import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { CardScreen } from "./CardScreen";

export const metadata: Metadata = { title: `Your card · ${APP_NAME}` };

export default function CardPage() {
  return <CardScreen />;
}
