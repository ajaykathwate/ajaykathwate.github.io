import { useState, type KeyboardEvent } from 'react';
import { CountUp } from '@/components/CountUp';
import { mod, turnTo } from '@/components/dial-math';
import { ArrowRight } from '@/components/icons';
import { RoleDial } from '@/components/RoleDial';
import { hero, profile, roles, stats } from '@/content/resume';
import { go, useSection } from '@/deck/store';
import { d, vars } from '@/lib/ui';

const STEP = 360 / roles.length;
const MOVES: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function Home() {
  const here = useSection() === 0;
  const [dial, setDial] = useState({ sel: 0, angle: 0 });
  const role = roles[dial.sel]!;

  const choose = (k: number) => setDial((s) => (s.sel === k ? s : { sel: k, angle: turnTo(s.angle, k, STEP) }));

  const onRolesKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let k: number | undefined;
    const move = MOVES[e.key];
    if (move !== undefined) k = mod(dial.sel + move, roles.length);
    else if (e.key === 'Home') k = 0;
    else if (e.key === 'End') k = roles.length - 1;
    if (k === undefined) return;
    e.preventDefault();
    choose(k);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[k]?.focus();
  };

  return (
    <div className="home">
      <div className="home-copy">
        <p className="eyebrow eyebrow-plain" data-in style={d(0)}>
          <i className="dot-live" aria-hidden="true" />
          {profile.name} · {profile.current} · {profile.location}
        </p>

        <h1 id="home-title" className="display" tabIndex={-1}>
          <span className="line" data-in style={d(1)}>
            {hero.headline[0]}
          </span>
          <span className="line stream">
            <span className="sr-only">{hero.headline[1]}</span>
            <span className="tokens" aria-hidden="true" data-count={`${hero.tokens.length} tokens`}>
              {hero.tokens.map((t, i) => (
                <span key={i} className="tok" style={vars({ '--t': i })}>
                  {t}
                </span>
              ))}
              <span className="caret" />
            </span>
          </span>
        </h1>

        <div
          className="roles"
          role="radiogroup"
          aria-label="Roles I'm open to"
          data-own-keys
          data-in
          style={d(3)}
          onKeyDown={onRolesKey}
        >
          {roles.map((r, k) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={dial.sel === k}
              tabIndex={dial.sel === k ? 0 : -1}
              className="role-chip"
              onClick={() => choose(k)}
              onFocus={() => choose(k)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') choose(k);
              }}
            >
              {r.title}
            </button>
          ))}
        </div>

        <p className="lead" data-in style={d(4)}>
          {hero.lead}
        </p>

        <div className="cta" data-in style={d(5)}>
          <button type="button" className="btn btn-primary" onClick={() => go('work')}>
            See what I&apos;ve shipped <ArrowRight className="ico-arrow" />
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => go('contact')}>
            Get in touch
          </button>
        </div>

        <dl className="stats" data-in style={d(6)}>
          {stats.map((s, k) => (
            <div key={s.label} className="stat">
              <dt>{s.label}</dt>
              <dd>
                <CountUp value={s.value} active={here} delay={460 + k * 90} />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="home-dial" data-in style={d(2)}>
        <RoleDial sel={dial.sel} angle={dial.angle} onTurn={(sel, angle) => setDial({ sel, angle })} />
        <p className="dial-hint" aria-hidden="true">
          Drag the dial · tap a role
        </p>
        <p className="dial-proof" aria-live="polite">
          <span key={role.id} className="swap">
            {role.proof}
          </span>
        </p>
      </div>
    </div>
  );
}
