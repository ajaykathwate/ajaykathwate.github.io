/**
 * Locks the biodata with the code from the link: AES-256-GCM, with the key stretched from the code by
 * PBKDF2-SHA-256 so that every guess costs real time. WebCrypto only, so the same code runs in the browser and Node.
 *
 *   [version: 1 byte] [rounds: 4 bytes, big-endian] [salt: 16 bytes] [iv: 12 bytes] [ciphertext and tag]
 *
 * The 33-byte header is authenticated too: change any byte of the file and it no longer opens.
 */
const VERSION = 1;
const SALT = 16;
const HEADER = 1 + 4 + SALT + 12;
export const ROUNDS = 300_000;

/** Codes are read without spaces and in lower case, so a code typed by hand still opens the page. */
export const tidyCode = (code: string) => code.replace(/\s+/g, '').toLowerCase();

async function keyFor(code: string, salt: Uint8Array<ArrayBuffer>, rounds: number) {
  const secret = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidyCode(code)), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds },
    secret,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function seal(
  plain: Uint8Array<ArrayBuffer>,
  code: string,
  rounds = ROUNDS,
): Promise<Uint8Array<ArrayBuffer>> {
  const header = new Uint8Array(HEADER);
  header[0] = VERSION;
  new DataView(header.buffer).setUint32(1, rounds);
  const salt = crypto.getRandomValues(header.subarray(5, 5 + SALT));
  const iv = crypto.getRandomValues(header.subarray(5 + SALT));
  const key = await keyFor(code, salt, rounds);
  const body = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: header }, key, plain);
  const out = new Uint8Array(HEADER + body.byteLength);
  out.set(header);
  out.set(new Uint8Array(body), HEADER);
  return out;
}

/** Opens a sealed file. Throws if the code is wrong or the file was changed. */
export async function unseal(sealed: Uint8Array<ArrayBuffer>, code: string): Promise<Uint8Array<ArrayBuffer>> {
  const header = sealed.slice(0, HEADER);
  const rounds = header.length === HEADER ? new DataView(header.buffer).getUint32(1) : 0;
  if (header[0] !== VERSION || rounds < 1_000 || rounds > 10_000_000) throw new Error('Not a sealed biodata file.');
  const key = await keyFor(code, header.slice(5, 5 + SALT), rounds);
  const iv = header.slice(5 + SALT);
  return new Uint8Array(
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: header }, key, sealed.subarray(HEADER)),
  );
}
