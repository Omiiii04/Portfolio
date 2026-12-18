# Om Apar’s portfolio

The public website uses React, TypeScript and Vite. Expo still runs the existing native app. Both use the portfolio data in `src/data/portfolio.ts`.

## Local development

Use Node 24, pnpm 12 and Chrome. Install dependencies with `pnpm install --frozen-lockfile`, then run `pnpm dev` for the website. The native entry points remain available through `pnpm android` and `pnpm ios`.

## Production and verification

Run `pnpm typecheck`, `pnpm build:web`, `pnpm test` and `pnpm test:web` in that order. Browser checks use installed Chrome through Playwright and save screenshots to `.cache`. Use `pnpm preview` to serve the result locally.

Vercel can use the checked-in configuration. For other static hosts, set `SITE_URL` to the production origin before building to generate absolute sharing URLs, then serve `dist` with directory index support. Each case study has its own HTML file.

## Content

- `web/work.ts` defines the case studies and project links. The simplified browser examples in `web/scenarios.ts` operate on fictional inputs and never call remote models.
- The web portfolio takes visitors from a cliffside observatory to a project gallery, an airship journal and a night harbor. Guide the airship uses the same evidence and retry logic as the two project demos. `web/ride.ts` tracks native scrolling and `web/passage.ts` draws the compass between scenes. The synthesized audio starts muted. Reduced motion keeps the pages in normal document flow.
- To refresh the link preview, run `node scripts/social.mjs` after building, then rebuild to include the new `public/social.png`.
- `public/Om-Apar-Resume.pdf` is the phone-free public copy. Check future replacements for private details. The Word source stays outside the website.
