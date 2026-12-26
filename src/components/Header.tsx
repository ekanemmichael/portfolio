import { profile } from "@/data/portfolio";

const links = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export const Header = () => (
  <header className="sticky top-0 z-50 bg-black">
    <div className="wrap flex h-16 items-center justify-between">
      <a href="#top" className="logo-link -ml-1 flex items-center gap-2 font-semibold">
        <span aria-hidden className="logo h-11 w-11" />
        <span className="sr-only sm:not-sr-only">{profile.name}</span>
      </a>
      <nav aria-label="Main" className="flex gap-5 sm:gap-8">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="py-3 text-[15px] text-white/80 transition-colors hover:text-white">{l.label}</a>
        ))}
      </nav>
    </div>
  </header>
);
