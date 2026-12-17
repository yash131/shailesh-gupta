import { useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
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
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function move(e: PointerEvent<HTMLElement>) {
    if (off || e.pointerType !== "mouse") return;
    const { currentTarget: target, clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = target.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const a = (clientX - r.left) / r.width,
        b = (clientY - r.top) / r.height;
      x.set((a - 0.5) * (card ? 5 : 12));
      y.set((b - 0.5) * (card ? 5 : 9));
      if (!card) {
        target.style.setProperty("--x", Math.round(a * 20) * 5 + "%");
        target.style.setProperty("--y", Math.round(b * 20) * 5 + "%");
      }
    });
  }
  return {
    style: card
      ? { rotateY: sx, rotateX: sy, transformPerspective: 850 }
      : { x: sx, y: sy },
    onPointerMove: move,
    onPointerLeave: () => {
      cancelAnimationFrame(frame.current);
      x.set(0);
      y.set(0);
    },
  };
}
