import { describe, expect, it } from 'vitest';
import { angleAt, mod, roleAt, roleAtTop, turnTo } from '@/components/dial-math';

describe('dial maths', () => {
  it('wraps angles into range', () => {
    expect(mod(-30, 360)).toBe(330);
    expect(mod(725, 360)).toBe(5);
  });

  it('measures angles clockwise from 12 o’clock', () => {
    expect(angleAt(0, -10, 0, 0)).toBeCloseTo(0);
    expect(angleAt(10, 0, 0, 0)).toBeCloseTo(90);
    expect(angleAt(0, 10, 0, 0)).toBeCloseTo(180);
    expect(angleAt(-10, 0, 0, 0)).toBeCloseTo(270);
  });

  it('turns the short way to a segment', () => {
    expect(turnTo(0, 1, 120)).toBe(-120);
    expect(turnTo(0, 2, 120)).toBe(120);
    expect(turnTo(-120, 0, 120)).toBe(0);
    expect(turnTo(360, 1, 120)).toBe(240); // keeps counting instead of spinning back
  });

  it('knows which segment sits under the pointer', () => {
    expect(roleAtTop(0, 120, 3)).toBe(0);
    expect(roleAtTop(-120, 120, 3)).toBe(1);
    expect(roleAtTop(120, 120, 3)).toBe(2);
    expect(roleAtTop(-170, 120, 3)).toBe(1);
    expect(roleAtTop(-190, 120, 3)).toBe(2);
  });

  it('maps a tap to the segment drawn there', () => {
    expect(roleAt(120, 0, 120, 3)).toBe(1);
    expect(roleAt(0, -120, 120, 3)).toBe(1);
    expect(roleAt(250, 0, 120, 3)).toBe(2);
  });
});
