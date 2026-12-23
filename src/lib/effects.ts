import { useEffect, type RefObject } from 'react';
import { hasFinePointer, prefersReducedMotion } from './ui';

/**
 * Cursor spotlight for every `.spot` card: one passive listener that tells the card under the
 * mouse where the pointer is (`--mx`, `--my`). CSS draws the glow; nothing runs between moves.
 */
export function useSpotlight(): void {
  useEffect(() => {
    if (!hasFinePointer()) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
      const card = e.target.closest<HTMLElement>('.spot');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
      card.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789<>/_';

/**
 * Writes `text` into the element, decoding it from random glyphs (≈ 0.4 s, then it stops).
 * It writes `textContent` directly, so give the element no React children, and keep a
 * screen-reader copy of the text elsewhere.
 */
export function useDecode(ref: RefObject<HTMLElement | null>, text: string): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!el.textContent || prefersReducedMotion()) {
      el.textContent = text;
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      const fixed = Math.floor(t * text.length);
      let out = text.slice(0, fixed);
      for (let i = fixed; i < text.length; i++) {
        out += text[i] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [ref, text]);
}
