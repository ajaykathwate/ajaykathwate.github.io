# The biodata page

A private page at `/biodata/?code=…`, deployed with the portfolio but separate from it: its own entry
(`index.html`), plain TypeScript and its own CSS. It shares nothing with `src/`, and the portfolio's rules on look and
feel do not apply here.

## Data

- The page's data is one encrypted file, imported in `main.ts` (its folder is in `tools/sources.ts`). AES-256-GCM,
  with the key derived from the link's code by PBKDF2-SHA-256 (`sealed.ts`). Without a code the page shows nothing
  personal and doesn't fetch the file.
- The plain sources sit next to that file in `.local/` (git-ignored): `profile.json`, the photos, `code.txt` and the
  original PDF. Never commit, copy or print anything from `.local/` outside that folder, and never put the code in a
  committed file.
- Facts come only from `.local/` and from what Ajay says. Never invent, round or embellish anything.
- After changing `.local/`, run `npm run biodata:seal`; a unit test fails while the sealed file is out of date.
  `npm run biodata:seal -- --new-code` replaces the code, and links shared before stop working.
- Sealing frames photos 3:4, strips all metadata and fails if any survives. Crop or blur anything identifying (number
  plates, addresses) through `crop` and `blur` in `profile.json`.
- Ajay's own number is on the page as a WhatsApp button, because he asked for it. It lives only in
  `.local/profile.json` and the sealed file: never in code, tests, commits or notes. Never show the matrimony bureau's
  numbers.

## Look and behaviour

- It should feel like opening a wedding invitation, not a website. Maroon doors with a gold rangoli cover the page;
  Shri Ganesha draws himself line by line, the invocation and the name appear, and the doors swing open inwards on
  their own (or at a tap) while marigold, rose and jasmine petals fall once.
- The page is white and warm: ivory ground, white cards, kumkum red and marigold, Instrument Serif and Geist, a toran,
  photos in an arch. The sections keep Ajay's order (About, Looking for, Basic details, Education & work, Family,
  Horoscope, then Get in touch), each with a Marathi line above its title. Looking for sits on a blush band and
  Horoscope on a maroon band. The page ends with a diya that lights once; tapping it showers petals again.
  Nothing that looks like a tech or AI product: no dials, grids or neon glows.
- Mobile first: Ajay and the families he shares it with open it on phones. One column, 460 px at most.
- Animations run once or on input: nothing runs while the page is idle. The mandalas turn only while the page
  scrolls, one frame per scroll burst. With reduced motion there are no doors and no petals, and nothing moves.
- In the CSS every base state is the visible one, and animations come in through `from` keyframes with `both` fill,
  so turning animations off leaves everything in place. The page waits behind the doors until `#app.ready`.
- Tests: `tests/unit/biodata.test.ts` and `tests/e2e/biodata.spec.ts` (phone).
