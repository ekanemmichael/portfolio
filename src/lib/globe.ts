import { ink, type Scene } from "@/hooks/useCanvas";
import { countries, hotspots, hubs, LAND_POINTS, landGaps, type Spot } from "@/data/world";

/**
 * A rotating Earth that acts out the Pulse Earth pipeline, following the same rules as
 * the project's edge function: 6 countries per run, 8 articles per country spread
 * round-robin over its hotspots with a little jitter, each sent to the farthest hub.
 */
type Vec = [number, number, number];
interface Event { from: Vec; at: Vec; hub: Vec; source: number; offset: number }

const RAD = Math.PI / 180;
const TILT = 18 * RAD;
const SPIN = 7 * RAD;
const STAGES = [4.6, 2.4, 2, 6.5];
const CYCLE = STAGES.reduce((a, b) => a + b);
const CALL_GAP = 0.65;

const vec = (lat: number, lng: number): Vec => {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lng * RAD), Math.sin(lat * RAD), c * Math.cos(lng * RAD)];
};
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const slerp = (a: Vec, b: Vec, t: number, lift = 1): Vec => {
  const o = Math.acos(Math.min(1, Math.max(-1, dot(a, b))));
  const s = Math.sin(o);
  const p = s < 1e-4 ? 1 - t : Math.sin((1 - t) * o) / s;
  const q = s < 1e-4 ? t : Math.sin(t * o) / s;
  return [(a[0] * p + b[0] * q) * lift, (a[1] * p + b[1] * q) * lift, (a[2] * p + b[2] * q) * lift];
};
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

const land: Vec[] = [];
{
  let i = 0;
  for (const gap of landGaps.split(",")) {
    i += Number(gap);
    const lat = Math.asin(1 - (2 * (i + 0.5)) / LAND_POINTS) / RAD;
    land.push(vec(lat, (i * 137.50776405) % 360));
  }
}
const places = Object.entries(countries).map(([code, spot]) => ({ code, spot, at: vec(spot[1], spot[2]) }));

const farthestHub = ([, lat, lng]: Spot) =>
  hubs.reduce((best, h) =>
    Math.hypot(h[1] - lat, h[2] - lng) > Math.hypot(best[1] - lat, best[2] - lng) ? h : best);

export const createGlobe = (
  ctx: CanvasRenderingContext2D,
  onStage: (stage: number, status: string) => void,
): Scene => {
  let w = 0;
  let h = 0;
  let R = 0;
  let rot = -10 * RAD;
  let time = 0;
  let drag: number | null = null;
  let push = 0;
  let batch: typeof places = [];
  let events: Event[] = [];
  let status = "";

  /** World to view space: spin, then tilt north towards the viewer. */
  const view = ([x, y, z]: Vec): Vec => {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const x1 = x * c + z * s;
    const z1 = z * c - x * s;
    const ct = Math.cos(TILT);
    const st = Math.sin(TILT);
    return [x1, y * ct - z1 * st, y * st + z1 * ct];
  };
  const screen = (v: Vec) => [w / 2 + v[0] * R, h / 2 - v[1] * R] as const;
  const hidden = (v: Vec) => v[2] < 0 && v[0] * v[0] + v[1] * v[1] < 1;

  const nextBatch = () => {
    // Countries that will face the viewer during this run, spaced so labels stay readable
    const now = rot;
    rot += SPIN * 4;
    const facing = places.map((p) => ({ p, z: view(p.at)[2] })).sort((a, b) => b.z - a.z);
    rot = now;
    batch = [];
    for (const gap of [0.965, 0.99, 2])
      for (const { p } of facing)
        if (batch.length < 6 && !batch.includes(p) && batch.every((b) => dot(b.at, p.at) < gap)) batch.push(p);

    events = batch.flatMap(({ code, spot, at }, source) => {
      const spots = [spot, ...(hotspots[code] ?? [])];
      return Array.from({ length: 8 }, (_, i): Event => {
        const s = spots[i % spots.length];
        const hub = farthestHub(s);
        return {
          from: at,
          at: vec(s[1] + (Math.random() - 0.5) * 3, s[2] + (Math.random() - 0.5) * 3),
          hub: vec(hub[1], hub[2]),
          source,
          offset: Math.random(),
        };
      });
    });
  };

  const disc = (v: Vec, r: number, color: string, alpha = 1) => {
    const p = view(v);
    if (hidden(p) || alpha <= 0) return;
    const [x, y] = screen(p);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  };
  const ring = (v: Vec, t: number, size: number, color: string) => {
    const p = view(v);
    if (p[2] < 0.05 || t <= 0 || t >= 1) return;
    const [x, y] = screen(p);
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, t * size, 0, 7);
    ctx.stroke();
  };

  const draw = () => {
    const color = ink();
    ctx.clearRect(0, 0, w, h);

    // Land, brighter towards the viewer
    ctx.fillStyle = `rgb(${color})`;
    const dotSize = Math.max(1.3, R / 165);
    for (const l of land) {
      const p = view(l);
      if (p[2] <= 0) continue;
      const [x, y] = screen(p);
      ctx.globalAlpha = 0.2 + p[2] * 0.7;
      ctx.fillRect(x, y, dotSize, dotSize);
    }

    let stage = 0;
    let t = time;
    while (stage < 3 && t > STAGES[stage]) t -= STAGES[stage++];
    const out = Math.min(1, (CYCLE - time) / 0.8);
    const since = (s: number) => (stage > s ? 99 : stage === s ? t : -1);
    const ingest = since(0);
    const calls = Math.min(6, Math.floor(ingest / CALL_GAP) + 1);

    // 1. Ingest: headlines stream down to one country at a time
    batch.forEach(({ at, spot }, i) => {
      const local = ingest - i * CALL_GAP;
      if (local < 0) return;
      ring(at, (local % 1.3) / 1.3, 26, stage === 0 ? "#ff5a1f" : "transparent");
      if (stage === 0)
        for (let k = 0; k < 8; k++) {
          const f = (local - k * 0.09) / 0.7;
          if (f > 0 && f < 1) disc([at[0] * (1.55 - 0.55 * f), at[1] * (1.55 - 0.55 * f), at[2] * (1.55 - 0.55 * f)], 1.8, "#ff5a1f", f);
        }
      disc(at, 3.5, "#ff5a1f", out);
      const p = view(at);
      if (p[2] > 0.15 && stage < 3) {
        const [x, y] = screen(p);
        ctx.globalAlpha = ease(local / 0.4) * (stage === 2 ? Math.max(0, 1 - t) : 1);
        ctx.fillStyle = `rgb(${color})`;
        ctx.fillText(spot[0], x + 9, y - 8);
      }
    });

    // 2. Normalise: articles spread to their hotspots. 3. Cache: they settle and turn solid
    const placed = since(1);
    const cached = since(2);
    for (const e of events) {
      if (placed < 0) break;
      const at = slerp(e.from, e.at, ease((placed - e.offset * 0.7) / 1.2));
      disc(at, cached >= 0 ? 3 : 2.2, cached > e.offset ? "#e83bd0" : "#ff9a6b", out);
      if (stage === 2) ring(e.at, (t - e.offset) / 0.8, 16, "#e83bd0");
    }

    // 4. Render: arcs carry each signal to its hub
    if (stage === 3) {
      for (const e of events) {
        const reach = ease((t - e.offset * 1.2) / 1.6);
        if (reach <= 0) continue;
        const lift = 0.06 + 0.07 * Math.acos(Math.min(1, Math.max(-1, dot(e.at, e.hub))));
        const at = (f: number) => slerp(e.at, e.hub, f, 1 + lift * Math.sin(Math.PI * f));
        ctx.beginPath();
        let pen = false;
        for (let k = 0; k <= 28; k++) {
          const p = view(at((k / 28) * reach));
          if (hidden(p)) { pen = false; continue; }
          const [x, y] = screen(p);
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        }
        ctx.globalAlpha = 0.3 * out;
        ctx.strokeStyle = "#9a4dff";
        ctx.lineWidth = 1;
        ctx.stroke();
        for (let k = 0; k < 3; k++) {
          const f = (t * 0.45 + e.offset + k / 3) % 1;
          if (f < reach) disc(at(f), 1.7, k ? "#e83bd0" : "#ff5a1f", out);
        }
      }
      for (const hub of hubs) {
        const v = vec(hub[1], hub[2]);
        ring(v, ((t - 1) % 1.6) / 1.6, 34, "#5b74ff");
        disc(v, 4, "#5b74ff", ease(t - 0.8) * out);
      }
    }
    ctx.globalAlpha = 1;

    const next = [
      `Ingest: ${calls} of 6 countries fetched`,
      `Normalise: ${events.length} articles placed on the map`,
      `Cache: ${events.length} signals merged`,
      "Render: signals travel to their hubs",
    ][stage];
    if (next !== status) onStage(stage, (status = next));
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      R = Math.min(w, h) * 0.385;
      ctx.font = "600 14px Archivo, sans-serif";
      if (!batch.length) nextBatch();
    },
    frame(dt) {
      time += dt;
      if (time >= CYCLE) {
        time = 0;
        nextBatch();
      }
      push *= 0.95;
      rot += (drag === null ? SPIN * dt : 0) + push;
      draw();
    },
    still() {
      time = CYCLE - 3;
      draw();
    },
    pointer(x, _y, pressed) {
      if (pressed && drag !== null) push = push * 0.5 + ((x - drag) / R) * 0.5;
      drag = pressed ? x : null;
    },
    leave() {
      drag = null;
    },
  };
};
