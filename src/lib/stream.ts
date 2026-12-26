import type { Scene } from "@/hooks/useCanvas";

/**
 * Hero particle stream. Particles burst out of the logo, then follow the flow of an
 * ideal fluid around a cylinder, so the stream parts around the logo and closes again.
 * The pointer pulls particles in, and scatters them while pressed.
 */
interface Particle { x: number; y: number; vx: number; vy: number; speed: number; age: number }

const COLORS = ["#ff5a1f", "#ff4a3d", "#ff3578", "#e83bd0", "#9a4dff", "#5b74ff"];

export const createStream = (ctx: CanvasRenderingContext2D): Scene => {
  let w = 0;
  let h = 0;
  let area = { x: 0, y: 0, w: 0, h: 0 };
  let core = { x: 0, y: 0, r: 0 };
  let particles: Particle[] = [];
  let pointer: { x: number; y: number; press: boolean } | null = null;

  const spawn = (p: Particle, anywhere: boolean) => {
    p.x = area.x + (anywhere ? Math.random() * area.w : -Math.random() * 60);
    p.y = area.y + Math.random() * area.h;
    p.speed = 60 + Math.random() * 130;
    p.age = 0;
    const [u, v] = field(p.x, p.y);
    p.vx = u * p.speed;
    p.vy = v * p.speed;
  };

  /** Potential flow around a cylinder: velocity for a free stream of 1. */
  const field = (px: number, py: number) => {
    const x = px - core.x;
    const y = py - core.y;
    const r2 = Math.max(x * x + y * y, core.r * core.r);
    const k = (core.r * core.r) / (r2 * r2);
    return [1 - k * (x * x - y * y), -2 * k * x * y];
  };

  const step = (dt: number) => {
    const reach = Math.min(240, w * 0.32);
    for (const p of particles) {
      p.age += dt;
      const [u, v] = field(p.x, p.y);
      const follow = Math.min(1, dt * 2.6);
      p.vx += (u * p.speed - p.vx) * follow;
      p.vy += (v * p.speed - p.vy) * follow;
      if (pointer) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < reach && d > 1) {
          const f = (1 - d / reach) ** 2 * (pointer.press ? -9000 : 1500) * dt;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // Anything left inside the logo's space after the burst rejoins the stream
      const inside = p.age > 1.2 && Math.hypot(p.x - core.x, p.y - core.y) < core.r * 1.04;
      if (inside || p.x > area.x + area.w + 30 || p.y < area.y - 200 || p.y > area.y + area.h + 200 || p.x < area.x - 300) spawn(p, false);
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    // One path per colour and brightness keeps this to a few dozen strokes a frame
    const paths = new Map<number, Path2D>();
    particles.forEach((p, i) => {
      const t = (p.x - area.x) / area.w;
      const edge = Math.min(1, Math.max(0, Math.min(t * 5, (1 - t) * 8)));
      const below = Math.min(1, Math.max(0, (area.y + area.h - p.y) / 60));
      const alpha = Math.round(edge * below * (0.35 + (i % 4) * 0.21) * 5);
      if (alpha < 1) return;
      const color = Math.min(5, Math.max(0, Math.floor(t * 6)));
      const key = color * 10 + alpha;
      let path = paths.get(key);
      if (!path) paths.set(key, (path = new Path2D()));
      path.moveTo(p.x, p.y);
      path.lineTo(p.x - p.vx * 0.075 - 0.1, p.y - p.vy * 0.075);
    });
    ctx.lineWidth = 2;
    for (const [key, path] of paths) {
      ctx.strokeStyle = COLORS[Math.floor(key / 10)];
      ctx.globalAlpha = Math.min(1, (key % 10) / 5);
      ctx.stroke(path);
    }
    ctx.globalAlpha = 1;
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      const wide = w >= 1024;
      area = wide
        ? { x: w * 0.4, y: h * 0.05, w: w * 0.62, h: h * 0.9 }
        : { x: -w * 0.05, y: h * 0.01, w: w * 1.1, h: h * 0.5 };
      // Matches .hero-logo in index.css
      const size = wide ? Math.min(w * 0.3, h * 0.6) : Math.min(w * 0.56, 250);
      core = { x: w * (wide ? 0.71 : 0.5), y: h * (wide ? 0.5 : 0.26), r: size * 0.52 };

      if (particles.length) return;
      particles = Array.from({ length: wide ? 1500 : 650 }, () => {
        const a = Math.random() * Math.PI * 2;
        const kick = 250 + Math.random() * 1500;
        return {
          x: core.x, y: core.y, age: 0,
          vx: Math.cos(a) * kick, vy: Math.sin(a) * kick,
          speed: 60 + Math.random() * 130,
        };
      });
    },
    frame(dt) {
      step(dt);
      draw();
    },
    still() {
      for (const p of particles) {
        do spawn(p, true);
        while (Math.hypot(p.x - core.x, p.y - core.y) < core.r);
      }
      draw();
    },
    pointer(x, y, press) {
      pointer = { x, y, press };
    },
    leave() {
      pointer = null;
    },
  };
};
