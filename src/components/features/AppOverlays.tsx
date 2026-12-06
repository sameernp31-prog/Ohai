"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { DevPanel } from "./DevPanel";
import { PersonSheet } from "./PersonSheet";
import { VennMerge } from "./VennMerge";

/** App-wide moments that can open from any screen, plus loading the saved demo state. */
export function AppOverlays() {
  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);
  return (
    <>
      <PersonSheet />
      <VennMerge />
      <DevPanel />
    </>
  );
}
