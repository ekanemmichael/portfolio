import { profile } from "@/data/portfolio";
import { useCanvas } from "@/hooks/useCanvas";
import { createStream } from "@/lib/stream";
import { Title } from "./Title";

export const Hero = () => (
  <section id="top" className="hero">
    <canvas ref={useCanvas(createStream)} aria-hidden className="absolute inset-0 h-full w-full" />
    <span aria-hidden className="logo hero-logo" />
    <div className="wrap pointer-events-none relative pb-12 lg:pb-20">
      <h1 className="display text-[clamp(2.7rem,7.4vw,7.75rem)]"><Title>{"Product\nengineer"}</Title></h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-fg/80 lg:text-xl">
        I’m Michael Ekanem. I build real-time systems, computer vision and full-stack products, from protocol to pixel.
      </p>
      <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
        <a href="#work" className="btn bg-fg text-bg hover:bg-fg/85">See the work</a>
        <a href={profile.cv} download className="btn border border-fg/40 bg-bg/60 hover:bg-fg/10">Download CV</a>
      </div>
    </div>
  </section>
);
