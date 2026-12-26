import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { Project as ProjectData } from "@/data/portfolio";
import { useCanvas } from "@/hooks/useCanvas";
import { createPipe } from "@/lib/pipe";
import { Globe } from "./Globe";
import { Hands } from "./Hands";
import { Packet } from "./Packet";
import { Tilt } from "./Tilt";
import { Title } from "./Title";

export const Out = ({ href, name, label = "Source" }: { href: string; name: string; label?: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-2 font-medium text-flame-text underline-offset-4 hover:underline">
    {label}<span className="sr-only"> for {name}</span> <ArrowUpRight size={17} aria-hidden />
  </a>
);

const Pipe = () => (
  <div aria-hidden className="relative hidden h-16 lg:block">
    <canvas ref={useCanvas(createPipe)} className="absolute inset-0 h-full w-full" />
  </div>
);

export const Project = ({ project: p }: { project: ProjectData }) => {
  // The globe and the hand demo report which step they are acting out
  const [stage, setStage] = useState<number | null>(null);

  return (
    <article className="wrap pb-24 pt-10 lg:pb-36">
      <h3 className="display text-[clamp(2.5rem,8.2vw,8.25rem)]"><Title>{p.name}</Title></h3>
      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12">
        <div data-reveal="zoom" className="min-w-0 lg:col-span-8">
          {p.visual === "globe" && <Globe onStage={setStage} />}
          {p.visual === "hands" && <Hands onStage={setStage} />}
          {p.visual === "packet" && <Packet />}
          {p.image && (
            <Tilt>
              <img
                src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} loading="lazy"
                className="aspect-[16/10] w-full rounded-2xl object-cover ring-1 ring-fg/15"
              />
            </Tilt>
          )}
        </div>
        <div data-reveal="rise" className={`flex flex-col lg:col-span-4 ${p.visual === "globe" || p.visual === "hands" ? "lg:justify-center" : ""}`}>
          <p className="text-xl font-semibold leading-snug">{p.kind}</p>
          <p className="mt-4 text-[17px] leading-relaxed text-fg/80">{p.summary}</p>
          <p className="mt-6 leading-relaxed text-fg/70">{p.stack}</p>
          <div className="mt-4 flex flex-wrap gap-x-7">
            {p.live && <Out href={p.live} name={p.name} label="Visit site" />}
            {p.source && <Out href={p.source} name={p.name} />}
          </div>
        </div>
      </div>
      <div className="mt-10">
        <Pipe />
        <ol className="pipeline" aria-label={`${p.name} architecture`}>
          {p.pipeline.map((s, i) => (
            <li key={s.step} data-active={stage === i || undefined}>
              <h4 className="text-lg font-semibold transition-colors duration-300">{s.step}</h4>
              <p className="mt-1.5 leading-relaxed text-fg/75">{s.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
};
