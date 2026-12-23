export interface WheelGateOptions {
  /** Wheel distance (px) that counts as one gesture. */
  threshold: number;
  /** After a move, ignore the wheel for at least this long… */
  lockMs: number;
  /** …and until it has been quiet for this long (a trackpad's inertial tail). */
  quietMs: number;
}

export const WHEEL_DEFAULTS: WheelGateOptions = { threshold: 36, lockMs: 850, quietMs: 220 };

/**
 * One wheel gesture moves one panel. Deltas add up until they pass the threshold; then the gate
 * stays shut until the gesture has gone quiet and the lock time has passed, so one flick of a
 * trackpad can't skip three panels. Returns the direction to move, or 0.
 */
export function createWheelGate(opts: WheelGateOptions = WHEEL_DEFAULTS) {
  let acc = 0;
  let lastAt = -Infinity;
  let locked = false;
  let unlockAt = 0;
  return (delta: number, now: number): -1 | 0 | 1 => {
    if (locked) {
      if (now - lastAt > opts.quietMs && now >= unlockAt) locked = false;
      else {
        lastAt = now;
        return 0;
      }
    }
    if (now - lastAt > opts.quietMs) acc = 0;
    lastAt = now;
    acc += delta;
    if (Math.abs(acc) < opts.threshold) return 0;
    const dir = acc > 0 ? 1 : -1;
    acc = 0;
    locked = true;
    unlockAt = now + opts.lockMs;
    return dir;
  };
}

/** The closest ancestor of `el` (below `stop`) that can still scroll vertically in the direction of `dy`. */
export function scrollableAncestor(el: Element | null, dy: number, stop: Element | null): HTMLElement | null {
  for (let node: Element | null = el; node && node !== stop; node = node.parentElement) {
    if (!(node instanceof HTMLElement)) continue;
    if (!/(auto|scroll)/.test(getComputedStyle(node).overflowY)) continue;
    if (node.scrollHeight <= node.clientHeight + 1) continue;
    if (dy > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return node;
    if (dy < 0 && node.scrollTop > 0) return node;
  }
  return null;
}
