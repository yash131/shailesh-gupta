import { useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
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
  function move(e: ReactPointerEvent<HTMLElement>) {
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

// Keep the link and its text stationary. Only the translucent surface compresses.
// The first release frame preserves the squash even for very brief taps.
export function useGelPress() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Map<number, HTMLElement>();
    const animations = new Map<HTMLElement, Animation>();
    function play(
      skin: HTMLElement,
      frames: Keyframe[],
      duration: number,
      hold = false,
    ) {
      animations.get(skin)?.cancel();
      const animation = skin.animate(frames, {
        duration,
        easing: "ease-out",
        fill: hold ? "forwards" : "none",
      });
      animations.set(skin, animation);
      if (!hold)
        animation.onfinish = () => {
          if (animations.get(skin) === animation) animations.delete(skin);
        };
    }
    function press(e: PointerEvent) {
      if (e.button !== 0 || reduced.matches || !(e.target instanceof Element))
        return;
      const button = e.target.closest<HTMLElement>(".btn:not(:disabled)");
      const skin = button?.querySelector<HTMLElement>(".skin");
      if (!skin || !button || !skin.animate) return;
      const rect = button.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      skin.style.setProperty("--touch", x * 100 + "%");
      active.set(e.pointerId, skin);
      play(skin, [{ scale: "1 1" }, { scale: "1.065 .76" }], 90, true);
    }
    function release(e: PointerEvent) {
      const skin = active.get(e.pointerId);
      if (!skin) return;
      active.delete(e.pointerId);
      if (reduced.matches || e.type === "pointercancel") {
        animations.get(skin)?.cancel();
        animations.delete(skin);
        return;
      }
      play(
        skin,
        [
          { scale: "1.065 .76", offset: 0 },
          { scale: ".925 1.17", offset: 0.19 },
          { scale: "1.055 .91", offset: 0.39 },
          { scale: ".975 1.055", offset: 0.59 },
          { scale: "1.012 .982", offset: 0.79 },
          { scale: "1 1", offset: 1 },
        ],
        590,
      );
    }
    function reset() {
      animations.forEach((a) => a.cancel());
      animations.clear();
      active.clear();
    }
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", release, true);
    window.addEventListener("blur", reset);
    return () => {
      reset();
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      window.removeEventListener("blur", reset);
    };
  }, []);
}
