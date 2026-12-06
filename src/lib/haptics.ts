/**
 * Haptic patterns (spec 4.3). Uses navigator.vibrate where available (Android).
 * On iOS web and desktop this is a silent no-op.
 */
export const hapticPatterns = {
  tap: [8],
  select: [5],
  "hold-progress": [4],
  success: [12, 40, 24],
  match: [6, 30, 6, 30, 18],
  error: [30, 50, 30],
} as const satisfies Record<string, readonly number[]>;

export type HapticEvent = keyof typeof hapticPatterns;

export function haptic(event: HapticEvent): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate([...hapticPatterns[event]]);
  } catch {
    // Some browsers throw when vibration is blocked (e.g. no user gesture yet). Ignore.
  }
}
