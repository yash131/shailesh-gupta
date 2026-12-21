import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
export default function Preloader() {
  const path = useRef<SVGPathElement>(null!);
  useLayoutEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 130;
    const ctx = canvas.getContext("2d")!;
    ctx.font = "bold 136px Arial";
    ctx.fillText("SG", 14, 113);
    const mask = ctx.getImageData(0, 0, 240, 130).data;
    const dots: number[][] = [];
    for (let y = 0; y < 130; y += 4)
      for (let x = 0; x < 240; x += 4) {
        if (mask[(y * 240 + x) * 4 + 3] > 100)
          dots.push([
            x,
            y,
            (Math.random() - 0.5) * 870,
            (Math.random() - 0.5) * 630,
          ]);
      }
    const shape = path.current,
      progress = { v: 1 };
    const draw = () =>
      shape?.setAttribute(
        "d",
        dots
          .map(
            ([x, y, dx, dy]) =>
              "M" +
              Math.round(x + dx * progress.v) +
              " " +
              Math.round(y + dy * progress.v) +
              "h.01",
          )
          .join(""),
      );
    const tl = gsap
      .timeline({ onUpdate: draw })
      .to(progress, { v: 0, duration: 0.96, ease: "power3.out" })
      .to(progress, { v: 0.8, duration: 0.52, ease: "power3.in" }, 1.13);
    return () => {
      tl.kill();
    };
  }, []);
  return (
    <div className="loader" aria-hidden>
      <svg viewBox="0 0 240 130" width="240" overflow="visible">
        <path
          ref={path}
          stroke="#111111"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <small>0%</small>
    </div>
  );
}
