import type { ReactNode } from 'react';
import { indexOf, pad2, SECTIONS, type SectionId } from '@/deck/sections';
import { d } from '@/lib/ui';

/** Eyebrow ("03 · Experience") and the panel's heading, which the deck focuses after a move. */
export function SectionHead({ id, children, aside }: { id: SectionId; children: ReactNode; aside?: ReactNode }) {
  const i = indexOf(id);
  return (
    <header className="sec-head">
      <p className="eyebrow" data-in style={d(0)}>
        <b>{pad2(i + 1)}</b>
        {SECTIONS[i]!.label}
      </p>
      <h2 id={`${id}-title`} className="h2" tabIndex={-1} data-in style={d(1)}>
        {children}
      </h2>
      {aside ? (
        <p className="sec-aside" data-in style={d(2)}>
          {aside}
        </p>
      ) : null}
    </header>
  );
}
