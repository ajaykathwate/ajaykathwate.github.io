import { useState, type KeyboardEvent } from 'react';
import { SectionHead } from '@/components/SectionHead';
import { experience } from '@/content/resume';
import { pad2 } from '@/deck/sections';
import { Rich } from '@/lib/Rich';
import { d, vars } from '@/lib/ui';

const MOVES: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

export function Experience() {
  const [i, setI] = useState(0);
  const role = experience[i]!;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = experience.length;
    const move = MOVES[e.key];
    let k: number | undefined;
    if (move !== undefined) k = (i + move + n) % n;
    else if (e.key === 'Home') k = 0;
    else if (e.key === 'End') k = n - 1;
    if (k === undefined) return;
    e.preventDefault();
    setI(k);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[k]?.focus();
  };

  return (
    <div className="xp">
      <div className="xp-side">
        <SectionHead id="experience">
          Where I&apos;ve <em>shipped.</em>
        </SectionHead>
        <div
          className="xp-tabs"
          role="tablist"
          aria-label="Roles"
          aria-orientation="vertical"
          data-own-keys
          data-in
          style={d(2)}
          onKeyDown={onKey}
        >
          {experience.map((r, k) => (
            <button
              key={r.id}
              id={`xp-tab-${r.id}`}
              type="button"
              role="tab"
              aria-selected={k === i}
              aria-controls="xp-panel"
              tabIndex={k === i ? 0 : -1}
              className="xp-tab"
              onClick={() => setI(k)}
            >
              <span className="xp-when">
                {r.end === 'Present' ? <i className="dot-live" aria-hidden="true" /> : null}
                {r.start} – {r.end}
              </span>
              <span className="xp-title">{r.title}</span>
              <span className="xp-co">
                {r.company} · {r.location}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div
        id="xp-panel"
        role="tabpanel"
        aria-labelledby={`xp-tab-${role.id}`}
        tabIndex={0}
        className="xp-main"
        data-in
        style={d(2)}
      >
        <div key={`m-${role.id}`} className="xp-meta">
          <p className="xp-context">
            <span className="label">Context</span>
            {role.context}
          </p>
          <ul className="chips" aria-label="Stack">
            {role.stack.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
        </div>
        <ol key={role.id} className="xp-list">
          {role.bullets.map((b, k) => (
            <li key={b.title} className="xp-card card spot" style={vars({ '--k': k })}>
              <span className="xp-idx">{pad2(k + 1)}</span>
              <h3 className="xp-h">{b.title}</h3>
              <p className="xp-p">
                <Rich text={b.text} />
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
