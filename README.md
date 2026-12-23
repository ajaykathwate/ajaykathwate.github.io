# Ajay Kathwate · portfolio

A dark, full-screen portfolio that moves sideways like a slide deck, one panel per section:

| # | Panel | What it shows |
|---|---|---|
| 01 | Home | Headline, the three roles I'm aiming for (AI Engineer, Forward Deployed Engineer, Software Engineer), a rotary dial with résumé proof for each, and four impact numbers |
| 02 | About | Portrait, a short intro, how I work (Build · Integrate · Deploy), education |
| 03 | Experience | Cognizant and Akrity Computing as tabs; every résumé bullet as a card |
| 04 | Work | The AI support assistant as a request trace; Previa with its pull-request pipeline |
| 05 | Skills | Every résumé skill as a keycap; filter by where I used it |
| 06 | Contact | Email with a copy button, profile links, and a draft-an-email composer |

![The six panels](docs/reference/board.png)

## Moving around

- **Wheel or trackpad:** one gesture moves one panel.
- **Keys:** `←` `→`, `PageUp` `PageDown`, `Space` / `Shift+Space`, `Home` `End`. On a tall panel, `↑` `↓` scroll it first.
- **Touch:** swipe sideways; panels scroll up and down on their own.
- **The rail** along the bottom and the **header** jump straight to any panel. Each panel has its own link (`#about`, `#work`, …).
- With *reduce motion* switched on, panels cut instead of sliding and nothing animates.

## Micro-interactions

- **Grid floor:** cells light up as the mouse crosses empty space, and a click sends out a square ripple. The grid also slides a little with each move.
- **Role dial:** drag it, tap a segment, or hover the role chips. The ticks light as they pass the pointer.
- **Headline:** "to production." streams in as tokens; hover it to see where the tokens split.
- **Cards** carry a spotlight that follows the mouse. **Keycaps** glow as the mouse comes near and press down when clicked.
- **Numbers** count up when Home comes on screen. The rail's section name decodes.

Every effect runs only while something is happening: an untouched page draws nothing (`tests/e2e` checks this).

## Commands

```sh
npm install
npm run dev          # http://localhost:5173
npm run check        # types + lint + unit tests
npm run test:e2e     # browser tests (one worker; starts its own server on port 5179, so stop npm run dev first:
                     # Vite runs one dev server per project)
npm run build        # production build in dist/
npm run photo        # rebuild public/img from assets/ajay-cutout.png
npm run reference    # re-render docs/reference/*.png (needs npm run dev running)
```

## Editing the content

- **Every fact comes from [`docs/resume.tex`](docs/resume.tex).** To change something, edit the résumé first, then [`src/content/resume.ts`](src/content/resume.ts). The unit tests check that the bullets match the résumé word for word, along with the numbers, the dates and the links.
- **Résumé PDF:** the link lives in [`site.config.ts`](site.config.ts) at the project root. Paste the PDF's Google Drive share link (shared as "Anyone with the link") and push; the site turns it into a one-click download for the header button and the Contact row. Any other public https link opens in a new tab, and `''` hides both. Uploading a new version of the same Drive file (_Manage versions_) keeps the link, so nothing needs to change.
- **Photos:** only `assets/ajay-cutout.png` is published, flattened onto lavender with all metadata removed (`npm run photo`). `assets/ajay-profile-pic.jpg` carries GPS data: it is git-ignored and must never be copied into `public/`.

## Deploying

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow checks the code, builds it with the right base path and publishes to GitHub Pages. One-time setup: repository **Settings → Pages → Source: GitHub Actions**.

## Stack

Vite, React 19, TypeScript, Tailwind CSS 4 (reset and utilities; the look is plain CSS in [`src/styles/index.css`](src/styles/index.css)), Geist and Geist Mono, Instrument Serif. Tests: Vitest and Playwright.

```
site.config.ts  the résumé link (the one setting you edit by hand)
src/
  content/    resume.ts (all facts) · site.ts (title, résumé link from site.config.ts)
  deck/       the horizontal deck: sections, store, wheel gate, Deck
  components/ Header · Rail · GridField · RoleDial (+ dial-math) · SectionHead · CountUp · icons
  sections/   Home · About · Experience · Work · Skills · Contact
  lib/        asset paths, the résumé link, bold text, spotlight and decode effects
  styles/     index.css
```
