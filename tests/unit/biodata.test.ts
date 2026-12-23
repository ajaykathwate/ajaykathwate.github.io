import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ageOn, pack, unpack, type Contents } from '../../biodata/payload';
import { ROUNDS, seal, unseal } from '../../biodata/sealed';
import { CODE_FILE, DATA, readSources, SEALED } from '../../biodata/tools/sources';

const bytes = (s: string) => new TextEncoder().encode(s);
const text = (b: Uint8Array) => new TextDecoder().decode(b);

describe('the biodata lock', () => {
  it('opens with the right code only', async () => {
    const sealed = await seal(bytes('namaskar'), 'ab12cd', 1_000);
    expect(text(await unseal(sealed, ' AB12CD '))).toBe('namaskar');
    await expect(unseal(sealed, 'ab12ce')).rejects.toThrow();
  });

  it('refuses a file with any byte changed', async () => {
    const sealed = await seal(bytes('namaskar'), 'ab12cd', 1_000);
    for (const at of [0, 4, 12, 30, 40, sealed.length - 1]) {
      const changed = sealed.slice();
      changed[at] = (changed[at] ?? 0) ^ 1;
      await expect(unseal(changed, 'ab12cd'), `byte ${at}`).rejects.toThrow();
    }
  });

  it('carries the page and its photos together', () => {
    const contents: Contents = {
      biodata: { name: 'A B', tagline: 't', born: '1990-06-15', facts: [['Age', '{age}']], sections: [] },
      photos: [
        { type: 'image/webp', width: 3, height: 4, size: 2, alt: 'one' },
        { type: 'image/webp', width: 3, height: 4, size: 3, alt: 'two' },
      ],
      source: 'x',
    };
    const opened = unpack(pack(contents, [Uint8Array.of(1, 2), Uint8Array.of(3, 4, 5)]));
    expect(opened.contents).toEqual(contents);
    expect(opened.images.map((i) => [...i])).toEqual([
      [1, 2],
      [3, 4, 5],
    ]);
  });

  it('works out the age from the date of birth', () => {
    expect(ageOn('1990-06-15', new Date(2026, 5, 14))).toBe(35);
    expect(ageOn('1990-06-15', new Date(2026, 5, 15))).toBe(36);
    expect(ageOn('1990-06-15', new Date(2026, 11, 31))).toBe(36);
  });
});

describe('the committed biodata file', () => {
  const sealed = new Uint8Array(readFileSync(SEALED));

  it('is locked: nothing in it can be read', () => {
    expect(sealed[0]).toBe(1);
    expect(new DataView(sealed.buffer).getUint32(1)).toBeGreaterThanOrEqual(ROUNDS);
    const raw = Buffer.from(sealed).toString('latin1');
    for (const marker of ['"biodata"', '"photos"', '"sections"', 'WEBPVP8']) expect(raw).not.toContain(marker);
  });

  it('is the file the page loads', () => {
    expect(readFileSync('biodata/main.ts', 'utf8')).toContain(`'../${SEALED}?url'`);
  });

  it('keeps the plain sources out of git', () => {
    expect(readFileSync(`${DATA}/.gitignore`, 'utf8').split(/\r?\n/)).toContain('.local/');
  });

  // Runs only where the plain sources are (Ajay's computer), not in CI.
  it.skipIf(!existsSync(CODE_FILE))(
    'was sealed from the current sources and code (else: npm run biodata:seal)',
    async () => {
      const { contents } = unpack(await unseal(sealed, readFileSync(CODE_FILE, 'utf8')));
      expect(contents.source).toBe(readSources().source);
    },
  );
});
