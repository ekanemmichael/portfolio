import { useEffect, useRef } from "react";
import { reducedMotion } from "@/hooks/useCanvas";

/** Counts up to a value like "500+" the first time it is seen. */
export const Count = ({ value }: { value: string }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const end = parseInt(value, 10);
    if (!el || !end || reducedMotion()) return;
    let frame = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        el.textContent = t < 1 ? String(Math.round(end * (1 - (1 - t) ** 4))) : value;
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <><span className="sr-only">{value}</span><span ref={ref} aria-hidden>{value}</span></>;
};
