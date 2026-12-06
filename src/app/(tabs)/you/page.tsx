import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { YouScreen } from "./YouScreen";

export const metadata: Metadata = { title: `You · ${APP_NAME}` };

export default function YouPage() {
  return <YouScreen />;
}
