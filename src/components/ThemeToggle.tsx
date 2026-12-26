import { Moon, Sun } from "lucide-react";
import type { MouseEvent } from "react";
import { reducedMotion } from "@/hooks/useCanvas";

const root = document.documentElement;

const apply = (theme: string) => {
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#ffffff" : "#000000");
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage can be blocked. The switch still works for this visit.
  }
};

const toggle = (e: MouseEvent<HTMLButtonElement>) => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  if (!document.startViewTransition || reducedMotion()) return apply(next);

  // The new theme opens as a circle from the button
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const size = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => apply(next)).ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${size}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
      ))
    .catch(() => {});
};

export const ThemeToggle = () => (
  <button type="button" onClick={toggle} aria-label="Switch between dark and light mode" className="-mr-2.5 grid h-11 w-11 place-items-center rounded-full hover:bg-fg/10">
    <Sun size={20} aria-hidden className="only-dark" />
    <Moon size={20} aria-hidden className="only-light" />
  </button>
);
