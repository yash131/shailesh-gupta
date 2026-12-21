import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, type BloomEffect } from "postprocessing";
import { useEffect, useRef, useState } from "react";
import Particles from "./Particles";
import FloatingShapes from "./FloatingShapes";
import { motion } from "../hooks/useLenis";
const frameBounds = (): [number, number] => [50, 58];
function Effects() {
  const ref = useRef<BloomEffect>(null!);
  useFrame(() => {
    if (ref.current)
      ref.current.intensity =
        0.18 + Math.min(0.14, Math.abs(motion.velocity) * 0.009);
  });
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={ref}
        luminanceThreshold={0.55}
        intensity={0.18}
        luminanceSmoothing={0.12}
        levels={4}
        mipmapBlur
      />
      <Noise opacity={0.012} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette darkness={0.12} offset={0.24} />
    </EffectComposer>
  );
}
function capabilities() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return { supported: false, software: true };
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    !!ext &&
    /swiftshader|llvmpipe|software/i.test(
      gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    );
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return { supported: true, software };
}
const { supported, software } = capabilities();
export default function Scene() {
  const [lite, degrade] = useState(software);
  const [area, setArea] = useState(innerWidth * innerHeight);
  const [mobile, set] = useState(innerWidth < 768),
    [paused, pause] = useState(document.hidden);
  // Keep the HTML at native resolution. Limit only the background pixels.
  const pixelBudget = software
    ? 190000
    : lite
      ? mobile
        ? 320000
        : 720000
      : mobile
        ? 640000
        : 1650000;
  const pixelRatio = Math.min(
    devicePixelRatio,
    mobile ? 1.2 : 1.4,
    Math.sqrt(pixelBudget / Math.max(1, area)),
  );
  useEffect(() => {
    const resize = () => {
        set(innerWidth < 768);
        setArea(innerWidth * innerHeight);
      },
      change = () => pause(document.hidden);
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", change);
    return () => {
      removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", change);
    };
  }, []);
  useEffect(() => {
    motion.nativeWheel = software || lite || !supported;
    document.body.classList.toggle(
      "graphics-lite",
      lite || mobile || !supported,
    );
    return () => {
      motion.nativeWheel = false;
      document.body.classList.remove("graphics-lite");
    };
  }, [mobile, lite]);
  if (!supported) return null;
  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      gl={{
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      }}
      dpr={pixelRatio}
      camera={{ position: [0, 0, 6], fov: 45 }}
    >
      {!lite && (
        <PerformanceMonitor
          bounds={frameBounds}
          ms={300}
          iterations={4}
          threshold={0.65}
          onDecline={() => degrade(true)}
        />
      )}
      <AdaptiveDpr />
      <Particles mobile={mobile} lite={lite} />
      <FloatingShapes />
      {!mobile && !lite && <Effects />}
    </Canvas>
  );
}
