import '@fontsource-variable/geist';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './styles.css';
import sealedUrl from '../docs/archive/old/misc/scratch/unused/cache-0001.bin?url';
import { unpack } from './payload';
import { unseal } from './sealed';
import { showBiodata, showMessage, showOpening } from './view';

const code = new URLSearchParams(location.search).get('code') ?? '';

/** Without the code nothing is fetched; with it, the sealed file is fetched and opened in the browser. */
async function open(root: HTMLElement): Promise<void> {
  if (!code.trim()) return showMessage(root, 'closed');
  showOpening(root);
  let sealed: Uint8Array<ArrayBuffer>;
  try {
    const response = await fetch(sealedUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    sealed = new Uint8Array(await response.arrayBuffer());
  } catch {
    return showMessage(root, 'offline', () => void open(root));
  }
  let plain: Uint8Array<ArrayBuffer>;
  try {
    plain = await unseal(sealed, code);
  } catch {
    return showMessage(root, 'wrong');
  }
  const { contents, images } = unpack(plain);
  showBiodata(root, contents, images);
}

const root = document.querySelector<HTMLElement>('#app');
if (root) void open(root);
