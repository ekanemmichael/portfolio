import { useState } from "react";
import { profile } from "@/data/portfolio";
import { Title } from "./Title";

export const Contact = () => {
  const [label, setLabel] = useState("Copy address");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setLabel("Copied");
    } catch {
      setLabel("Couldn’t copy");
    }
    setTimeout(() => setLabel("Copy address"), 2000);
  };

  return (
    <footer id="contact" className="overflow-hidden bg-bg">
      <div className="wrap pt-20 lg:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="display text-[clamp(2.5rem,7.4vw,7.5rem)]"><Title>{"Let’s build\nsomething"}</Title></h2>
            <a href={`mailto:${profile.email}`} className="mt-8 block break-words text-xl font-semibold underline decoration-flame decoration-2 underline-offset-8 sm:text-3xl">
              {profile.email}
            </a>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={`mailto:${profile.email}`} className="btn bg-flame text-black hover:bg-fg hover:text-bg">Email me</a>
              <button type="button" onClick={copyEmail} className="btn border border-fg/40 hover:bg-fg/10">
                <span aria-live="polite">{label}</span>
              </button>
            </div>
          </div>
          <span aria-hidden className="logo logo-loop mx-auto w-60 lg:col-span-4 lg:w-full" />
        </div>
        <div className="mt-20 flex flex-col gap-2 border-t border-fg/20 py-6 text-fg/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <nav aria-label="Profiles" className="flex gap-7">
            {profile.links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-fg">{l.label}</a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};
