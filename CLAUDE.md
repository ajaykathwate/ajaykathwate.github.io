# Working on this portfolio

Ajay Kathwate's portfolio: a dark, horizontal, full-screen deck (six panels) aimed at AI Engineer, Forward Deployed Engineer and Software Engineer roles. README.md explains what it is and how to run it. These are the rules.

`biodata/` is a separate, private page with its own rules in `biodata/CLAUDE.md`. Nothing below applies to it, and nothing from it goes on the portfolio.

## Facts

- `docs/resume.tex` is the **only** source of facts. Never invent, round or embellish numbers, dates, clients, features or technologies. Change the résumé first, then `src/content/resume.ts`.
- Résumé bullets stay word for word (`**…**` marks the résumé's bold phrases). `tests/unit/content.test.ts` enforces this, along with the numbers, dates, links and every "used at" skill claim.
- **Never** show Ajay's phone number. It is on the real résumé PDF only: `docs/resume.tex` leaves it out because this repo is public, and the tests fail on anything that looks like an Indian mobile number. The email appears as text with a copy button.
- **Never** name the Cognizant client: it is "US toll-collection platform" only.
- **Never** use the name Ajay asked to keep off the site, anywhere: not on the site and not in this public repo. `tests/unit/content.test.ts` checks for it by hash.
- OneMeet and Ridesaathi are not in the résumé, so they are not on the site.
- The résumé link lives in `site.config.ts` (project root) and nowhere else. The PDF it points to has the phone number on it; linking it is Ajay's call, and the site itself still never shows the number.

## Privacy

- Only `assets/ajay-cutout.png` may be published, through `npm run photo`, which strips metadata and fails if any EXIF, XMP or IPTC survives.
- `assets/ajay-profile-pic.jpg` carries GPS EXIF. Never copy it into `public/`, commit it or publish it in any form.
- Secrets (API keys) live only in `.env.local` (git-ignored, no `VITE_` prefix). Never put them in code, commits, CI, logs or chat.

## Look and feel

- Dark only. Tokens are at the top of `src/styles/index.css`: violet accent `#9d8cff`, mint `#6ee7c8` for "live / used here".
- **No image backgrounds**, and nothing like particle or dot waves, topographic lines, wireframe meshes, orbits, planets, mountains or purple haze. The background is the CSS hairline grid with cursor-lit cells (`GridField.tsx`). New ideas should be in the same spirit: dials, small grids, instruments.
- Type: Geist for text, Geist Mono for labels, Instrument Serif italic for the accent words in headings.
- Each panel must fit without scrolling at 1520 × 738 (Ajay's screen), 1366 × 768 and 1280 × 720. Below 960 px wide the panels stack and scroll vertically.

## Behaviour

- The deck moves through `go()` in `src/deck/store.ts` only. That keeps the URL hash, title, rail and header in step. Inactive panels are `inert`.
- Widgets that use the arrow keys themselves carry `data-own-keys`. Elements that must not start a swipe carry `data-no-swipe`.
- **Nothing may run while the page is idle:** no endless `requestAnimationFrame` loops, no infinite CSS animations, no timers. Animations are one-shot or driven by input. The e2e suite counts frames to check this.
- Respect `prefers-reduced-motion`: panels cut, reveals are instant, the cursor effects are off.

## Working style

- Keep test runs light: one browser, one worker, a few screenshots. Ask before anything long-running.
- Use `npm test` (not `npx vitest`) and `npm run check` before calling anything done. For visual changes, look at the real page (`npm run dev`) at 1520 × 738 and at a phone size.
- Commit only when asked, on a branch.
