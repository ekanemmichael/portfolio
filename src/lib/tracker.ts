import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

/** Two-hand tracking as in the Particle Hands project. Video never leaves the browser. */
export type Gesture = "pull" | "fist" | "open";
/** Coordinates are 0 to 1 across the video, mirrored like a selfie. */
export interface Hand { x: number; y: number; gesture: Gesture; points: { x: number; y: number }[] }
export interface Tracker { video: HTMLVideoElement; detect(): Hand[]; stop(): void }

type Reply = { ready?: true; failed?: string; landmarks?: NormalizedLandmark[][] };

const FINGERS = [[8, 6], [12, 10], [16, 14], [20, 18]]; // tip, middle joint

const classify = (lm: NormalizedLandmark[]): Gesture => {
  const reach = (i: number) => Math.hypot(lm[i].x - lm[0].x, lm[i].y - lm[0].y);
  const palm = reach(9) || 0.0001;
  const stretch = FINGERS.map(([tip, joint]) => (reach(tip) - reach(joint)) / palm);
  const extended = stretch.filter((s) => s > 0.15).length;
  const curled = stretch.filter((s) => s < 0.02).length;
  if (curled >= 3 && extended === 0) return "fist";
  return extended >= 3 ? "open" : "pull";
};

const toHand = (lm: NormalizedLandmark[]): Hand => ({
  x: 1 - (lm[0].x + lm[9].x) / 2,
  y: (lm[0].y + lm[9].y) / 2,
  gesture: classify(lm),
  points: lm.map((p) => ({ x: 1 - p.x, y: p.y })),
});

const glide = (from: { x: number; y: number }, to: { x: number; y: number }) => {
  from.x += (to.x - from.x) * 0.35;
  from.y += (to.y - from.y) * 0.35;
};

export const startTracker = async (video: HTMLVideoElement, signal: AbortSignal, onCamera: () => void): Promise<Tracker> => {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
  });
  let worker: Worker | undefined;
  const stop = () => {
    worker?.terminate();
    stream.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  };

  try {
    signal.throwIfAborted();
    signal.addEventListener("abort", stop, { once: true });
    video.srcObject = stream;
    await video.play();
    onCamera();

    let found: Hand[] = [];
    let hands: Hand[] = [];
    let busy = false;
    const w = (worker = new Worker(new URL("./tracker.worker.ts", import.meta.url)));
    await new Promise<void>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      w.onerror = reject;
      w.onmessage = ({ data }: MessageEvent<Reply>) => {
        if (data.ready) resolve();
        if (data.failed) reject(new Error(data.failed));
        if (data.landmarks) {
          found = data.landmarks.map(toHand);
          busy = false;
        }
      };
    });

    let seen = -1;
    return {
      video,
      detect() {
        if (!busy && video.readyState >= 2 && video.currentTime !== seen) {
          seen = video.currentTime;
          busy = true;
          createImageBitmap(video).then(
            (image) => w.postMessage(image, [image]),
            () => (busy = false),
          );
        }
        // Glide between detections, which arrive less often than frames
        if (hands.length !== found.length) hands = structuredClone(found);
        hands.forEach((hand, i) => {
          hand.gesture = found[i].gesture;
          glide(hand, found[i]);
          hand.points.forEach((p, k) => glide(p, found[i].points[k]));
        });
        return hands;
      },
      stop,
    };
  } catch (error) {
    stop();
    throw error;
  }
};
