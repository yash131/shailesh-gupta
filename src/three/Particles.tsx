import type { ShaderMaterial } from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector2 } from "three";
import { motion as m } from "../hooks/useLenis";
import { vertex, fragment } from "./shaders";
function formations(count: number) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.canvas.width = 300;
  ctx.canvas.height = 160;
  ctx.font = "bold 156px Arial";
  ctx.fillText("SG", 32, 132);
  const data = ctx.getImageData(0, 0, 300, 160).data;
  const glyph: number[] = [];
  for (let i = 0; i < data.length / 4; i++)
    if (data[4 * i + 3] > 100) glyph.push(i);
  const arrays: Record<string, number[]> = {
    position: [],
    monogram: [],
    wave: [],
    knot: [],
    helix: [],
    stars: [],
    globe: [],
    halo: [],
    seed: [],
  };
  const { sin, cos, random: r, sqrt } = Math;
  for (let i = 0; i < count; i++) {
    const k = i / count,
      a = r() * 6.283,
      b = 2 * r() - 1,
      d = sqrt(1 - b * b),
      s = r(),
      j = () => r() - 0.5;
    const R =
      k < 0.69 ? 1 + 0.025 * j() : k < 0.83 ? r() : 1.04 + r() ** 3 * 0.9;
    if (k > 0.91)
      arrays.position.push(
        1.34 * cos(a),
        0.44 * sin(a) + j() * 0.041,
        1.27 * sin(a),
      );
    else arrays.position.push(R * d * cos(a), R * b, R * d * sin(a));
    let g = glyph[Math.floor(r() * glyph.length)];
    arrays.monogram.push(
      ((g % 300) - 145) / 92,
      (80 - Math.floor(g / 300)) / 92,
      j() * 0.23,
    );
    arrays.wave.push(j() * 3.5, j() * 0.09, j() * 2.3);
    const q = 0.79 + 0.31 * cos(3 * a);
    arrays.knot.push(
      q * cos(2 * a) + j() * 0.13,
      q * sin(2 * a) + j() * 0.13,
      0.48 * sin(3 * a),
    );
    let y = 2.9 * j(),
      angle = y * 5 + (i % 2) * Math.PI,
      h = i % 9 ? 0.56 : r() * 0.56;
    arrays.helix.push(h * cos(angle) + j() * 0.06, y, h * sin(angle));
    const ring = i % 6 ? 0.94 + 0.16 * j() : r() * 1.6;
    arrays.stars.push(
      ring * cos(a),
      ring * sin(a),
      0.27 * sin(4 * a) + j() * 0.09,
    );
    const lat = Math.round(b * 32) / 32,
      rad = sqrt(1 - lat * lat);
    arrays.globe.push(rad * cos(a), lat, rad * sin(a));
    const outer = 1.04 + r() ** 4 * 1.4;
    arrays.halo.push(outer * cos(a), outer * sin(a), j() * 0.43);
    arrays.seed.push(s);
  }
  return Object.entries(arrays).map(
    ([name, values]) => [name, new Float32Array(values)] as const,
  );
}
export default function Particles({
  mobile,
  lite,
}: {
  mobile: boolean;
  lite: boolean;
}) {
  const materials = useRef<(ShaderMaterial | null)[]>([]);
  const attrs = useMemo(() => formations(mobile ? 3500 : 9000), [mobile]);
  // Uniformly sample the full formations so the orbit and both helix strands
  // remain visible when reducing the two translucent trail passes.
  const sample = useMemo(() => {
    const count = mobile ? 3500 : 9000;
    return new Uint16Array(
      Array.from({ length: count }, (_, i) => (i * 3253) % count),
    );
  }, [mobile]);
  const u = useMemo(
    () => ({
      clockTime: { value: 0 },
      stage: { value: 0 },
      velocity: { value: 0 },
      pointer: { value: new Vector2() },
      hit: { value: new Vector2() },
      center: { value: new Vector2() },
      radius: { value: 1 },
      force: { value: 0 },
      job: { value: -1 },
      burstAge: { value: 10 },
      scalePx: { value: 1 },
      loading: { value: 1 },
    }),
    [],
  );
  const keys = useMemo(() => Object.keys(u) as (keyof typeof u)[], [u]);
  useFrame(({ camera, size, gl }, dt) => {
    const delta = Math.min(0.05, dt),
      w = (4.97 * size.width) / size.height,
      // Keep all eight original GPU formations within the six section stages.
      t = size.width >= 769 ? m.stage + Math.min(m.stage, 1) : m.stage;
    u.clockTime.value += delta;
    u.stage.value = t;
    u.velocity.value = m.velocity;
    u.job.value = m.job;
    u.radius.value = mobile
      ? Math.min(w * 0.29, (4.97 * 128) / size.height)
      : Math.min(1.21, w * 0.149);
    u.center.value.set(
      mobile ? 0 : w * 0.229 * (1 - m.loading),
      mobile
        ? 4.97 *
            (0.5 - (m.diagram - window.scrollY) / size.height) *
            (1 - Math.min(t, 1)) *
            (1 - m.loading)
        : 0.08,
    );
    u.scalePx.value = gl.getPixelRatio() * (mobile ? 0.59 : 1);
    u.pointer.value.set(m.x * w, m.y * 4.97);
    u.hit.value.set(m.hx * w, m.hy * 4.97);
    u.burstAge.value = m.age;
    u.force.value = m.force;
    u.loading.value = m.loading;
    for (const material of materials.current)
      if (material) {
        for (const key of keys) material.uniforms[key].value = u[key].value;
      }
    camera.position.z = 6 - 1.48 * Math.sin(t * Math.PI) ** 4;
    camera.rotation.set(m.y * 0.047, m.x * 0.055, 0.055 * Math.sin(t * 6.28));
  });
  return (
    <>
      {(mobile || lite ? [0] : [2, 1, 0]).map((trail) => (
        <points key={trail} frustumCulled={false}>
          <bufferGeometry
            drawRange-start={0}
            drawRange-count={trail ? 2400 : sample.length}
          >
            <bufferAttribute attach="index" args={[sample, 1]} />
            {attrs.map(([key, array]) => (
              <bufferAttribute
                key={key}
                attach={"attributes-" + key}
                args={[array, key === "seed" ? 1 : 3]}
              />
            ))}
          </bufferGeometry>
          <shaderMaterial
            ref={(el) => {
              materials.current[trail] = el;
            }}
            transparent
            depthWrite={false}
            vertexShader={vertex}
            fragmentShader={fragment}
            uniforms={{ ...u, trail: { value: trail } }}
          />
        </points>
      ))}
    </>
  );
}
