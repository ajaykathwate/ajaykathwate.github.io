import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { COUNT, SECTIONS, type SectionId } from './sections';
import { deck, go, next, prev, sectionFromHash, titleFor, useSection } from './store';
import { createWheelGate, scrollableAncestor } from './wheel';

/**
 * The horizontal deck: one full-screen panel per section on a track that glides sideways.
 * A wheel gesture, a swipe, the arrow keys, the rail or the header move exactly one step.
 * Panels that aren't on screen are inert, and nothing runs while nobody touches anything.
 */
export function Deck({ render }: { render: (id: SectionId) => ReactNode }) {
  const current = useSection();
  const deckRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // The first panel waits two frames before it counts as "current", so its content animates in.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  // Focus must not be stranded in a panel that just went inert: hand it to the new panel's heading.
  const shownRef = useRef(current);
  useEffect(() => {
    if (shownRef.current === current) return;
    shownRef.current = current;
    const root = deckRef.current;
    if (!root) return;
    const active = document.activeElement;
    const lost = !active || active === document.body || (root.contains(active) && active.closest('[inert]') !== null);
    if (!lost) return;
    root
      .querySelector<HTMLElement>(`[data-section="${SECTIONS[current]!.id}"] :is(h1, h2)[tabindex="-1"]`)
      ?.focus({ preventScroll: true });
  }, [current]);

  // A deep link (#work) opens on its panel; the title follows.
  useEffect(() => {
    document.title = titleFor(deck.get());
    const onHash = () => go(sectionFromHash(window.location.hash), { silent: true });
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Wheel: one gesture, one panel. Inner areas that can still scroll get the wheel first.
  useEffect(() => {
    const gate = createWheelGate();
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch-zoom
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const target = e.target instanceof Element ? e.target : null;
      if (!horizontal && scrollableAncestor(target, e.deltaY, deckRef.current)) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dir = gate((horizontal ? e.deltaX : e.deltaY) * unit, performance.now());
      if (dir) go(deck.get() + dir);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  // Keyboard: ← → PageUp PageDown Space Home End move; ↑ ↓ scroll a tall panel first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target instanceof Element ? e.target : document.body;
      if (t.closest('input, textarea, select, [contenteditable="true"]')) return;
      // Widgets with their own arrow keys (the role switch, tabs, the skills keyboard).
      const own = t.closest('[data-own-keys]') !== null;
      const scrollInner = (dir: 1 | -1): boolean => {
        const root = deckRef.current;
        const inner = root?.querySelector(`[data-section="${SECTIONS[deck.get()]!.id}"] .panel-inner`) ?? null;
        const from = root?.contains(t) ? t : inner;
        const el = scrollableAncestor(from, dir, root);
        if (!el) return false;
        el.scrollBy({ top: dir * 140, behavior: 'smooth' });
        return true;
      };
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowLeft':
          if (own) return;
          e.preventDefault();
          if (e.key === 'ArrowRight') next();
          else prev();
          break;
        case 'PageDown':
          e.preventDefault();
          next();
          break;
        case 'PageUp':
          e.preventDefault();
          prev();
          break;
        case 'ArrowDown':
        case 'ArrowUp': {
          if (own) return;
          const dir = e.key === 'ArrowDown' ? 1 : -1;
          e.preventDefault();
          if (!scrollInner(dir)) {
            if (dir > 0) next();
            else prev();
          }
          break;
        }
        case ' ':
          if (t.closest('button, a, summary, [role="button"], [role="radio"], [role="tab"]')) return;
          e.preventDefault();
          if (e.shiftKey) prev();
          else next();
          break;
        case 'Home':
        case 'End':
          if (own) return;
          e.preventDefault();
          go(e.key === 'Home' ? 0 : COUNT - 1);
          break;
        default:
          break;
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Touch and pen: the track follows the finger, then settles on a panel.
  useEffect(() => {
    const root = deckRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    let drag: { id: number; x: number; y: number; t: number; dx: number; sideways: boolean } | null = null;
    let swallowClick = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [data-no-swipe]')) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, sideways: false };
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.sideways) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          drag.sideways = true;
          track.dataset.dragging = '';
        } else if (Math.abs(dy) > 12) {
          drag = null;
          return;
        } else return;
      }
      const i = deck.get();
      // Resist past the first and the last panel.
      const d = (i === 0 && dx > 0) || (i === COUNT - 1 && dx < 0) ? dx * 0.3 : dx;
      drag.dx = d;
      track.style.setProperty('--drag', `${d}px`);
    };
    const end = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.sideways) return;
      delete track.dataset.dragging;
      track.style.setProperty('--drag', '0px');
      if (Math.abs(d.dx) > 8) {
        swallowClick = true;
        window.setTimeout(() => (swallowClick = false), 60);
      }
      const v = d.dx / Math.max(1, performance.now() - d.t);
      const far = Math.min(90, window.innerWidth * 0.18);
      if (d.dx < -far || v < -0.45) next();
      else if (d.dx > far || v > 0.45) prev();
    };
    const click = (e: MouseEvent) => {
      if (!swallowClick) return;
      e.preventDefault();
      e.stopPropagation();
      swallowClick = false;
    };
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('click', click, true);
    return () => {
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', end);
      root.removeEventListener('pointercancel', end);
      root.removeEventListener('click', click, true);
    };
  }, []);

  return (
    <main ref={deckRef} className="deck" aria-label="Ajay Kathwate, portfolio">
      <div ref={trackRef} className="track" style={{ '--i': current, '--n': COUNT } as CSSProperties}>
        {SECTIONS.map((s, k) => {
          const offset = Math.max(-1, Math.min(1, k - current));
          const here = k === current;
          return (
            <section
              key={s.id}
              className="panel"
              data-section={s.id}
              data-active={ready && here ? '' : undefined}
              aria-labelledby={`${s.id}-title`}
              inert={!here}
              style={{ '--o': offset, '--ao': Math.abs(offset) } as CSSProperties}
            >
              <div className="panel-inner">
                <div className="frame">{render(s.id)}</div>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
