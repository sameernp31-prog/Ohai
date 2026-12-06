import type { Metadata } from "next";
import { APP_NAME } from "@/lib/brand";
import { PeopleScreen } from "./PeopleScreen";

export const metadata: Metadata = { title: `People · ${APP_NAME}` };

export default function PeoplePage() {
  return <PeopleScreen />;
}
