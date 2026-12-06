import { cn } from "@/lib/cn";

/**
 * The brand motif: two overlapping circles, two people meeting (spec 3.2).
 * Strokes only, no fills, so it sits quietly on any block.
 */
export function Venn({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size * 0.64}
      viewBox="0 0 100 64"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <circle cx="36" cy="32" r="28" stroke="var(--lime)" strokeWidth="4" />
      <circle cx="64" cy="32" r="28" stroke="var(--violet)" strokeWidth="4" />
    </svg>
  );
}
