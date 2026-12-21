import { lazy, Suspense, useSyncExternalStore } from "react";
import About from "./components/About";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Expertise from "./components/Expertise";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Marquee from "./components/Marquee";
import Cursor from "./components/Cursor";
import Preloader from "./components/Preloader";
import { useLenis } from "./hooks/useLenis";
const Scene = lazy(() => import("./three/Scene"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(fn: () => void) {
  reduced.addEventListener("change", fn);
  return () => reduced.removeEventListener("change", fn);
}
export default function App() {
  const quiet = useSyncExternalStore(subscribe, () => reduced.matches);
  useLenis(quiet);
  return (
    <>
      <div id="world">
        {!quiet && (
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        )}
      </div>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Expertise />
        <Experience />
        <Education />
        <Contact />
        <Marquee reverse />
        <Footer />
      </main>
      <small id="counter">
        <span>01</span> / 06
      </small>
      <a id="top" href="#Home" aria-label="Back to top">
        <svg viewBox="0 0 50 50">
          <circle cx="25" cy="25" r="23" pathLength="1" />
        </svg>
        ↑
      </a>
      {!quiet && (
        <>
          <Preloader />
          <Cursor />
        </>
      )}
    </>
  );
}
