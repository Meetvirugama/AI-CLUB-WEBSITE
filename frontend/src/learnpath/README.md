# LearnPath A2Z (ported)

The `/roadmaps` page is the LearnPath A2Z tracker (https://roadmap-one-gules.vercel.app), ported from
its Next.js source into this Vite app. Licensed under Apache 2.0 (see `LICENSE`).

Changes from the original:
- Google sign-in and cloud sync (next-auth, Prisma) are left out; progress stays in the browser.
- Light/dark follows the AI Club site theme; styles are scoped under `.learnpath` (`learnpath.css`).
- The tracker sits below the site's fixed header; `pages/RoadmapsPage.tsx` maps `/roadmaps/<slug>`
  to a course (`routes.ts`).
- Fixed two duplicated renders in the header and the empty-search message.

To update the curriculum, replace the files in `data/` with the originals and keep `summary.ts`
in step (its test checks the day and phase counts).
