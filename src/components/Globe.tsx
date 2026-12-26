import { useRef } from "react";
import { useCanvas } from "@/hooks/useCanvas";
import { createGlobe } from "@/lib/globe";

export const Globe = ({ onStage }: { onStage: (stage: number) => void }) => {
  const status = useRef<HTMLParagraphElement>(null);
  const canvas = useCanvas((ctx) =>
    createGlobe(ctx, (stage, text) => {
      if (status.current) status.current.textContent = text;
      onStage(stage);
    }),
  );

  return (
    <figure>
      <div className="relative mx-auto aspect-square w-full max-w-[760px] cursor-grab touch-pan-y active:cursor-grabbing">
        <canvas
          ref={canvas} role="img" className="absolute inset-0 h-full w-full"
          aria-label="A rotating Earth. News articles arrive at six countries, spread to nearby cities, then travel along arcs to hub cities."
        />
      </div>
      <figcaption className="text-center">
        <p ref={status} className="text-lg font-semibold" aria-hidden />
        <p className="mt-1 text-[15px] text-fg/70">Simulated run, using the project’s own country and hub coordinates. Drag to spin.</p>
      </figcaption>
    </figure>
  );
};
