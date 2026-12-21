import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
export default function FloatingShapes() {
  const ref = useRef<Group>(null!);
  useFrame(({ viewport }, dt) => {
    ref.current.children.forEach((o, i) => {
      o.rotation.x += dt * 0.19;
      o.rotation.y += dt * 0.27;
      o.position.x = viewport.width * (i ? 0.088 : 0.395);
    });
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 1.46, -0.3]}>
        <icosahedronGeometry args={[0.14, 0]} />
        <meshBasicMaterial
          wireframe
          transparent
          opacity={0.48}
          color="#FFD60A"
        />
      </mesh>
      <mesh position={[0, -1.36, 0]}>
        <torusGeometry args={[0.115, 0.025, 5, 18]} />
        <meshBasicMaterial
          wireframe
          transparent
          opacity={0.36}
          color="#FFF3C4"
        />
      </mesh>
    </group>
  );
}
