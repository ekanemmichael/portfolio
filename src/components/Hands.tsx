import { useEffect, useRef, useState } from "react";
import { reducedMotion, useCanvas } from "@/hooks/useCanvas";
import { createNetwork, type Mode } from "@/lib/network";
import { startTracker, type Tracker } from "@/lib/tracker";

const TEXT: Record<Mode, string> = {
  pull: "Relaxed hand: nodes lean in",
  fist: "Fist: nodes squeeze together",
  open: "Open palm: nodes scatter",
  waiting: "Hold a hand up to the camera",
};

const explain = (error: unknown) => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "Camera access is blocked. Allow it in your browser’s site settings, then try again.";
  if (name === "NotFoundError") return "No camera found. You can still use your cursor or finger.";
  if (name === "NotReadableError") return "Another app is using the camera. Close it, then try again.";
  return "Hand tracking couldn’t load. Check your connection, then try again.";
};

export const Hands = ({ onStage }: { onStage: (stage: number | null) => void }) => {
  const video = useRef<HTMLVideoElement>(null);
  const figure = useRef<HTMLElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const tracker = useRef<Tracker | null>(null);
  const run = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<"off" | "loading" | "on">("off");
  const [filming, setFilming] = useState(false);
  const [error, setError] = useState("");

  const canvas = useCanvas((ctx) =>
    createNetwork(ctx, tracker, (mode) => {
      if (status.current) status.current.textContent = TEXT[mode];
      // Highlight the step that is happening: looking for a hand, or acting on one
      if (tracker.current) onStage(mode === "waiting" ? 1 : 3);
    }),
  );

  const stop = () => {
    run.current?.abort();
    run.current = null;
    tracker.current?.stop();
    tracker.current = null;
    setPhase("off");
    setFilming(false);
    onStage(null);
  };

  const start = async () => {
    if (!video.current) return;
    const abort = (run.current = new AbortController());
    setError("");
    setPhase("loading");
    onStage(0);
    try {
      const next = await startTracker(video.current, abort.signal, () => {
        setFilming(true);
        onStage(1);
      });
      if (abort.signal.aborted) return next.stop();
      tracker.current = next;
      setPhase("on");
    } catch (e) {
      if (abort.signal.aborted) return;
      stop();
      setError(explain(e));
    }
  };

  // The camera never stays on once this has scrolled away
  const latestStop = useRef(stop);
  latestStop.current = stop;
  useEffect(() => {
    if (!figure.current) return;
    const views = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && run.current) latestStop.current();
    });
    views.observe(figure.current);
    return () => {
      views.disconnect();
      run.current?.abort();
      tracker.current?.stop();
      tracker.current = null;
    };
  }, []);

  return (
    <figure ref={figure}>
      <div className="relative aspect-square w-full touch-pan-y overflow-hidden rounded-2xl sm:aspect-[16/10]">
        <video
          ref={video} muted playsInline aria-hidden
          className={`absolute inset-0 h-full w-full -scale-x-100 object-cover brightness-[.35] transition-opacity duration-500 ${filming ? "opacity-100" : "opacity-0"}`}
        />
        <canvas
          ref={canvas} role="img" className="absolute inset-0 h-full w-full"
          aria-label="A neural network of 80 nodes on springs. A hand pulls the nodes in, a fist squeezes them together and an open palm scatters them."
        />
      </div>
      <figcaption className="mt-5 text-center">
        <p ref={status} className="text-lg font-semibold" aria-hidden />
        {!reducedMotion() && (
          <>
            <p className="mt-1 text-[15px] text-fg/70">{window.matchMedia("(pointer: coarse)").matches
                ? "Drag a finger through the network, or use your real hands."
                : "Move over the network to pull it, press to scatter it, or use your real hands."}</p>
            <button
              type="button" onClick={phase === "off" ? start : stop}
              className={`btn mt-5 ${phase === "off" ? "bg-fg text-bg hover:bg-fg/85" : "border border-fg/40 hover:bg-fg/10"}`}
            >
              {phase === "off" ? "Try it with my camera" : phase === "loading" ? "Loading, press to cancel" : "Turn camera off"}
            </button>
            <p className="mt-3 text-[15px] text-fg/70" role="status">{error || (phase === "loading" ? "Loading about 10 MB, once." : "Your video stays on your device. It is never recorded or sent.")}</p>
          </>
        )}
      </figcaption>
    </figure>
  );
};
