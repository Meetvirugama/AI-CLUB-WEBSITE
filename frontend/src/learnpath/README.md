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
- `data/dl.ts`: the CampusX deep learning lessons pointed at the FastAPI playlist; they now point at
  "100 Days of Deep Learning".

To update the curriculum, replace the files in `data/` with the originals (keeping the playlist fix
and `core-videos.ts`) and keep `summary.ts`
in step (its test checks the day and phase counts).
