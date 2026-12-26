import { useEffect, useRef } from "react";
import { Network } from "@/lib/network";

const useNetwork = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const section = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;

    const net = new Network(ctx);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    let started = false;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      net.step(dt);
      net.draw();
      frame = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      net.resize(section.clientWidth, section.clientHeight);
      if (still) {
        net.settle();
        net.draw();
      } else if (!started) {
        started = true;
        net.explode();
      }
    });
    resize.observe(section);

    // Only animate while the hero is on screen
    const visible = new IntersectionObserver(([entry]) => {
      if (still) return;
      if (entry.isIntersecting) play();
      else cancelAnimationFrame(frame);
    });
    visible.observe(section);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      net.pointer = { x: e.clientX - r.left, y: e.clientY - r.top, press: e.buttons > 0 };
    };
    const leave = () => { net.pointer = null; };
    const up = (e: PointerEvent) => (e.pointerType === "mouse" ? move(e) : leave());
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerdown", move);
    section.addEventListener("pointerup", up);
    section.addEventListener("pointercancel", leave);
    section.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visible.disconnect();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerdown", move);
      section.removeEventListener("pointerup", up);
      section.removeEventListener("pointercancel", leave);
      section.removeEventListener("pointerleave", leave);
    };
  }, []);

  return ref;
};

export const Hero = () => (
  <section id="top" className="hero">
    <canvas ref={useNetwork()} aria-hidden className="hero-net" />
    <span aria-hidden className="logo hero-logo" />
    <div className="wrap pointer-events-none relative pb-12 lg:pb-20">
      <h1 className="display text-[clamp(2.7rem,7.4vw,7.75rem)]">
        Product<br />engineer
      </h1>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-white/80 lg:text-xl">
        I’m Michael Ekanem. I build real-time systems, computer vision and full-stack products, from protocol to pixel.
      </p>
      <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
        <a href="#work" className="btn bg-white text-black hover:bg-white/85">See the work</a>
        <a href="#contact" className="btn border border-white/40 bg-black/50 hover:bg-white/10">Get in touch</a>
      </div>
    </div>
  </section>
);
