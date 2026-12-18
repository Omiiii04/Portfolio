# Om Apar’s portfolio

The public website uses React, TypeScript and Vite. Expo still runs the existing native app. Both use the portfolio data in `src/data/portfolio.ts`.

## Local development

Use Node 24, pnpm 12 and Chrome. Install dependencies with `pnpm install --frozen-lockfile`, then run `pnpm dev` for the website. The native entry points remain available through `pnpm android` and `pnpm ios`.

## Production and verification

Run `pnpm typecheck`, `pnpm build:web`, `pnpm test` and `pnpm test:web` in that order. Browser checks use installed Chrome through Playwright and save screenshots to `.cache`. Use `pnpm preview` to serve the result locally.

Vercel can use the checked-in configuration. For other static hosts, set `SITE_URL` to the production origin before building to generate absolute sharing URLs, then serve `dist` with directory index support. Each case study has its own HTML file.

## Content

- `web/work.ts` defines the case studies and project links. The simplified browser examples in `web/scenarios.ts` operate on fictional inputs and never call remote models.
- The Last Signal is an original interactive fantasy story. The evidence and retry choices in `web/Portfolio.tsx` use the same local logic as the project demos. `web/ride.ts` drives panel reveals from native scrolling. The optional audio in `web/Sound.tsx` is synthesized in the browser and starts muted. Reduced motion keeps the pages in normal document flow.
- To refresh the link preview, run `node scripts/social.mjs` after building, then rebuild to include the new `public/social.png`.
- `public/Om-Apar-Resume.pdf` is the phone-free public copy. Check future replacements for private details. The Word source stays outside the website.
