import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Work } from "./components/Work";
import { Experience } from "./components/Experience";
import { Contact } from "./components/Contact";

const App = () => (
  <>
    <a href="#work" className="btn sr-only bg-white text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60]">
      Skip to work
    </a>
    <Header />
    <main>
      <Hero />
      <Work />
      <Experience />
    </main>
    <Contact />
  </>
);

export default App;
