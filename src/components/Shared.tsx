import { profile } from "../data/profile";
import gsap from "gsap";
import { useState } from "react";
export const sections = [
  "Home",
  "About",
  "Expertise",
  "Experience",
  "Education",
  "Contact",
];
// Called inside the page GSAP context so a StrictMode remount reverts it.
export function scrambleKicker(label: HTMLElement) {
  const text = label.textContent ?? "";
  const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ✦";
  const state = { progress: 0 };
  let frame = -1;
  gsap.to(state, {
    progress: 1,
    duration: 0.6,
    ease: "none",
    scrollTrigger: { trigger: label, start: "top 98%", once: true },
    onUpdate: () => {
      const next = Math.floor(state.progress * 15);
      if (next === frame) return;
      frame = next;
      label.textContent = [...text]
        .map((c, i) =>
          i < Math.floor(state.progress * text.length) || /\s/.test(c)
            ? c
            : pool[Math.floor(Math.random() * pool.length)],
        )
        .join("");
    },
    onComplete: () => {
      label.textContent = text;
    },
  });
}
export function Heading({ n, title }: { n: number; title: string }) {
  return (
    <>
      <small className="label" aria-label={`0${n} — ${sections[n]}`}>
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
export function attachMagnet(el: HTMLElement, signal: AbortSignal) {
  const x = gsap.quickTo(el, "x", { duration: 0.24, ease: "power3.out" });
  const y = gsap.quickTo(el, "y", { duration: 0.24, ease: "power3.out" });
  const release = gsap.to(el, {
    x: 0,
    y: 0,
    duration: 0.68,
    ease: "elastic.out(1,.35)",
    paused: true,
  });
  el.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      release.pause();
      const box = el.getBoundingClientRect();
      const dx = ((e.clientX - box.left) / box.width) * 2 - 1;
      const dy = ((e.clientY - box.top) / box.height) * 2 - 1;
      const pull = 6 / Math.max(1, Math.hypot(dx, dy));
      x(dx * pull);
      y(dy * pull);
    },
    { signal },
  );
  const reset = () => {
    x.tween.pause();
    y.tween.pause();
    release.invalidate().restart();
  };
  el.addEventListener("pointerleave", reset, { signal });
  el.addEventListener("pointercancel", reset, { signal });
}
export function CV() {
  const [run, set] = useState(false);
  return (
    <a
      download="Shailesh-Gupta.pdf"
      href={profile.cvUrl}
      onClick={() => set(true)}
      onAnimationEnd={() => set(false)}
      className={"pill cv " + (run ? "loading" : "")}
    >
      Download CV <Arrow down />
    </a>
  );
}
