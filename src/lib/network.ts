/**
 * Neural network simulation, adapted from github.com/ekanemmichael/GPU-Particles.
 * Nodes start at one point and explode to their rest positions; the pointer then
 * acts as the "palm", pulling nodes in, or scattering them while pressed.
 */
interface Node { rx: number; ry: number; x: number; y: number; vx: number; vy: number; hue: string }
interface Edge { a: Node; b: Node; pulse: number; speed: number; active: boolean }

const LAYERS = [7, 11, 15, 15, 11, 7];
const COLORS = ["#ff5a1f", "#ff4a3d", "#ff3578", "#e83bd0", "#9a4dff", "#5b74ff"];
const STIFFNESS = 9;
const DAMPING = 3.4;

export class Network {
  private nodes: Node[] = [];
  private edges: Edge[] = [];
  private w = 0;
  private h = 0;
  pointer: { x: number; y: number; press: boolean } | null = null;

  constructor(private ctx: CanvasRenderingContext2D) {
    const layers = LAYERS.map((count, l) =>
      Array.from({ length: count }, (_, i): Node => ({
        rx: l / (LAYERS.length - 1),
        ry: (i + 0.5) / count + (Math.random() - 0.5) * 0.02,
        x: 0, y: 0, vx: 0, vy: 0, hue: COLORS[l],
      })),
    );
    this.nodes = layers.flat();
    for (let l = 0; l < layers.length - 1; l++)
      for (const a of layers[l])
        for (const b of layers[l + 1])
          if (Math.random() < 0.42)
            this.edges.push({ a, b, pulse: Math.random(), speed: 0.25 + Math.random() * 0.7, active: Math.random() < 0.3 });
  }

  /** Area the network rests in, in CSS pixels. */
  private box() {
    const wide = this.w >= 1024;
    return wide
      ? { x: this.w * 0.46, y: this.h * 0.04, w: this.w * 0.5, h: this.h * 0.92 }
      : { x: -this.w * 0.04, y: 0, w: this.w * 1.08, h: this.h * 0.52 };
  }

  private rest(n: Node) {
    const b = this.box();
    // Shorter outer layers round the network into a lens
    const height = Math.sqrt(1 - 0.72 * (2 * n.rx - 1) ** 2);
    return { x: b.x + n.rx * b.w, y: b.y + (0.5 + (n.ry - 0.5) * height) * b.h };
  }

  origin() {
    const b = this.box();
    return { x: b.x + b.w * 0.5, y: b.y + b.h * 0.5 };
  }

  resize(w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.ctx.canvas.width = w * dpr;
    this.ctx.canvas.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  settle() {
    for (const n of this.nodes) Object.assign(n, this.rest(n), { vx: 0, vy: 0 });
  }

  explode() {
    const o = this.origin();
    for (const n of this.nodes) {
      const r = this.rest(n);
      const d = Math.hypot(r.x - o.x, r.y - o.y) || 1;
      const kick = 1500 + Math.random() * 1300;
      n.x = o.x;
      n.y = o.y;
      n.vx = ((r.x - o.x) / d) * kick;
      n.vy = ((r.y - o.y) / d) * kick;
    }
  }

  step(dt: number) {
    const reach = Math.min(300, this.w * 0.32);
    for (const n of this.nodes) {
      const r = this.rest(n);
      let ax = (r.x - n.x) * STIFFNESS - n.vx * DAMPING;
      let ay = (r.y - n.y) * STIFFNESS - n.vy * DAMPING;
      if (this.pointer) {
        const dx = this.pointer.x - n.x;
        const dy = this.pointer.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < reach && d > 1) {
          const f = (1 - d / reach) ** 2 * (this.pointer.press ? -9000 : 1500);
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
      }
      n.vx += ax * dt;
      n.vy += ay * dt;
      n.x += n.vx * dt;
      n.y += n.vy * dt;
    }
    for (const e of this.edges) {
      e.pulse += e.speed * dt;
      if (e.pulse > 1) {
        e.pulse -= 1;
        e.active = Math.random() < 0.3;
      }
    }
  }

  draw() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.lineWidth = 1;
    for (const { a, b, active } of this.edges) {
      ctx.globalAlpha = active ? 0.5 : 0.2;
      ctx.strokeStyle = a.hue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    for (const { a, b, active, pulse } of this.edges) {
      if (!active) continue;
      ctx.beginPath();
      ctx.arc(a.x + (b.x - a.x) * pulse, a.y + (b.y - a.y) * pulse, 1.6, 0, 7);
      ctx.fill();
    }
    for (const n of this.nodes) {
      ctx.fillStyle = n.hue;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 11, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 4.5, 0, 7);
      ctx.fill();
    }
  }
}
