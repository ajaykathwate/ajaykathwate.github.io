/**
 * Geometry for the role dial. Angles are degrees, clockwise from 12 o'clock. Segment k sits at
 * k × step on the dial; turning the dial by `rotation` moves every segment by that much.
 */

export const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** The angle of point (x, y) around the centre (cx, cy), 0 ≤ angle < 360. */
export function angleAt(x: number, y: number, cx: number, cy: number): number {
  return mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360);
}

/** The rotation nearest to `current` that brings segment `index` under the top pointer. */
export function turnTo(current: number, index: number, step: number): number {
  const diff = mod(-index * step - current + 180, 360) - 180;
  return current + diff;
}

/** The segment under the top pointer at this rotation. */
export function roleAtTop(rotation: number, step: number, count: number): number {
  return mod(Math.round(-rotation / step), count);
}

/** The segment drawn at screen angle `theta` when the dial is turned by `rotation`. */
export function roleAt(theta: number, rotation: number, step: number, count: number): number {
  return mod(Math.round((theta - rotation) / step), count);
}

/** A point on a circle, for SVG paths. */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

/** An SVG arc from angle a0 to a1 (clockwise; a1 > a0, at most 180° apart unless `large`). */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
