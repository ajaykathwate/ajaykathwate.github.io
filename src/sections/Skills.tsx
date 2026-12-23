import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { SectionHead } from '@/components/SectionHead';
import { places, skillGroups, usedAt, type PlaceId, type Skill } from '@/content/resume';
import { d, hasFinePointer } from '@/lib/ui';

const ALL = skillGroups.flatMap((g) => g.items.map((name) => ({ name: name as Skill, group: g.label })));
const INDEX = new Map<Skill, number>(ALL.map((s, i) => [s.name, i]));
const GROUP = new Map<Skill, string>(ALL.map((s) => [s.name, s.group]));
const PLACE_IDS = Object.keys(places) as PlaceId[];
const FILTERS = ['all', ...PLACE_IDS] as const;
type Filter = (typeof FILTERS)[number];
const countAt = (p: PlaceId) => ALL.filter((s) => usedAt[s.name]?.includes(p)).length;
const MOVES: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Arrow-key movement through a list of `n` items; undefined when the key isn't a move. */
function step(key: string, at: number, n: number): number | undefined {
  const move = MOVES[key];
  if (move !== undefined) return (at + move + n) % n;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return undefined;
}

export function Skills() {
  const [place, setPlace] = useState<Filter>('all');
  const [pick, setPick] = useState<Skill>('Amazon Bedrock');
  const [hover, setHover] = useState<Skill | null>(null);
  const [focus, setFocus] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const shown = hover ?? pick;
  const where = usedAt[shown] ?? [];

  // Keys glow by how close the mouse is. Positions are cached and re-measured now and then.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || !hasFinePointer()) return;
    let keys: { el: HTMLElement; x: number; y: number }[] = [];
    let measuredAt = 0;
    const measure = () => {
      keys = Array.from(board.querySelectorAll<HTMLElement>('.key'), (el) => {
        const r = el.getBoundingClientRect();
        return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      measuredAt = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (performance.now() - measuredAt > 400) measure();
      for (const k of keys) {
        const v = Math.max(0, 1 - Math.hypot(e.clientX - k.x, e.clientY - k.y) / 150);
        k.el.style.setProperty('--near', (v * v).toFixed(3));
      }
    };
    const leave = () => {
      for (const k of keys) k.el.style.setProperty('--near', '0');
    };
    board.addEventListener('pointermove', move, { passive: true });
    board.addEventListener('pointerleave', leave);
    return () => {
      board.removeEventListener('pointermove', move);
      board.removeEventListener('pointerleave', leave);
    };
  }, []);

  const onBoardKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = step(e.key, focus, ALL.length);
    if (k === undefined) return;
    e.preventDefault();
    setFocus(k);
    boardRef.current?.querySelectorAll<HTMLElement>('.key')[k]?.focus();
  };

  const onFilterKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = step(e.key, FILTERS.indexOf(place), FILTERS.length);
    if (k === undefined) return;
    e.preventDefault();
    filterBy(FILTERS[k]!);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[k]?.focus();
  };

  const choose = (name: Skill) => {
    setPick(name);
    setFocus(INDEX.get(name) ?? 0);
  };

  // A place filter also points the detail card at something used there.
  const filterBy = (p: Filter) => {
    setPlace(p);
    if (p !== 'all' && !usedAt[pick]?.includes(p)) {
      const first = ALL.find((s) => usedAt[s.name]?.includes(p));
      if (first) choose(first.name);
    }
  };

  return (
    <div className="skills">
      <div className="skills-side">
        <SectionHead id="skills" aside="Everything on my résumé. Pick a place to light up what I used there.">
          The <em>toolkit.</em>
        </SectionHead>

        <div
          className="filters"
          role="radiogroup"
          aria-label="Show what I used at"
          data-own-keys
          data-in
          style={d(3)}
          onKeyDown={onFilterKey}
        >
          {FILTERS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={place === p}
              tabIndex={place === p ? 0 : -1}
              className="filter"
              onClick={() => filterBy(p)}
            >
              {p === 'all' ? 'All' : places[p].short}
              <span className="filter-n">{p === 'all' ? ALL.length : countAt(p)}</span>
            </button>
          ))}
        </div>

        <div className="skill-card card" data-in style={d(4)}>
          <p className="label">{GROUP.get(shown)}</p>
          <p key={shown} className="skill-name swap" aria-live="polite">
            {shown}
          </p>
          {where.length ? (
            <ul className="skill-where" aria-label="Where I used it">
              {where.map((p) => (
                <li key={p}>
                  <span className="skill-place">{places[p].name}</span>
                  <span className="skill-detail">{places[p].detail}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="skill-none">Listed under Technical Skills on my résumé.</p>
          )}
        </div>
      </div>

      <div
        ref={boardRef}
        className="board"
        role="group"
        aria-label="Skills"
        data-own-keys
        data-in
        style={d(2)}
        onKeyDown={onBoardKey}
        onPointerLeave={() => setHover(null)}
      >
        {skillGroups.map((g) => (
          <div key={g.id} className="kgroup" role="group" aria-labelledby={`kg-${g.id}`}>
            <p id={`kg-${g.id}`} className="kgroup-label">
              {g.label}
              <span aria-hidden="true">{g.items.length}</span>
            </p>
            <div className="kgroup-keys">
              {g.items.map((name: Skill) => {
                const k = INDEX.get(name) ?? 0;
                const lit = place !== 'all' && !!usedAt[name]?.includes(place);
                return (
                  <button
                    key={name}
                    type="button"
                    className="key"
                    aria-pressed={pick === name}
                    tabIndex={k === focus ? 0 : -1}
                    data-lit={lit ? '' : undefined}
                    data-dim={place !== 'all' && !lit ? '' : undefined}
                    onClick={() => choose(name)}
                    onFocus={() => choose(name)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setHover(name);
                    }}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
