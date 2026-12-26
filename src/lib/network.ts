import { ink, type Scene } from "@/hooks/useCanvas";
import type { Gesture, Tracker } from "./tracker";

/**
 * The Particle Hands network: six layers of nodes on springs, bent by hands.
 * Layers, forces and gesture multipliers are the project's own. The hand comes from the
 * camera when it is on, then the pointer, and otherwise from a short looping demo.
 */
interface Node { rx: number; ry: number; x: number; y: number; vx: number; vy: number; layer: number }
interface Edge { a: Node; b: Node; t: number; speed: number }
interface Force { x: number; y: number; gesture: Gesture; points?: { x: number; y: number }[] }

export type Mode = Gesture | "waiting";

const LAYERS = [8, 14, 18, 18, 14, 8];
const COLORS = ["#ff5a1f", "#ff4a3d", "#ff3578", "#e83bd0", "#9a4dff", "#5b74ff"];
const SPRING = 2.5;
const DAMPING = 0.85; // per frame at 60 fps
const FORCE = 16;
const GESTURES: Record<Gesture, { force: number; reach: number }> = {
  pull: { force: 1.4, reach: 1.1 },
  fist: { force: 3.2, reach: 0.7 },
  open: { force: -2.2, reach: 1.5 },
};
const DEMO: Gesture[] = ["pull", "fist", "open"];
const DEMO_SECONDS = 2.6;
const BONES = [
  [0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17],
];
const HEIGHT = 9; // the view is 9 units tall, as in the project

export const createNetwork = (
  ctx: CanvasRenderingContext2D,
  camera: { current: Tracker | null },
  onMode: (mode: Mode) => void,
): Scene => {
  let w = 0;
  let h = 0;
  let unit = 1;
  let clock = 0;
  let mode: Mode | null = null;
  let source: Tracker | null = null;
  let pointer: Force | null = null;
  let forces: Force[] = [];

  const nodes: Node[] = LAYERS.flatMap((count, layer) =>
    Array.from({ length: count }, (_, i) => {
      const ry = ((i + 0.5) / count - 0.5) * 7.4 + (Math.random() - 0.5) * 0.15;
      return { rx: 0, ry, x: 0, y: ry, vx: 0, vy: 0, layer };
    }),
  );
  const edges: Edge[] = nodes.flatMap((a) =>
    nodes
      .filter((b) => b.layer === a.layer + 1 && Math.random() < 0.45)
      .map((b) => ({ a, b, t: Math.random(), speed: 0.3 + Math.random() * 0.7 })),
  );

  /** Camera coordinates to view units, allowing for the video being cropped to fill the box. */
  const fromVideo = (p: { x: number; y: number }, video: HTMLVideoElement) => {
    const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
    return {
      x: ((p.x - 0.5) * video.videoWidth * scale) / unit,
      y: ((p.y - 0.5) * video.videoHeight * scale) / unit,
    };
  };

  const sense = (): Force[] => {
    const tracker = camera.current;
    if (tracker) {
      return tracker.detect().map((hand) => ({
        ...fromVideo(hand, tracker.video),
        gesture: hand.gesture,
        points: hand.points.map((p) => fromVideo(p, tracker.video)),
      }));
    }
    if (pointer) return [pointer];
    return [{
      x: Math.sin(clock * 0.55) * (w / unit) * 0.3,
      y: Math.sin(clock * 0.9 + 1) * 2,
      gesture: DEMO[Math.floor(clock / DEMO_SECONDS) % DEMO.length],
    }];
  };

  const step = (dt: number) => {
    clock += dt;
    forces = sense();
    const next: Mode = forces[0]?.gesture ?? "waiting";
    if (next !== mode || source !== camera.current) {
      source = camera.current;
      onMode((mode = next));
    }

    const base = Math.min(4.6, (w / unit) * 0.34);
    const damping = DAMPING ** (dt * 60);
    for (const n of nodes) {
      let ax = (n.rx - n.x) * SPRING;
      let ay = (n.ry - n.y) * SPRING;
      for (const f of forces) {
        const { force, reach } = GESTURES[f.gesture];
        const dx = f.x - n.x;
        const dy = f.y - n.y;
        const d = Math.hypot(dx, dy);
        const r = base * reach;
        if (d > r || d < 0.001) continue;
        // Ease off close to the hand, so nodes settle there instead of jittering
        const pull = FORCE * force * (1 - d / r) ** 2 * (force > 0 ? Math.min(1, d / 0.7) : 1);
        ax += (dx / d) * pull;
        ay += (dy / d) * pull;
      }
      n.vx = (n.vx + ax * dt * 4) * damping;
      n.vy = (n.vy + ay * dt * 4) * damping;
      const edge = w / unit / 2 - 0.35;
      n.x = Math.max(-edge, Math.min(edge, n.x + n.vx * dt));
      n.y = Math.max(-4.15, Math.min(4.15, n.y + n.vy * dt));
    }
    for (const e of edges) e.t = (e.t + e.speed * dt) % 1;
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(unit, unit);

    // One path per layer keeps hundreds of lines to a handful of strokes
    for (let layer = 0; layer < LAYERS.length; layer++) {
      const lines = new Path2D();
      const signals = new Path2D();
      const halos = new Path2D();
      const cores = new Path2D();
      const dot = (path: Path2D, x: number, y: number, r: number) => {
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, 7);
      };
      for (const { a, b, t } of edges) {
        if (a.layer !== layer) continue;
        lines.moveTo(a.x, a.y);
        lines.lineTo(b.x, b.y);
        dot(signals, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 0.032);
      }
      for (const n of nodes) {
        if (n.layer !== layer) continue;
        const r = 0.075 + Math.min(0.07, Math.hypot(n.x - n.rx, n.y - n.ry) * 0.035);
        dot(cores, n.x, n.y, r);
        dot(halos, n.x, n.y, r * 2.4);
      }
      ctx.strokeStyle = ctx.fillStyle = COLORS[layer];
      ctx.lineWidth = 1 / unit;
      ctx.globalAlpha = 0.3;
      ctx.stroke(lines);
      ctx.globalAlpha = 0.22;
      ctx.fill(halos);
      ctx.globalAlpha = 0.9;
      ctx.fill(signals);
      ctx.globalAlpha = 1;
      ctx.fill(cores);
    }

    // On camera the hand itself is drawn; otherwise a ring that closes for a fist and opens for a palm
    const color = camera.current ? "255, 255, 255" : ink();
    ctx.lineJoin = ctx.lineCap = "round";
    for (const f of forces) {
      ctx.strokeStyle = ctx.fillStyle = `rgb(${color})`;
      ctx.beginPath();
      if (f.points) {
        for (const bone of BONES) bone.forEach((i, at) => ctx[at ? "lineTo" : "moveTo"](f.points![i].x, f.points![i].y));
        ctx.lineWidth = 2.5 / unit;
        ctx.stroke();
      } else {
        ctx.arc(f.x, f.y, { pull: 0.42, fist: 0.24, open: 0.7 }[f.gesture], 0, 7);
        ctx.lineWidth = 2 / unit;
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      unit = h / HEIGHT;
      const spread = (w / unit) * 0.84;
      for (const n of nodes) {
        const rx = (n.layer / (LAYERS.length - 1) - 0.5) * spread;
        n.x += rx - n.rx;
        n.rx = rx;
      }
    },
    frame(dt) {
      step(dt);
      draw();
    },
    still() {
      draw();
    },
    pointer(x, y, pressed, type) {
      const gesture = pressed && type === "mouse" ? "open" : "pull";
      pointer = { x: (x - w / 2) / unit, y: (y - h / 2) / unit, gesture };
    },
    leave() {
      pointer = null;
    },
  };
};
