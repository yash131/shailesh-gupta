"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { useEffect, useState, useRef, useMemo } from "react";
import { Mesh, Vector2, ShaderMaterial } from "three";
import { useReducedMotion, useInView } from "motion/react";
const vertexShader = `
varying vec3 P, smoothNormal;
uniform float time,pressure;
uniform vec2 mouse;
vec3 deform(vec3 n){
 float a=time*.53;
 float h=0.105*sin(4.1*n.x+a)*cos(3.5*n.y-a*.66)+.088*sin(4.*n.y+2.*n.x+a)*cos(2.*n.z)+.077*cos(4.*n.z+3.4*n.y+a*.57)+.04*sin(6.*n.x-4.*n.y+a);
 h-=.18*exp(-4.*dot(n.xy-mouse,n.xy-mouse));
 vec3 p=n*(1.+h);
 p.xy*=vec2(1.01+.1*pressure,1.-.19*pressure);
 return p;
}
void main(){
 vec3 n=position;
 vec3 u=normalize(cross(n,abs(n.y)>.97?vec3(1,0,0):vec3(0,1,0)));
 vec3 v=cross(n,u);
 vec3 p=deform(n);
 vec3 du=deform(normalize(n+.002*u))-deform(normalize(n-.002*u));
 vec3 dv=deform(normalize(n+.002*v))-deform(normalize(n-.002*v));
 smoothNormal=normalMatrix*normalize(cross(du,dv));
 P=(modelViewMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*vec4(P,1.);
}`;
const fragmentShader = `
varying vec3 P, smoothNormal;
float spot(vec2 uv, vec2 center,vec2 radius,float softness){
return 1.-smoothstep(1.-softness,1.+softness,length((uv-center)/radius));}
void main(){
vec3 N=normalize(smoothNormal);
vec3 V=vec3(0.,0.,1.);
vec3 R=reflect(-V,N),T=refract(-V,N,0.71);
float z=abs(N.z),f=pow(1.-z,2.);
vec2 uv=P.xy+T.xy*1.65;
float light=.48+.26*sin(uv.y*4.+uv.x*2.)+.16*cos(uv.x*5.-uv.y*2.)+.14*N.y;
vec3 gold=mix(vec3(1.,.49,.015),vec3(1.,.91,.39),smoothstep(-.15,.8,light));
gold=mix(gold,vec3(1.,.987,.85),smoothstep(.64,1.13,light));
float edge=smoothstep(.45,.91,z);
gold=mix(vec3(1.,.68,.045),gold,edge);
gold+=vec3(.02,.24,.51)*exp(-pow(abs(z-.36)*9.,2.));
gold=mix(gold,vec3(1.,.96,.78),.86*f);
vec2 q=R.xy;
q.y-=.24*q.x;
float spec=spot(q,vec2(-.38,.74),vec2(.47,.13),.18)+.63*spot(q,vec2(-.33,.57),vec2(.46,.19),.96)+.86*spot(q,vec2(.81,.18),vec2(.07,.5),.35)+.7*spot(q,vec2(.27,-.78),vec2(.55,.085),.51);
float band=sin(17.*z+3.*N.y+N.x*2.);
spec*=smoothstep(-.5,.1,R.z);
spec+=smoothstep(.72,.99,band)*(.6-.55*z)+pow(1.-abs(z-.22),38.)*.83;
gold=mix(gold,vec3(1.),clamp(spec,0.,1.));
gl_FragColor=vec4(gold,.96);
}`;
function Sculpture({
  pressed,
  still,
  compact,
}: {
  pressed: boolean;
  still: boolean;
  compact: boolean;
}) {
  const ref = useRef<Mesh>(null),
    vel = useRef(0);
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      pressure: { value: 0 },
      mouse: { value: new Vector2(3, 3) },
    }),
    [],
  );
  useFrame(({ pointer }, delta) => {
    if (still || !ref.current) return;
    const uniforms = (ref.current.material as ShaderMaterial).uniforms;
    const d = Math.min(0.034, delta);
    uniforms.time.value += d;
    const p = uniforms.pressure;
    vel.current += ((Number(pressed) - p.value) * 230 - vel.current * 12) * d;
    p.value += vel.current * d;
    const m = uniforms.mouse.value;
    const inside = pointer.length() > 0.001 && pointer.length() < 0.93;
    m.x += ((inside ? pointer.x * 1.4 : 3) - m.x) * d * 6;
    m.y += ((inside ? pointer.y * 1.4 : 3) - m.y) * d * 6;
    ref.current.rotation.y +=
      ((inside ? pointer.x * 0.55 : 0) - ref.current.rotation.y) * d * 5;
    ref.current.rotation.x +=
      ((inside ? -pointer.y * 0.42 : 0) - ref.current.rotation.x) * d * 5;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, compact ? 96 : 192, compact ? 72 : 144]} />
      <shaderMaterial
        transparent
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
export default function JellyScene({ pressed }: { pressed: boolean }) {
  const host = useRef<HTMLDivElement>(null),
    visible = useInView(host),
    still = useReducedMotion(),
    [ready, set] = useState(false);
  const [compact] = useState(
    () => window.innerWidth < 800 || navigator.hardwareConcurrency < 5,
  );
  useEffect(() => {
    if (document.createElement("canvas").getContext("webgl2"))
      requestAnimationFrame(() => set(true));
  }, []);
  return (
    <div ref={host} className="canvas">
      {ready && (
        <Canvas
          orthographic
          camera={{ position: [0, 0, 4], zoom: 1 }}
          onCreated={({ camera, size, gl }) => {
            camera.zoom = size.width / 2.55;
            camera.updateProjectionMatrix();
            gl.domElement.closest(".art")?.classList.add("live");
          }}
          dpr={[1, compact ? 1 : 1.6]}
          frameloop={visible && !still ? "always" : "demand"}
        >
          <AdaptiveDpr />
          <Fit />
          <Sculpture compact={compact} pressed={pressed} still={!!still} />
        </Canvas>
      )}
    </div>
  );
}
function Fit() {
  useFrame(({ camera, size }) => {
    if (camera.zoom !== size.width / 2.55) {
      camera.zoom = size.width / 2.55;
      camera.updateProjectionMatrix();
    }
  }, -1);
  return null;
}
