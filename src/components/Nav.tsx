import { CV, sections } from "./Shared";
import { useState } from "react";
export default function Nav() {
  const [open, set] = useState(false);
  return (
    <header
      className={open ? "open" : ""}
      onKeyDown={(e) => e.key === "Escape" && set(false)}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) set(false);
      }}
    >
      <a href="#Home" className="logo" aria-label="Shailesh Gupta home">
        SG<span>.</span>
      </a>
      <nav aria-label="Portfolio sections">
        {sections.map((s, i) => (
          <a key={s} style={{ animationDelay: i * 0.06 + "s" }} href={"#" + s}>
            {s}
          </a>
        ))}
      </nav>
      <CV />
      <button className="menu" aria-expanded={open} onClick={() => set(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <i id="progress" />
    </header>
  );
}
