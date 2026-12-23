import { useRef } from 'react';
import { COUNT, pad2, SECTIONS } from '@/deck/sections';
import { go, next, prev, useSection } from '@/deck/store';
import { useDecode } from '@/lib/effects';
import { vars } from '@/lib/ui';
import { ArrowLeft, ArrowRight } from './icons';

/** The timeline along the bottom: where you are, every stop, and the way forward and back. */
export function Rail() {
  const current = useSection();
  const label = SECTIONS[current]!.label;
  const labelRef = useRef<HTMLSpanElement>(null);
  useDecode(labelRef, label);
  const first = current === 0;
  const last = current === COUNT - 1;

  return (
    <nav className="rail" aria-label="Deck">
      <div className="rail-status">
        <span className="rail-count" aria-hidden="true">
          <span className="rail-now">{pad2(current + 1)}</span>
          <span className="rail-of">/ {pad2(COUNT)}</span>
        </span>
        <span className="rail-label" ref={labelRef} aria-hidden="true" />
        <span className="sr-only" aria-live="polite">
          Section {current + 1} of {COUNT}: {label}
        </span>
      </div>

      <ol className="rail-track" style={vars({ '--p': current / (COUNT - 1) })}>
        {SECTIONS.map((s, k) => (
          <li key={s.id}>
            <button
              type="button"
              className="rail-node"
              aria-current={k === current ? 'step' : undefined}
              data-done={k < current ? '' : undefined}
              onClick={() => go(k)}
            >
              <span className="rail-dot" aria-hidden="true" />
              <span className="rail-name">{s.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="rail-ctrl">
        <span className="rail-hint" aria-hidden="true" data-show={first ? '' : undefined}>
          Scroll <kbd>←</kbd>
          <kbd>→</kbd>
        </span>
        <button type="button" className="round" onClick={prev} aria-disabled={first} aria-label="Previous section">
          <ArrowLeft />
        </button>
        <button type="button" className="round" onClick={next} aria-disabled={last} aria-label="Next section">
          <ArrowRight />
        </button>
      </div>
    </nav>
  );
}
