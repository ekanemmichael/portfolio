import { ArrowUpRight } from "lucide-react";
import { alsoBuilt, projects } from "@/data/portfolio";
import { Packet } from "./Packet";

const Source = ({ href, name }: { href: string; name: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 py-2 font-medium text-flame underline-offset-4 hover:underline">
    Source<span className="sr-only"> for {name}</span> <ArrowUpRight size={17} aria-hidden />
  </a>
);

export const Work = () => (
  <section id="work" className="bg-black">
    <h2 className="sr-only">Work</h2>
    {projects.map((p) => (
      <article key={p.name} className="wrap pb-24 pt-10 lg:pb-36">
        <h3 className="display text-[clamp(2.5rem,8.2vw,8.25rem)]">{p.name}</h3>
        <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            {p.image ? (
              <img
                src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} loading="lazy"
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            ) : <Packet />}
          </div>
          <div className="flex flex-col lg:col-span-4">
            <p className="text-xl font-semibold leading-snug">{p.kind}</p>
            <p className="mt-4 text-[17px] leading-relaxed text-white/80">{p.summary}</p>
            <p className="mt-6 leading-relaxed text-white/60">{p.stack}</p>
            <div className="mt-4"><Source href={p.source} name={p.name} /></div>
          </div>
        </div>
        <ol className="pipeline mt-10" aria-label={`${p.name} architecture`}>
          {p.pipeline.map((s) => (
            <li key={s.step}>
              <h4 className="text-lg font-semibold">{s.step}</h4>
              <p className="mt-1.5 leading-relaxed text-white/70">{s.detail}</p>
            </li>
          ))}
        </ol>
      </article>
    ))}

    <div className="wrap pb-24 lg:pb-36">
      <h3 className="text-3xl font-semibold">Also built</h3>
      <div className="mt-8 border-b border-white/20">
        {alsoBuilt.map((p) => (
          <article key={p.name} className="grid items-center gap-5 border-t border-white/20 py-8 md:grid-cols-12 md:gap-10">
            <h4 className="wide text-3xl font-bold md:col-span-4 lg:text-4xl">{p.name}</h4>
            <div className="md:col-span-5">
              <p className="leading-relaxed text-white/80">{p.detail}</p>
              <p className="mt-2 text-white/60">{p.stack}</p>
            </div>
            <div className="md:col-span-3 md:justify-self-end">
              {p.image && (
                <img src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} loading="lazy" className="aspect-[3/2] w-60 rounded-xl object-cover object-top" />
              )}
              {p.href && <Source href={p.href} name={p.name} />}
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);
