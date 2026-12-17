import { useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import type { PointerEvent } from "react";
export const spring = {
  type: "spring",
  stiffness: 335,
  damping: 19,
  mass: 0.85,
} as const;
export function useJellyPhysics(card = false) {
  const x = useMotionValue(0),
    y = useMotionValue(0),
    sx = useSpring(x, spring),
    sy = useSpring(y, spring),
    off = useReducedMotion();
  function move(e: PointerEvent<HTMLElement>) {
    if (off || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect(),
      a = (e.clientX - r.left) / r.width,
      b = (e.clientY - r.top) / r.height;
    x.set((a - 0.5) * (card ? 6 : 15));
    y.set((b - 0.5) * (card ? 6 : 10));
    e.currentTarget.style.setProperty("--x", a * 100 + "%");
    e.currentTarget.style.setProperty("--y", b * 100 + "%");
  }
  return {
    style: card
      ? { rotateY: sx, rotateX: sy, transformPerspective: 850 }
      : { x: sx, y: sy },
    onPointerMove: move,
    onPointerLeave: () => {
      x.set(0);
      y.set(0);
    },
  };
}
export function useChoreography() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false,
      cleanup = () => {};
    Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("lenis"),
    ]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.14 });
      lenis.on("scroll", ScrollTrigger.update);
      const ctx = gsap.context(() => {
        gsap.fromTo(
          ".stream",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".timeline",
              start: "top 65%",
              end: "bottom 60%",
              scrub: true,
            },
          },
        );
        gsap.utils
          .toArray<HTMLElement>("section h2")
          .forEach((el) =>
            gsap.from(el, {
              y: 30,
              opacity: 0.2,
              duration: 0.85,
              ease: "back.out(1.45)",
              scrollTrigger: { trigger: el, start: "top 96%", once: true },
            }),
          );
        gsap.to(".orbit", {
          yPercent: 13,
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(document.body);
      cleanup = () => {
        ro.disconnect();
        ctx.revert();
        lenis.destroy();
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
}
