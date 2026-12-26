import { education, profile, roles } from "@/data/portfolio";
import { Title } from "./Title";

export const Experience = () => (
  <section id="experience" className="bg-flame text-black">
    <div className="wrap py-20 lg:py-32">
      <h2 className="display text-[clamp(2.5rem,8.2vw,8.25rem)]"><Title>Experience</Title></h2>
      <ul className="mt-8 border-b border-black/50 lg:mt-12">
        {roles.map((r) => (
          <li key={r.role} data-reveal="rise" className="grid gap-x-12 gap-y-2 border-t border-black/50 py-6 text-lg leading-snug lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="text-xl font-semibold leading-snug">{r.role}</h3>
              <p>{r.company}</p>
            </div>
            <p className="lg:order-last lg:col-span-2 lg:text-right">{r.period}</p>
            <p className="lg:col-span-5">{r.detail}</p>
          </li>
        ))}
      </ul>
      <h3 className="mt-20 text-3xl font-semibold">Education</h3>
      <ul className="mt-8 grid gap-8 text-lg leading-snug sm:grid-cols-3">
        {education.map((e) => (
          <li key={e.degree} data-reveal="rise">
            <h4 className="font-semibold">{e.degree}</h4>
            <p className="mt-2">{e.school}</p>
            <p>{e.period}</p>
          </li>
        ))}
      </ul>
      <a href={profile.cv} download className="btn mt-14 bg-black text-white hover:bg-white hover:text-black">Download CV</a>
    </div>
  </section>
);
