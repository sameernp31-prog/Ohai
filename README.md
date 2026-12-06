# ohai prototype

Built from `ohai-build-spec.md`. Current phase: **2 (connect anywhere)**. Phases 0 and 1 are done.

```bash
npm install
npm run dev            # http://localhost:3000 (onboarding), /dev/components for the gallery
npm run check:hex      # acceptance: no hex outside src/styles/tokens.css
npx playwright install chromium   # once, if you don't have Chrome
npm run build && npm run test:e2e # acceptance: Phases 0, 1 and 2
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

## Phase 2: connect anywhere

- Routes: `/onboarding` (4 steps), `/card` (flip, tilt, swipe between Work and Personal), `/card/edit`, `/scan`, `/people`, `/people/[id]`, and the public `/c/[handle]` page (server-rendered, link tiles work with JavaScript off, `/c/[handle]/vcard` for Save contact). `/` sends first-time visitors to onboarding and everyone else to `/home`.
- Attendee screens sit in the `(tabs)` route group with the bottom tab bar (long press the Card button to scan). `/home` and `/here` show their empty and not-checked-in states until Phase 3; `/you` has only the profile and card links until Phase 4.
- Client state is a Zustand store in `src/lib/store.ts`, saved to localStorage (`ohai-demo`) so a demo survives reloads. A card made in onboarding only exists in that browser, so `/c/<your handle>` shows it to you; anyone else sees the mock data.
- App-wide moments live in `src/components/features/`: the person sheet with hold to connect (5.1), the Venn merge (5.2), the card stack (5.3, swipe between cards; tilt follows the pointer or, on phones, device motion) and the dev panel.
- **Dev panel:** press `D` (or shake the phone). Scan the next person's card, have them accept (auto-accept is on by default), receive an incoming request, set the event status, or start over as a new user.
- Event QR codes are recognised by the scanner, but the check-in takeover (5.6) comes with Phase 3.
- `tests/phase2.spec.ts` covers the three Phase 2 acceptance checks, smoke tests 1 and 2, swipe, scan and reduced motion.
