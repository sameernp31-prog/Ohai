# ohai prototype

Built from `ohai-build-spec.md`. Current phase: **1 (core components)**. Phase 0 (foundations) is done.

```bash
npm install
npm run dev            # http://localhost:3000/dev/components
npm run check:hex      # acceptance: no hex outside src/styles/tokens.css
npx playwright install chromium   # once, if you don't have Chrome
npm run build && npm run test:e2e # acceptance: Phase 0 swatches + type scale, Phase 1 components
```

- Tokens: `src/styles/tokens.css` (only file allowed to hold hex values; excluded from Prettier so it stays a verbatim copy of the spec)
- Tailwind v4 theme: `src/styles/globals.css`
- `src/lib/`: `brand.ts` (APP_NAME), `motion.ts`, `haptics.ts`, `useMotionPrefs.ts`, `tokens.server.ts` (reads tokens.css for the dev page and theme-color)

## Phase 1: components

- All 21 section 9 components live in `src/components/ui/` (import from `@/components/ui`). Each one reads tokens only and takes its reduced-motion behaviour from `useMotionPrefs()`.
- `/dev/components` demos every component and variant. The "Simulate reduced motion" switch at the top wraps the gallery in `<MotionConfig reducedMotion="always">`, the same path the OS setting takes.
- `src/components/Providers.tsx` wraps the app in `<MotionConfig reducedMotion="user">` and mounts the `Toaster`.
- Mock data from spec section 10 is in `src/mocks/` (`data.ts`, `api.ts`, `types.ts`), with 34 generated people so the radar feels full.
- `tests/phase1.spec.ts` checks: every component has a demo; with OS reduced motion, particles, orbit, 3D flip and typewriter are off; Tab reaches every interactive element and each shows the 2px lime ring.
