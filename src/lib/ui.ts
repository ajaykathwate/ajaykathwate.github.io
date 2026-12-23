import type { CSSProperties } from 'react';

/** Stagger index for an element that animates in with its panel (`data-in`). */
export const d = (n: number): CSSProperties => ({ '--d': n }) as CSSProperties;

/** CSS custom properties as a style object. */
export const vars = (v: Record<`--${string}`, string | number>): CSSProperties => v as CSSProperties;

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A mouse or trackpad: the only pointers that get hover effects. */
export const hasFinePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
