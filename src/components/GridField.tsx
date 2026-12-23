import { useEffect, useRef } from 'react';
import { COUNT } from '@/deck/sections';
import { useSection } from '@/deck/store';
import { hasFinePointer, prefersReducedMotion, vars } from '@/lib/ui';

const CELL = 44; // keep in step with --cell in index.css
const TRAIL_MS = 900;
const RIPPLE_MS = 720;

interface Lit {
  c: number;
  r: number;
  t0: number;
  peak: number;
  life: number;
}

/** The trail stays out from under these: they have effects of their own. */
const OWN_EFFECTS = '.dial, .card, .key, .header, .rail';
/** Clicks on these never ripple the grid. */
const INTERACTIVE = `a, button, input, textarea, select, label, summary, [role="radio"], [role="tab"], ${OWN_EFFECTS}`;

/**
 * The background: a hairline grid (pure CSS) with a mark every fourth line. It slides a little
 * with the deck, so the floor seems to move under the panels. With a mouse, the cells you cross
 * light up and fade, and a click on empty space sends out a square ripple. The canvas only
 * draws while some cell is still fading, so an idle page runs nothing.
 */
export function GridField() {
  const current = useSection();
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const canvas = canvasRef.current;
    if (!layer || !canvas || !hasFinePointer() || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lit = new Map<number, Lit>();
    let drawn: Lit[] = [];
    let raf = 0;
    let lastCell = -1;

    const size = () => {
      const w = layer.clientWidth;
      const h = layer.clientHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (w * h * dpr * dpr > 5e6) dpr = Math.sqrt(5e6 / (w * h));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawn = [];
    };

    const alphaAt = (s: Lit, now: number) => {
      const age = now - s.t0;
      if (age < 0) return 0;
      return age >= s.life ? 0 : s.peak * Math.pow(1 - age / s.life, 1.6);
    };

    const frame = (now: number) => {
      for (const s of drawn) ctx.clearRect(s.c * CELL - 1, s.r * CELL - 1, CELL + 3, CELL + 3);
      drawn = [];
      for (const [key, s] of lit) {
        if (now - s.t0 >= s.life) {
          lit.delete(key);
          continue;
        }
        const a = alphaAt(s, now);
        if (a <= 0) continue;
        const x = s.c * CELL;
        const y = s.r * CELL;
        ctx.fillStyle = `rgba(157,140,255,${(0.09 * a).toFixed(3)})`;
        ctx.fillRect(x + 1, y + 1, CELL - 1, CELL - 1);
        ctx.strokeStyle = `rgba(198,188,255,${(0.31 * a).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL, CELL);
        drawn.push(s);
      }
      raf = lit.size ? requestAnimationFrame(frame) : 0;
    };

    const light = (c: number, r: number, peak: number, delay: number, life: number, now: number) => {
      if (c < 0 || r < 0) return;
      const key = r * 4096 + c;
      const prev = lit.get(key);
      if (prev) {
        const a = alphaAt(prev, now);
        // Never dim a brighter cell, and let a ripple flow around cells that are still lit.
        if (delay === 0 ? a >= peak : a > 0.05) return;
      }
      lit.set(key, { c, r, t0: now + delay, peak, life });
    };

    const cellAt = (e: PointerEvent): [number, number] => {
      const box = layer.getBoundingClientRect();
      return [Math.floor((e.clientX - box.left) / CELL), Math.floor((e.clientY - box.top) / CELL)];
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (e.buttons || (e.target instanceof Element && e.target.closest(OWN_EFFECTS))) {
        lastCell = -1;
        return;
      }
      const [c, r] = cellAt(e);
      const key = r * 4096 + c;
      if (key === lastCell) return;
      lastCell = key;
      const now = performance.now();
      light(c, r, 1, 0, TRAIL_MS, now);
      light(c - 1, r, 0.26, 0, TRAIL_MS * 0.7, now);
      light(c + 1, r, 0.26, 0, TRAIL_MS * 0.7, now);
      light(c, r - 1, 0.26, 0, TRAIL_MS * 0.7, now);
      light(c, r + 1, 0.26, 0, TRAIL_MS * 0.7, now);
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return;
      const [c, r] = cellAt(e);
      const now = performance.now();
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const ring = Math.max(Math.abs(dx), Math.abs(dy));
          light(c + dx, r + dy, 0.95 * (1 - ring / 4), ring * 70, RIPPLE_MS, now);
        }
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onLeave = () => {
      lastCell = -1;
    };

    size();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="gridfield" aria-hidden="true">
      <div ref={layerRef} className="gridfield-layer" style={vars({ '--gi': current, '--n': COUNT })}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
