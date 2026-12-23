import { describe, expect, it } from 'vitest';
import { createWheelGate } from '@/deck/wheel';

/** Feed a stream of wheel events (delta every `every` ms for `ms` ms) and count the moves. */
function feed(gate: ReturnType<typeof createWheelGate>, delta: number, from: number, ms: number, every = 16) {
  const moves: number[] = [];
  for (let t = from; t < from + ms; t += every) {
    const dir = gate(delta, t);
    if (dir) moves.push(dir);
  }
  return moves;
}

describe('wheel gate', () => {
  it('moves once for one flick', () => {
    expect(feed(createWheelGate(), 24, 0, 300)).toEqual([1]);
  });

  it('ignores a small nudge', () => {
    const gate = createWheelGate();
    expect(gate(12, 0)).toBe(0);
    expect(gate(12, 400)).toBe(0); // the pause reset the sum
  });

  it('keeps one move through a long trackpad tail', () => {
    // Inertia keeps sending events for well over the lock time; it is still one gesture.
    expect(feed(createWheelGate(), 8, 0, 1600)).toEqual([1]);
  });

  it('moves again after the wheel goes quiet', () => {
    const gate = createWheelGate();
    expect(feed(gate, 30, 0, 100)).toEqual([1]);
    expect(feed(gate, -30, 1200, 100)).toEqual([-1]);
  });

  it('waits out the lock even after a quiet gap', () => {
    const gate = createWheelGate();
    expect(gate(40, 0)).toBe(1);
    expect(gate(40, 400)).toBe(0); // quiet for 400 ms, but the 850 ms lock still holds
    expect(gate(40, 1300)).toBe(1);
  });
});
