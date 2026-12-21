import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export default function Preloader() {
  const field = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = field.current!;
    const ctx = canvas.getContext("2d")!;
    const cx = (canvas.width - 240) / 2,
      cy = (canvas.height - 130) / 2;
    ctx.font = "bold 136px Arial";
    ctx.fillText("SG", 14, 113);
    const mask = ctx.getImageData(0, 0, 240, 130).data;
    const dots: number[] = [];
    for (let y = 0; y < 130; y += 4)
      for (let x = 0; x < 240; x += 4) {
        if (mask[(y * 240 + x) * 4 + 3] > 100)
          dots.push(
            x + cx,
            y + cy,
            (Math.random() - 0.5) * 870,
            (Math.random() - 0.5) * 630,
          );
      }
    const progress = { v: 1 };
    ctx.fillStyle = "#111111";
    // Draw the same converging field without rebuilding a large SVG path each frame.
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < dots.length; i += 4)
        ctx.fillRect(
          Math.round(dots[i] + dots[i + 2] * progress.v),
          Math.round(dots[i + 1] + dots[i + 3] * progress.v),
          3,
          3,
        );
    };
    draw();
    const tl = gsap
      .timeline({ onUpdate: draw })
      .to(progress, { v: 0, duration: 0.72, ease: "power3.out" })
      .to(progress, { v: 0.8, duration: 0.44, ease: "power3.in" }, 0.88);
    return () => {
      tl.kill();
    };
  }, []);
  return (
    <div className="loader" aria-hidden>
      <div>
        <canvas width="1120" height="780" ref={field} />
      </div>
      <small>0%</small>
    </div>
  );
}
