import { useState } from "react";
export const sections = [
  "Home",
  "About",
  "Expertise",
  "Experience",
  "Education",
  "Contact",
];
export function Heading({ n, title }: { n: number; title: string }) {
  return (
    <>
      <small className="label">
        0{n} — {sections[n]}
      </small>
      <h2 data-text={title}>{title}</h2>
    </>
  );
}
export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d={down ? "M12 3v16m-7-7 7 7 7-7M4 22h16" : "M4 20 20 4M6 4h14v14"}
      />
    </svg>
  );
}
export function CV() {
  const [run, set] = useState(false);
  return (
    <a
      download="Shailesh-Gupta.pdf"
      href="/Shailesh_Gupta_CV.pdf"
      onClick={() => set(true)}
      onAnimationEnd={() => set(false)}
      className={"pill cv " + (run ? "loading" : "")}
    >
      Download CV <Arrow down />
    </a>
  );
}
