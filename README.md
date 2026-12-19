# Om Apar’s portfolio

The public website uses React, TypeScript and Vite. Expo still runs the existing native app. Both use the portfolio data in `src/data/portfolio.ts`.

## Local development

Use Node 24, pnpm 12 and Chrome. Install dependencies with `pnpm install --frozen-lockfile`, then run `pnpm dev` for the website. The native entry points remain available through `pnpm android` and `pnpm ios`.

## Production and verification

Run `pnpm typecheck`, `pnpm build:web`, `pnpm test` and `pnpm test:web` in that order. Browser checks use installed Chrome through Playwright and save screenshots to `.cache`. Use `pnpm preview` to serve the result locally.

Vercel uses the checked-in configuration. The build uses `https://www.omiiii.me` for canonical links, social previews, structured data and the sitemap, including on Vercel preview builds. Set `SITE_URL` only to override the public origin. Serve `dist` with directory index support. Each case study has its own HTML file.

## Content

- `web/work.ts` defines the case studies and project links. The simplified browser examples in `web/scenarios.ts` operate on fictional inputs and never call remote models.
- `web/chapters.ts` maps the five story stops and their direct links. `web/ride.ts` handles gestures, navigation and GSAP transitions. `web/pages.ts` measures complete entries after fonts load and on resize. Mark each indivisible entry with `data-entry` to include it in pagination. `web/passage.ts` projects the city, rooftops, street, workshop and harbor through a Three.js camera and draws the scout from three 4×3 cel sheets. Reduced motion keeps the pages in normal document flow and uses a still pose. Guide the airship uses the same evidence and retry logic as the two project demos.
- The inline runner in `index.html` appears after 150 ms if the scene is still loading. `web/opening.ts` tracks the initial artwork and fonts. The shell releases the overlay after eight seconds even if the app fails to start.
- The original score uses instrument samples from [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (CC0, Sam Gossner and Simon Dalzell). `web/Sound.tsx` blends the orchestral and piano arrangements at 112 BPM. Sound files load only when the visitor enables sound. The OST button loads the [Attack on Titan Season 2 album](https://open.spotify.com/album/0gMoOLPKG4aXONDKFnSogc) in Spotify’s player on demand. Switching sources stops the previous player.
- To refresh the link preview, run `node scripts/social.mjs` after building, then rebuild to include the new `public/social.png`.
- `public/Om-Apar-Resume.pdf` is the phone-free public copy. Check future replacements for private details. The Word source stays outside the website.
