import { alsoBuilt, projects } from "@/data/portfolio";
import { Project, Source } from "./Project";

export const Work = () => (
  <section id="work">
    <h2 className="sr-only">Work</h2>
    {projects.map((p) => <Project key={p.name} project={p} />)}

    <div className="wrap pb-24 lg:pb-36">
      <h3 className="text-3xl font-semibold">Also built</h3>
      <div className="mt-8 border-b border-fg/20">
        {alsoBuilt.map((p) => (
          <article key={p.name} data-reveal="rise" className="grid items-center gap-5 border-t border-fg/20 py-8 md:grid-cols-12 md:gap-10">
            <h4 className="wide text-3xl font-bold md:col-span-4 lg:text-4xl">{p.name}</h4>
            <div className="md:col-span-5">
              <p className="leading-relaxed text-fg/80">{p.detail}</p>
              <p className="mt-2 text-fg/70">{p.stack}</p>
            </div>
            <div className="md:col-span-3 md:justify-self-end">
              {p.image && (
                <img src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} loading="lazy" className="aspect-[3/2] w-60 rounded-xl object-cover ring-1 ring-fg/15 object-top" />
              )}
              {p.href && <Source href={p.href} name={p.name} />}
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);
