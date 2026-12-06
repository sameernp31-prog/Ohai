/** Motion presets. Mirrors the motion tokens in tokens.css (spec 2.4 and 2.7). */
export const spring = {
  snappy: { type: "spring", stiffness: 520, damping: 32, mass: 1 },
  bouncy: { type: "spring", stiffness: 320, damping: 16, mass: 1 },
  gentle: { type: "spring", stiffness: 180, damping: 26, mass: 1 },
} as const;

export const dur = { instant: 0.08, fast: 0.16, base: 0.24, slow: 0.42 } as const;
export const easeOut = [0.2, 0.8, 0.2, 1] as const;
export const easeIn = [0.4, 0, 1, 1] as const;

export const stagger = (i: number, step = 0.05) => ({ delay: i * step });
