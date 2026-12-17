"use client";
import { Canvas, useFrame } from "@react-three/fiber";

import { useEffect, useState, useRef, useMemo } from "react";
import { Mesh, Vector2, ShaderMaterial } from "three";
import { useReducedMotion, useInView } from "motion/react";
const vertexShader = `
varying vec3 P, smoothNormal;
varying float fold;
uniform float time,pressure;
uniform vec2 mouse,origin;
uniform float age;
// Compute the radial displacement and its gradient together. The tangent
// component of the gradient gives a smooth normal without offset samples.
void main(){
 vec3 n=position;
 float a=time*.53;
 float A=4.1*n.x+a,B=3.5*n.y-a*.66,C=4.*n.y+2.*n.x+a,D=2.*n.z;
 float E=4.*n.z+3.4*n.y+a*.57,F=6.*n.x-4.*n.y+a;
 vec2 diff=n.xy-mouse;
 float dent=.18*exp(-4.*dot(diff,diff));
 float r=1.+.105*sin(A)*cos(B)+.088*sin(C)*cos(D)+.077*cos(E)+.04*sin(F)-dent;
 float cd=.088*cos(C)*cos(D);
 vec3 g=vec3(.4305*cos(A)*cos(B)+2.*cd+.24*cos(F),
 -.3675*sin(A)*sin(B)+4.*cd-.2618*sin(E)-.16*cos(F),
 -.176*sin(C)*sin(D)-.308*sin(E));
 g.xy+=8.*dent*diff;
 // A damped travelling wave radiates from the actual contact point.
 if(age<1.55){
   vec2 offset=n.xy-origin;
   float distanceToTap=sqrt(dot(offset,offset)+.0025);
   float phase=distanceToTap-age*1.8;
   float envelope=.054*exp(-4.5*phase*phase-2.1*age);
   r-=envelope*cos(13.*phase);
   g.xy+=offset/distanceToTap*envelope*(9.*phase*cos(13.*phase)+13.*sin(13.*phase));
 }
 vec3 stretch=vec3(1.01+.1*pressure,1.-.19*pressure,1.);
 vec3 p=n*r*stretch;
 smoothNormal=normalMatrix*normalize(((r+dot(g,n))*n-g)/stretch);
 P=(modelViewMatrix*vec4(p,1.)).xyz;
 vec2 uv=P.xy+refract(vec3(0.,0.,-1.),smoothNormal,.71).xy*1.65;
 fold=sin(uv.x*4.8+uv.y*3.2+time*.46+sin(uv.y*4.-time*.32));
 gl_Position=projectionMatrix*vec4(P,1.);
}`;
const fragmentShader = `
varying vec3 P, smoothNormal;
varying float fold;
uniform float time;
// One procedurally placed pocket per cell. No texture reads or loops.
vec3 pocket(vec2 pos){
 vec2 cell=floor(pos);
 vec3 seed=fract(cell.xyx*vec3(.1031,.1030,.0973));
 seed+=dot(seed,seed.yzx+33.33);
 vec3 rnd=fract((seed.xxy+seed.yzz)*seed.zyx);
 vec2 local=fract(pos)-.5-(rnd.xy-.5)*.62;
 float radius=.025+.099*rnd.z*rnd.z;
 // Reject empty cells and pixels outside each pocket before shading.
 if(rnd.z<=.24 || dot(local,local)>1.24*radius*radius)return vec3(0.);
 vec2 uv=local/radius;
 float d=length(uv);
 float rim=1.-smoothstep(.08,.28,abs(d-.83));
 float shine=1.-smoothstep(.06,.36,length(uv-vec2(-.32,.42)));
 return vec3(rim,shine,1.-smoothstep(.55,1.,d))*smoothstep(.24,.67,rnd.z);
}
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
// Soft internal folds and air bubbles under the reflective outer layer.

gold=mix(gold,vec3(1.,.99,.78),.23*smoothstep(.81,1.,fold)*z);
vec3 air=pocket((P.xy+T.xy*.095)*4.45-vec2(.04,.155)*time);
gold-=vec3(.04,.15,.17)*air.z*z;
gold=mix(gold,vec3(1.,1.,.97),(.46*air.x+.96*air.y)*smoothstep(.2,.72,z));
vec2 q=R.xy;
q.y-=.24*q.x;
float spec=spot(q,vec2(-.38,.74),vec2(.47,.13),.18)+.63*spot(q,vec2(-.33,.57),vec2(.46,.19),.96)+.86*spot(q,vec2(.81,.18),vec2(.07,.5),.35)+.7*spot(q,vec2(.27,-.78),vec2(.55,.085),.51);
float band=sin(17.*z+3.*N.y+N.x*2.);
spec*=smoothstep(-.5,.1,R.z);
spec+=smoothstep(.72,.99,band)*(.6-.55*z)+pow(1.-abs(z-.22),38.)*.83;
gold=mix(gold,vec3(1.),clamp(spec,0.,1.));
gl_FragColor=vec4(gold,.96);
}`;
type Impact = { current: { x: number; y: number; serial: number } };
function Sculpture({
  impact,
  pressed,
  still,
  compact,
}: {
  impact: Impact;
  pressed: boolean;
  still: boolean;
  compact: boolean;
}) {
  const ref = useRef<Mesh>(null),
    vel = useRef(0),
    lastImpact = useRef(0);
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      age: { value: 2 },
      origin: { value: new Vector2() },
      pressure: { value: 0 },
      mouse: { value: new Vector2(3, 3) },
    }),
    [],
  );
  useFrame(({ pointer }, delta) => {
    if (still || !ref.current) return;
    const uniforms = (ref.current.material as ShaderMaterial).uniforms;
    const d = Math.min(0.05, delta);
    uniforms.time.value += d;
    uniforms.age.value += d;
    const hit = impact.current;
    if (hit.serial !== lastImpact.current) {
      lastImpact.current = hit.serial;
      uniforms.origin.value.set(hit.x, hit.y);
      uniforms.age.value = 0;
      vel.current = 6;
    }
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
      <sphereGeometry args={[1, compact ? 64 : 112, compact ? 48 : 84]} />
      <shaderMaterial
        transparent
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
export default function JellyScene({
  pressed,
  impact,
}: {
  pressed: boolean;
  impact: Impact;
}) {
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
          resize={{ offsetSize: true }}
          gl={{ antialias: false, alpha: true }}
          camera={{ position: [0, 0, 4], zoom: 1 }}
          onCreated={({ camera, size, gl }) => {
            camera.zoom = size.width / 2.55;
            camera.updateProjectionMatrix();
            gl.domElement.closest(".art")?.classList.add("live");
          }}
          dpr={[1, compact ? 1 : 1.25]}
          frameloop={visible && !still ? "always" : "demand"}
        >
          <Fit />
          <Sculpture
            impact={impact}
            compact={compact}
            pressed={pressed}
            still={!!still}
          />
        </Canvas>
      )}
    </div>
  );
}
function Fit() {
  // Stable CSS dimensions avoid reallocating the drawing buffer while
  // the enclosing sculpture rotates. Reduce resolution on sustained stalls.
  const sample = useRef({ elapsed: 0, frames: 0, slow: 0 });
  useFrame(({ camera, size, viewport, setDpr }, delta) => {
    const stats = sample.current;
    if (delta > 0 && delta < 0.25) {
      stats.elapsed += delta;
      stats.frames++;
      if (delta > 0.023) stats.slow++;
      if (stats.elapsed > 0.65) {
        if (stats.slow > stats.frames * 0.32 && viewport.dpr > 0.72)
          setDpr(Math.max(0.72, viewport.dpr * 0.77));
        stats.frames = stats.elapsed = stats.slow = 0;
      }
    }

    if (camera.zoom !== size.width / 2.55) {
      camera.zoom = size.width / 2.55;
      camera.updateProjectionMatrix();
    }
  }, -1);
  return null;
}
