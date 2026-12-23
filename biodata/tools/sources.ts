import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Biodata } from '../payload';

/** The biodata's folder. Only the sealed file in it is committed; `.local/` holds the plain sources, git-ignored. */
export const DATA = 'docs/archive/old/misc/scratch/unused';
export const SEALED = `${DATA}/cache-0001.bin`;
export const LOCAL = `${DATA}/.local`;
export const CODE_FILE = `${LOCAL}/code.txt`;

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface SourcePhoto {
  /** Path inside `.local/`. */
  readonly file: string;
  readonly alt: string;
  /** Pixels to trim off each edge before framing. */
  readonly crop?: { readonly left?: number; readonly top?: number; readonly right?: number; readonly bottom?: number };
  /** Boxes to blur (number plates and the like), in the original photo's pixels. */
  readonly blur?: readonly Box[];
  /** What to keep when framing to 3:4, as sharp's position: "centre", "top", "attention"… */
  readonly focus?: string;
}

/** `.local/profile.json`: the page's text plus the photos to seal. */
export interface Sources extends Biodata {
  readonly photos: readonly SourcePhoto[];
}

/** Reads the plain sources, with a hash of everything in them. */
export function readSources() {
  const text = readFileSync(join(LOCAL, 'profile.json'), 'utf8');
  const { photos, ...biodata } = JSON.parse(text) as Sources;
  const files = photos.map((spec) => ({ spec, bytes: readFileSync(join(LOCAL, spec.file)) }));
  const hash = createHash('sha256').update(text);
  for (const { bytes } of files) hash.update(bytes);
  return { biodata, files, source: hash.digest('hex') };
}
