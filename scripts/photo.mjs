// Builds the site's photos from assets/ajay-cutout.png (the only photo that may be published).
//
//   npm run photo
//
// The cutout is flattened onto a muted lavender backdrop, which also hides the grey leftovers of
// the original background around the hair. Sharp drops all metadata unless asked to keep it;
// the check at the end fails the run if any EXIF, XMP or IPTC survived.
// Never use assets/ajay-profile-pic.jpg here: it carries GPS data.

import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const SRC = 'assets/ajay-cutout.png';
const OUT = 'public/img';
const BACKDROP = '#aaa6bd';

const outputs = [
  // 4:5 portrait for About (shown at up to 360 × 450 CSS px).
  { file: `${OUT}/ajay-portrait.webp`, crop: { left: 281, top: 0, width: 1800, height: 2250 }, size: [640, 800] },
  // Square avatar for the header (shown at 34 px).
  { file: `${OUT}/ajay-avatar.webp`, crop: { left: 431, top: 40, width: 1500, height: 1500 }, size: [96, 96] },
];

await mkdir(OUT, { recursive: true });
const base = sharp(SRC).flatten({ background: BACKDROP });

for (const o of outputs) {
  await base.clone().extract(o.crop).resize(o.size[0], o.size[1]).webp({ quality: 84, effort: 6 }).toFile(o.file);
  const meta = await sharp(o.file).metadata();
  if (meta.exif || meta.xmp || meta.iptc) throw new Error(`${o.file} still carries metadata`);
  console.log(`${o.file}  ${meta.width}×${meta.height}  no EXIF/XMP/IPTC`);
}
