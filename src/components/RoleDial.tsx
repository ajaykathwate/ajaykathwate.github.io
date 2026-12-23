import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { roles } from '@/content/resume';
import { pad2 } from '@/deck/sections';
import { vars } from '@/lib/ui';
import { angleAt, arc, mod, polar, roleAt, roleAtTop, turnTo } from './dial-math';

const C = 220; // centre of the 440 × 440 viewBox
const COUNT = roles.length;
const STEP = 360 / COUNT;
const HALF = STEP / 2 - 8; // half the angle a segment arc covers

const ticks = Array.from({ length: 72 }, (_, i) => {
  const major = i % 6 === 0;
  const [x0, y0] = polar(C, C, major ? 193 : 200, i * 5);
  const [x1, y1] = polar(C, C, 209, i * 5);
  return { major, d: `M${x0.toFixed(2)} ${y0.toFixed(2)}L${x1.toFixed(2)} ${y1.toFixed(2)}` };
});

function Ticks({ accent = false }: { accent?: boolean }) {
  return (
    <g className={accent ? 'dial-ticks dial-ticks-lit' : 'dial-ticks'}>
      {ticks.map((t, i) => (
        <path key={i} d={t.d} data-major={t.major ? '' : undefined} />
      ))}
    </g>
  );
}

interface Drag {
  id: number;
  last: number;
  rot: number;
  x: number;
  y: number;
  moved: boolean;
}

/**
 * The hero's rotary dial: one segment per role Ajay is aiming for, a fixed pointer at the top,
 * and the role under the pointer in the middle. Drag it to turn, tap a segment to jump to it, or
 * tap the centre for the next one; it always settles on a role. The role chips next to the
 * headline are the accessible control for the same state, so the dial itself is decorative.
 */
export function RoleDial({
  sel,
  angle,
  onTurn,
}: {
  sel: number;
  angle: number;
  onTurn: (sel: number, angle: number) => void;
}) {
  const drag = useRef<Drag | null>(null);
  const [live, setLive] = useState<number | null>(null);
  const shown = live ?? sel;
  const role = roles[shown]!;

  const pointerAngle = (el: HTMLElement, e: ReactPointerEvent) => {
    const r = el.getBoundingClientRect();
    return angleAt(e.clientX, e.clientY, r.left + r.width / 2, r.top + r.height / 2);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      last: pointerAngle(e.currentTarget, e),
      rot: angle,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const el = e.currentTarget;
    if (!g.moved) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5) return;
      g.moved = true;
      el.dataset.dragging = '';
    }
    const a = pointerAngle(el, e);
    let step = a - g.last;
    if (step > 180) step -= 360;
    else if (step < -180) step += 360;
    g.last = a;
    g.rot += step;
    el.style.setProperty('--rot', `${g.rot}deg`);
    setLive(roleAtTop(g.rot, STEP, COUNT));
  };

  const finish = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    drag.current = null;
    const el = e.currentTarget;
    delete el.dataset.dragging;
    let k: number;
    let target: number;
    if (g.moved) {
      k = roleAtTop(g.rot, STEP, COUNT);
      target = turnTo(g.rot, k, STEP);
    } else {
      if (cancelled) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const reach = Math.hypot(e.clientX - cx, e.clientY - cy) / (r.width / 2);
      k = reach < 0.62 ? mod(sel + 1, COUNT) : roleAt(angleAt(e.clientX, e.clientY, cx, cy), angle, STEP, COUNT);
      target = turnTo(angle, k, STEP);
    }
    // Set it here too: if the dial snaps back to where it started, React sees no change to write.
    el.style.setProperty('--rot', `${target}deg`);
    setLive(null);
    onTurn(k, target);
  };

  return (
    <div
      className="dial"
      aria-hidden="true"
      data-no-swipe
      style={vars({ '--rot': `${angle}deg` })}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, false)}
      onPointerCancel={(e) => finish(e, true)}
    >
      <svg viewBox="0 0 440 440" focusable="false">
        <defs>
          <linearGradient id="dial-win-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="dial-win" maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="440">
            <rect x="0" y="0" width="440" height="96" fill="url(#dial-win-g)" />
          </mask>
          <radialGradient id="dial-glow">
            <stop offset="0" stopColor="#9d8cff" stopOpacity="0.38" />
            <stop offset="1" stopColor="#9d8cff" stopOpacity="0" />
          </radialGradient>
          {roles.map((r, k) => (
            <path key={r.id} id={`dial-lp-${k}`} d={arc(C, C, 161, k * STEP - HALF - 4, k * STEP + HALF + 4)} />
          ))}
        </defs>

        <circle className="dial-face" cx={C} cy={C} r={214} />
        <path className="dial-window" d={arc(C, C, 178, -HALF, HALF)} />
        <circle cx={C} cy={34} r={34} fill="url(#dial-glow)" />

        <g className="dial-settle">
          <g className="dial-rotor">
            <Ticks />
            {roles.map((r, k) => (
              <path
                key={r.id}
                className="dial-seg"
                data-on={k === shown ? '' : undefined}
                d={arc(C, C, 178, k * STEP - HALF, k * STEP + HALF)}
              />
            ))}
            {roles.map((r, k) => {
              const [x, y] = polar(C, C, 178, k * STEP);
              return (
                <circle key={r.id} className="dial-node" data-on={k === shown ? '' : undefined} cx={x} cy={y} r={3} />
              );
            })}
            {roles.map((r, k) => (
              <text key={r.id} className="dial-label" data-on={k === shown ? '' : undefined}>
                <textPath href={`#dial-lp-${k}`} startOffset="50%" textAnchor="middle">
                  {r.title.toUpperCase()}
                </textPath>
              </text>
            ))}
            <circle className="dial-dash" cx={C} cy={C} r={149} />
          </g>
        </g>

        {/* The ticks passing under the pointer light up: an accent copy of the ring, seen through a fixed window. */}
        <g mask="url(#dial-win)">
          <g className="dial-settle">
            <g className="dial-rotor">
              <Ticks accent />
            </g>
          </g>
        </g>

        <circle className="dial-disc" cx={C} cy={C} r={139} />
        <path className="dial-needle" d="M220 14V50" />
        <path className="dial-pointer" d="M213.5 2.5h13L220 12z" />
      </svg>

      <div className="dial-core">
        <span className="dial-idx">
          {pad2(shown + 1)} <i>/</i> {pad2(COUNT)}
        </span>
        <span key={`t${shown}`} className="dial-title swap">
          {role.title}
        </span>
        <span key={`s${shown}`} className="dial-stat swap">
          {role.stat}
        </span>
      </div>
    </div>
  );
}
