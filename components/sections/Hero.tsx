"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, MapPin, Mouse, Hand } from "lucide-react";
import { JellyButton, DownloadCV } from "../jelly/ui";
import { headline, intro, location, name } from "../../data/portfolio";
const JellyScene = dynamic(() => import("../three/JellyScene"), { ssr: false });
export default function Hero() {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const [pressed, set] = useState(false);
  return (
    <section id="home">
      <div className="hero">
        <div className="bio">
          <div className="eyebrow">Executive portfolio</div>
          <h1>
            {name.split(" ")[0]}
            <br />
            {name.split(" ")[1]}
            <span>.</span>
          </h1>
          <h2>
            {headline.split(" Strategic")[0]}
            <br />
            Strategic{headline.split(" Strategic")[1]}
          </h2>
          <p>{intro}</p>
          <div className="actions">
            <JellyButton href="#experience" kind="gold">
              Explore My Experience <ArrowDown />
            </JellyButton>
            <DownloadCV />
            <JellyButton href="#contact" kind="flat">
              Let’s Connect <ArrowUpRight />
            </JellyButton>
          </div>
        </div>
        <div className="orbit">
          <div className="shadowPool" />
          <div
            className="art"
            onPointerMove={(e) => {
              if (
                e.pointerType !== "mouse" ||
                matchMedia("(prefers-reduced-motion:reduce)").matches
              )
                return;
              const { currentTarget: art, clientX, clientY } = e;
              cancelAnimationFrame(frame.current);
              frame.current = requestAnimationFrame(() => {
                const drops = Array.from(
                  art.querySelectorAll<HTMLElement>(".drop"),
                );
                const positions = drops.map((drop) =>
                  drop.getBoundingClientRect(),
                );
                drops.forEach((drop, i) => {
                  const r = positions[i],
                    dx = r.x + r.width / 2 - clientX,
                    dy = r.y + r.height / 2 - clientY;
                  const factor =
                    Math.max(0, 1 - Math.hypot(dx, dy) / 140) * 0.65;
                  drop.style.translate = factor
                    ? Math.round(dx * factor) +
                      "px " +
                      Math.round(dy * factor) +
                      "px"
                    : "";
                });
              });
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              set(true);
            }}
            onPointerUp={() => set(false)}
            onPointerCancel={() => set(false)}
            onPointerLeave={(e) => {
              cancelAnimationFrame(frame.current);
              set(false);
              e.currentTarget
                .querySelectorAll<HTMLElement>(".drop")
                .forEach((d) => (d.style.translate = ""));
            }}
          >
            <div className="backup" />
            <JellyScene pressed={pressed} />
            <span aria-hidden="true">SG</span>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <i className={"drop d" + i} key={i} />
            ))}
          </div>
          <div className="hint">
            <Hand /> Touch to interact
          </div>
        </div>
      </div>
      <div className="base">
        <JellyButton href="#about" kind="flat">
          <Mouse /> Scroll to explore
        </JellyButton>
        <span>
          <MapPin />
          {location}
        </span>
      </div>
    </section>
  );
}
