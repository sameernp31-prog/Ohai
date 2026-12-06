import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { ScanScreen } from "./ScanScreen";

export const metadata: Metadata = { title: `Scan · ${APP_NAME}` };

export default function ScanPage() {
  return <ScanScreen />;
}
