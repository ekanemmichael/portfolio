import { useEffect, useRef } from "react";

export interface Scene {
  resize(width: number, height: number): void;
  /** Advance by dt seconds and draw. */
  frame(dt: number): void;
  /** Draw one representative frame, for people who prefer reduced motion. */
  still(): void;
  pointer?(x: number, y: number, pressed: boolean, type: string): void;
  leave?(): void;
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs a scene on a canvas that fills its parent. Only animates while on screen. */
export const useCanvas = (create: (ctx: CanvasRenderingContext2D) => Scene) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const factory = useRef(create);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;

    const scene = factory.current(ctx);
    const still = reducedMotion();
    const abort = new AbortController();
    const { signal } = abort;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      scene.frame(Math.min((now - last) / 1000, 0.04));
      last = now;
      frame = requestAnimationFrame(tick);
    };

    const sizes = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = box;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize(w, h);
      if (still) scene.still();
    });
    sizes.observe(box);

    const views = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (still || !entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    views.observe(box);

    const theme = new MutationObserver(() => still && scene.still());
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    if (!still) {
      const move = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        scene.pointer?.(e.clientX - r.left, e.clientY - r.top, e.buttons > 0, e.pointerType);
      };
      const leave = () => scene.leave?.();
      box.addEventListener("pointermove", move, { signal });
      box.addEventListener("pointerdown", move, { signal });
      box.addEventListener("pointerup", (e) => (e.pointerType === "mouse" ? move(e) : leave()), { signal });
      box.addEventListener("pointercancel", leave, { signal });
      box.addEventListener("pointerleave", leave, { signal });
    }

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      theme.disconnect();
      abort.abort();
    };
  }, []);

  return ref;
};

/** Text colour of the current theme, as "r, g, b". */
export const ink = () => (document.documentElement.dataset.theme === "light" ? "12, 12, 14" : "255, 255, 255");
