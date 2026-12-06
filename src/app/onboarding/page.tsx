import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: `Welcome · ${APP_NAME}` };

export default function OnboardingPage() {
  return <Onboarding />;
}
