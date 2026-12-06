# ohai prototype

Built from `ohai-build-spec.md`. Current phase: **0 (foundations)**.

```bash
npm install
npm run dev            # http://localhost:3000/dev/components
npm run check:hex      # acceptance: no hex outside src/styles/tokens.css
npx playwright install chromium   # once, if you don't have Chrome
npm run build && npm run test:e2e # acceptance: swatches + type scale
```

- Tokens: `src/styles/tokens.css` (only file allowed to hold hex values; excluded from Prettier so it stays a verbatim copy of the spec)
- Tailwind v4 theme: `src/styles/globals.css`
- `src/lib/`: `brand.ts` (APP_NAME), `motion.ts`, `haptics.ts`, `useMotionPrefs.ts`, `tokens.server.ts` (reads tokens.css for the dev page and theme-color)
