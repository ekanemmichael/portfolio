import { job, teaching } from "@/data/portfolio";
import { Count } from "./Count";
import { Title } from "./Title";

export const Experience = () => (
  <section id="experience" className="bg-flame text-black">
    <div className="wrap py-20 lg:py-32">
      <h2 className="display text-[clamp(2.5rem,8.2vw,8.25rem)]"><Title>{job.company}</Title></h2>
      <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12">
        <p className="text-xl font-semibold leading-snug lg:col-span-4">{job.role}<br />{job.period}</p>
        <ul className="grid gap-x-12 text-lg leading-snug sm:grid-cols-2 lg:col-span-8">
          {job.points.map((pt) => <li key={pt} data-reveal="rise" className="border-t border-black/50 py-4">{pt}</li>)}
        </ul>
      </div>
      <p className="mt-20 max-w-2xl text-2xl font-semibold leading-snug lg:text-3xl">
        I also teach robotics, embedded systems and programming across Nigeria.
      </p>
      <dl className="mt-10 grid gap-8 sm:grid-cols-3">
        {teaching.map((s) => (
          <div key={s.label} className="flex flex-col-reverse">
            <dt className="mt-2 text-lg">{s.label}</dt>
            <dd className="display text-[clamp(4rem,8.5vw,8.5rem)]"><Count value={s.value} /></dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
