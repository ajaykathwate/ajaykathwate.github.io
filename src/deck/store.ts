import { useSyncExternalStore } from 'react';
import { site } from '@/content/site';
import { COUNT, indexOf, SECTIONS } from './sections';

/**
 * Which panel is on screen. One tiny store shared by the deck, the header and the rail;
 * `go()` is the only way to move, so the URL, the title and every control stay in step.
 */

type Listener = () => void;
const listeners = new Set<Listener>();

/** The panel a URL hash points at (#about, #work, …), or Home. */
export function sectionFromHash(hash: string): number {
  const i = indexOf(hash.replace(/^#/, ''));
  return i < 0 ? 0 : i;
}

let current = typeof window === 'undefined' ? 0 : sectionFromHash(window.location.hash);

export const deck = {
  get: (): number => current,
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useSection(): number {
  return useSyncExternalStore(deck.subscribe, deck.get, deck.get);
}

export const titleFor = (i: number): string => (i === 0 ? site.title : `${SECTIONS[i]!.label} · Ajay Kathwate`);

export interface GoOptions {
  /** Leave the URL alone: it already says where to go (a hash change). */
  silent?: boolean;
}

export function go(target: number | string, opts: GoOptions = {}): void {
  const wanted = typeof target === 'number' ? target : indexOf(target);
  if (wanted < 0) return;
  const i = Math.max(0, Math.min(COUNT - 1, wanted));
  if (i === current) return;
  current = i;
  if (!opts.silent) {
    const url = i === 0 ? window.location.pathname + window.location.search : `#${SECTIONS[i]!.id}`;
    try {
      window.history.replaceState(window.history.state, '', url);
    } catch {
      // Some embedded viewers refuse history changes; the deck still moves.
    }
  }
  document.title = titleFor(i);
  listeners.forEach((listener) => listener());
}

export const next = (): void => go(current + 1);
export const prev = (): void => go(current - 1);
