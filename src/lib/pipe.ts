import type { Scene } from "@/hooks/useCanvas";

const COLORS = ["#ff5a1f", "#ff3578", "#c944e6", "#5b74ff"];

/** Data moving through four steps: it enters scattered and leaves in order. */
export const createPipe = (ctx: CanvasRenderingContext2D): Scene => {
  let w = 0;
  let h = 0;
  const bits = Array.from({ length: 170 }, () => ({
    t: Math.random(), lane: Math.random() * 2 - 1, speed: 0.05 + Math.random() * 0.05, phase: Math.random() * 7,
  }));
  let clock = 0;

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const mid = h / 2;
    for (const b of bits) {
      const step = Math.min(3, Math.floor(b.t * 4));
      const chaos = (1 - b.t) ** 1.5;
      const y = mid + (b.lane * 0.8 + Math.sin(clock * 2 + b.phase) * 0.2) * chaos * (mid - 4);
      ctx.globalAlpha = Math.min(1, b.t * 12, (1 - b.t) * 12);
      ctx.fillStyle = COLORS[step];
      ctx.beginPath();
      ctx.arc(b.t * w, y, 1.7, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Step markers line up with the 4-column grid (2rem gaps)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = COLORS[i];
      ctx.beginPath();
      ctx.arc((i * (w + 32)) / 4 + 8, mid, 8, 0, 7);
      ctx.fill();
    }
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
    },
    frame(dt) {
      clock += dt;
      for (const b of bits) b.t = (b.t + b.speed * dt * 1.6) % 1;
      draw();
    },
    still: draw,
  };
};
