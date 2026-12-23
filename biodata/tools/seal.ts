/**
 * Seals the biodata page's data. Reads the plain sources (git-ignored), frames and shrinks the photos, strips
 * their metadata, locks it all with the link's code and writes the one file that is committed.
 *
 *   npm run biodata:seal                   seal with the saved code (the first run makes one)
 *   npm run biodata:seal -- --new-code     seal with a new code: every link shared before stops working
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { pack, type Photo } from '../payload';
import { seal } from '../sealed';
import { CODE_FILE, readSources, SEALED, type SourcePhoto } from './sources';

/** Where the site is published: the GitHub Pages user site. */
const SITE = 'https://ajaykathwate.github.io';
/** 32 letters and digits, without the look-alikes l, o, 0 and 1. Twelve of them make 60 random bits. */
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
/** Photos are framed 3:4, like the arch on the page, and sized to stay sharp on a phone. */
const FRAME = { width: 840, height: 1120 };

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => ALPHABET[b & 31]).join('');
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

async function frame(source: Buffer, photo: SourcePhoto) {
  let image = await sharp(source).rotate().png().toBuffer();
  for (const box of photo.blur ?? []) {
    const patch = await sharp(image).extract(box).blur(12).toBuffer();
    image = await sharp(image)
      .composite([{ input: patch, left: box.left, top: box.top }])
      .png()
      .toBuffer();
  }
  const { width = 0, height = 0 } = await sharp(image).metadata();
  const { left = 0, top = 0, right = 0, bottom = 0 } = photo.crop ?? {};
  const { data, info } = await sharp(image)
    .extract({ left, top, width: width - left - right, height: height - top - bottom })
    .resize({ ...FRAME, fit: 'cover', position: photo.focus ?? 'centre' })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  const kept = await sharp(data).metadata();
  if (kept.exif || kept.xmp || kept.iptc || kept.icc) throw new Error(`${photo.file}: metadata survived`);
  return { data, width: info.width, height: info.height };
}

let code = existsSync(CODE_FILE) ? readFileSync(CODE_FILE, 'utf8').trim() : '';
if (!code || process.argv.includes('--new-code')) {
  code = newCode();
  writeFileSync(CODE_FILE, `${code}\n`);
  console.log('Made a new code. Links shared before it no longer open the page.\n');
}

const { biodata, files, source } = readSources();
const images: Buffer[] = [];
const photos: Photo[] = [];
for (const { spec, bytes } of files) {
  const { data, width, height } = await frame(bytes, spec);
  images.push(data);
  photos.push({ type: 'image/webp', width, height, size: data.length, alt: spec.alt });
}
const sealed = await seal(pack({ biodata, photos, source }, images), code);
writeFileSync(SEALED, sealed);

console.log(`Sealed the details and ${photos.length} photos (${images.map((i) => kb(i.length)).join(', ')}).`);
console.log(`Wrote ${SEALED} (${kb(sealed.length)}). Commit and push it.\n`);
console.log(`Share this link:\n  ${SITE}/biodata/?code=${code}\n`);
console.log(`On this computer, with npm run dev:\n  http://localhost:5173/biodata/?code=${code}`);
