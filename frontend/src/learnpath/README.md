# LearnPath A2Z (ported)

The `/roadmaps` page is the LearnPath A2Z tracker (https://roadmap-one-gules.vercel.app), ported from
its Next.js source into this Vite app. Licensed under Apache 2.0 (see `LICENSE`).

Changes from the original:
- Google sign-in and cloud sync (next-auth, Prisma) are left out; progress stays in the browser.
- Light/dark follows the AI Club site theme; styles are scoped under `.learnpath` (`learnpath.css`).
- The tracker sits below the site's fixed header; `pages/RoadmapsPage.tsx` maps `/roadmaps/<slug>`
  to a course (`routes.ts`).
- Fixed two duplicated renders in the header and the empty-search message.
- The three Core tracks get a YouTube video on most days (`data/core-videos.ts`, merged in
  `data/index.ts` as a "watch" task), taken from the videos the Full Depth tracks already use.
- The standalone Time Series Analysis & Forecasting challenge (`data/time-series.ts`) has three
  days and 16 video tasks. Its public URL is `/roadmaps/time-series`.

To update the ported curriculum, replace its files in `data/` with the originals (keeping `time-series.ts` and `core-videos.ts`,
whose test checks each video still names a real Core day) and keep `summary.ts`
in step (its test checks the day and phase counts).
