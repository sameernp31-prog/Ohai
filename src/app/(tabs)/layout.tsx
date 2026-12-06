import { AppTabBar } from "@/components/features/AppTabBar";

/** Attendee app shell: a 390-wide mobile frame with the bottom tab bar. */
export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col pb-[calc(72px+env(safe-area-inset-bottom)+var(--space-6))]">
        {children}
      </div>
      <AppTabBar />
    </>
  );
}
