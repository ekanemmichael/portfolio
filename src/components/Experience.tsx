import { profile, roles, studies } from "@/data/portfolio";
import { Title } from "./Title";

export const Experience = () => (
  <section id="experience" className="bg-flame text-black">
    <div className="wrap py-20 lg:py-28">
      <h2 className="display text-[clamp(2.5rem,8.2vw,8.25rem)]"><Title>Experience</Title></h2>
      <ul className="mt-8 border-b border-black/50 lg:mt-12">
        {roles.map((r) => (
          <li key={r.role} data-reveal="rise" className="grid gap-x-12 border-t border-black/50 py-5 text-lg leading-snug lg:grid-cols-12">
            <h3 className="font-semibold lg:col-span-6">{r.role}</h3>
            <p className="lg:col-span-4">{r.company}</p>
            <p className="lg:col-span-2 lg:text-right">{r.period}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
        <p className="max-w-xl text-lg leading-snug">{studies}</p>
        <a href={profile.cv} download className="btn shrink-0 bg-black text-white hover:bg-white hover:text-black">Download CV</a>
      </div>
    </div>
  </section>
);
