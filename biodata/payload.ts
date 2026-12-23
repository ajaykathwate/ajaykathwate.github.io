/**
 * What the sealed file carries once it is opened: the page as JSON, then each photo's bytes, back to back.
 *
 *   [JSON length: 4 bytes, big-endian] [JSON] [photo 1] [photo 2] …
 */

export type Row = readonly [label: string, value: string];

/** A chip: a label, or [icon, label] with one of the icons in view.ts (bike, travel, film, cricket, music…). */
export type Chip = string | readonly [icon: string, label: string];

export interface Step {
  readonly when: string;
  readonly what: string;
  readonly where: string;
}

export interface Contact {
  /** WhatsApp number with the country code, digits only. */
  readonly whatsapp: string;
  /** The message WhatsApp fills in for the visitor. */
  readonly message?: string;
}

/** A section shows, in this order, whichever of quote, text, chips, tiles, timeline, rows and contact it has. */
export interface Section {
  readonly title: string;
  /** A small heading above the title (Marathi on this page). */
  readonly subtitle?: string;
  /** `warm` and `deep` sections are bands of colour; plain ones sit on the page. */
  readonly tone?: 'plain' | 'warm' | 'deep';
  readonly quote?: string;
  readonly text?: readonly string[];
  readonly chipsTitle?: string;
  readonly chips?: readonly Chip[];
  readonly tiles?: readonly Row[];
  readonly timeline?: readonly Step[];
  readonly rows?: readonly Row[];
  readonly contact?: Contact;
}

/** Everything the page says. In facts, rows, text and quotes, `{age}` becomes the age worked out from `born`. */
export interface Biodata {
  readonly invocation?: string;
  readonly name: string;
  readonly tagline: string;
  /** Date of birth, YYYY-MM-DD. */
  readonly born: string;
  readonly facts: readonly Row[];
  readonly sections: readonly Section[];
  readonly blessing?: string;
  readonly closing?: string;
  readonly note?: string;
}

export interface Photo {
  readonly type: string;
  readonly width: number;
  readonly height: number;
  readonly size: number;
  readonly alt: string;
}

export interface Contents {
  readonly biodata: Biodata;
  readonly photos: readonly Photo[];
  /** SHA-256 of the sources it was made from, so the tests notice a sealed file that is out of date. */
  readonly source: string;
}

export function pack(contents: Contents, images: readonly Uint8Array[]): Uint8Array<ArrayBuffer> {
  const json = new TextEncoder().encode(JSON.stringify(contents));
  const out = new Uint8Array(4 + json.length + images.reduce((n, image) => n + image.length, 0));
  new DataView(out.buffer).setUint32(0, json.length);
  out.set(json, 4);
  let at = 4 + json.length;
  for (const image of images) {
    out.set(image, at);
    at += image.length;
  }
  return out;
}

export function unpack(bytes: Uint8Array<ArrayBuffer>): { contents: Contents; images: Uint8Array<ArrayBuffer>[] } {
  const length = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
  const contents = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + length))) as Contents;
  let at = 4 + length;
  const images = contents.photos.map((photo) => {
    const image = bytes.subarray(at, at + photo.size);
    at += photo.size;
    return image;
  });
  if (at !== bytes.length) throw new Error('The biodata does not add up: the file is damaged.');
  return { contents, images };
}

/** Age in whole years on `today`, from a YYYY-MM-DD date of birth. */
export function ageOn(born: string, today: Date): number {
  const [year = 0, month = 1, day = 1] = born.split('-').map(Number);
  const now = today.getMonth() + 1;
  const hadBirthday = now > month || (now === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}
