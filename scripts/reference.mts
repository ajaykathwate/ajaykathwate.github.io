// Renders the reference images in docs/reference from the running site:
//   board.png        all six panels at 1520 × 738 on one sheet
//   desktop-0N-*.png each panel at full size (1520 × 738 at 1.25× pixels)
//   mobile.png       the top of each panel on a phone (412 × 915)
//
// Start the site first (npm run dev), then: npm run reference [-- http://localhost:5173/]

import { mkdir } from 'node:fs/promises';
import { chromium, devices, type Page } from '@playwright/test';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:5173/';
const OUT = 'docs/reference';
const PANELS = ['Home', 'About', 'Experience', 'Work', 'Skills', 'Contact'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function shoot(page: Page): Promise<Buffer[]> {
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForSelector('.panel[data-active]');
  await page.waitForTimeout(2800);
  const shots: Buffer[] = [];
  for (let k = 0; k < PANELS.length; k++) {
    if (k > 0) {
      await page.locator('.rail-node').nth(k).click();
      await page.mouse.move(2, 2); // park the mouse where it lights nothing
      await page.waitForTimeout(2600);
    }
    shots.push(await page.screenshot());
  }
  return shots;
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  // Desktop, at Ajay's own screen size.
  const desk = await browser.newPage({ viewport: { width: 1520, height: 738 }, deviceScaleFactor: 1.25 });
  const panels = await shoot(desk);
  for (const [k, png] of panels.entries()) {
    await sharp(png).toFile(`${OUT}/desktop-0${k + 1}-${PANELS[k]!.toLowerCase()}.png`);
  }

  // The board: a 3 × 2 contact sheet.
  const W = 900;
  const H = Math.round((W * 738) / 1520);
  const GAP = 36;
  const M = 64;
  const TOP = 132;
  const LABEL = 34;
  const width = M * 2 + W * 3 + GAP * 2;
  const height = TOP + (LABEL + H) * 2 + GAP + M;
  const tiles = await Promise.all(panels.map((p) => sharp(p).resize(W, H).png().toBuffer()));
  const labels = PANELS.map((name, k) => {
    const x = M + (k % 3) * (W + GAP);
    const y = TOP + Math.floor(k / 3) * (LABEL + H + GAP) + 20;
    return `<text x="${x}" y="${y}" font-family="Consolas, monospace" font-size="15" letter-spacing="2" fill="#6c6c7c"><tspan fill="#9d8cff">0${k + 1}</tspan>  ${esc(name.toUpperCase())}</text>`;
  });
  const frame = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <rect width="100%" height="100%" fill="#050507"/>
      <text x="${M}" y="72" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="600" fill="#ececf1">Ajay Kathwate · portfolio</text>
      <text x="${M}" y="104" font-family="Consolas, monospace" font-size="15" letter-spacing="1.5" fill="#a1a1b0">DARK HORIZONTAL DECK · SIX PANELS · WHEEL, SWIPE OR ← → · 1520 × 738</text>
      ${labels.join('\n')}
    </svg>`,
  );
  await sharp(frame)
    .composite(
      tiles.map((input, k) => ({
        input,
        left: M + (k % 3) * (W + GAP),
        top: TOP + LABEL + Math.floor(k / 3) * (LABEL + H + GAP),
      })),
    )
    .png()
    .toFile(`${OUT}/board.png`);

  // Phone: the top of every panel, side by side.
  const phone = await browser.newPage({ ...devices['Pixel 7'] });
  const phoneShots = await shoot(phone);
  const PW = 330;
  const PH = Math.round((PW * 915) / 412);
  const PG = 28;
  const pw = M * 2 + PW * 6 + PG * 5;
  const ph = M * 2 + PH + 40;
  const pTiles = await Promise.all(phoneShots.map((p) => sharp(p).resize(PW, PH).png().toBuffer()));
  const pLabels = PANELS.map(
    (name, k) =>
      `<text x="${M + k * (PW + PG)}" y="${M + 14}" font-family="Consolas, monospace" font-size="14" letter-spacing="2" fill="#6c6c7c"><tspan fill="#9d8cff">0${k + 1}</tspan>  ${esc(name.toUpperCase())}</text>`,
  );
  await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}"><rect width="100%" height="100%" fill="#050507"/>${pLabels.join('')}</svg>`,
    ),
  )
    .composite(pTiles.map((input, k) => ({ input, left: M + k * (PW + PG), top: M + 40 })))
    .png()
    .toFile(`${OUT}/mobile.png`);

  console.log(`Wrote ${OUT}/board.png, ${OUT}/mobile.png and ${panels.length} desktop panels.`);
} finally {
  await browser.close();
}
