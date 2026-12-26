import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

// Runs the hand model off the main thread, so the animation never waits for it.
const VERSION = "0.10.32"; // keep in step with package.json
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`;
const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const load = async () =>
  HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM), {
    // The CPU starts at once and behaves the same on every graphics driver
    baseOptions: { modelAssetPath: MODEL, delegate: "CPU" },
    runningMode: "VIDEO",
    numHands: 2,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.6,
  });

const model = load();
model.then(
  () => postMessage({ ready: true }),
  (error) => postMessage({ failed: String(error) }),
);

addEventListener("message", async ({ data }: MessageEvent<ImageBitmap>) => {
  const { landmarks } = (await model).detectForVideo(data, performance.now());
  data.close();
  postMessage({ landmarks });
});
