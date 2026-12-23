import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/ui';

/**
 * A résumé number ("~50", "2.5+") that counts up once each time its panel comes on screen.
 * The visible digits are written straight to the element; screen readers get the plain value.
 */
export function CountUp({ value, active, delay = 380 }: { value: string; active: boolean; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value);
    if (!active || !m || prefersReducedMotion()) {
      el.textContent = value;
      return;
    }
    const [, pre = '', num = '0', post = ''] = m;
    const target = Number(num);
    const decimals = num.split('.')[1]?.length ?? 0;
    const show = (n: number) => (el.textContent = `${pre}${n.toFixed(decimals)}${post}`);
    const start = performance.now() + delay;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / 1100));
      show(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    show(0);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value, active, delay]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" />
    </>
  );
}
