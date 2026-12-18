import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useFlightStore } from "../store/flightStore";

const ARM_POSITIONS: [number, number, number][] = [
  [-0.22, 0.02, -0.22],
  [0.22, 0.02, -0.22],
  [-0.22, 0.02, 0.22],
  [0.22, 0.02, 0.22],
];

const ARM_ROTATIONS: number[] = [
  Math.PI / 4,
  -Math.PI / 4,
  -Math.PI / 4,
  Math.PI / 4,
];

interface DroneModelProps {
  groupRef: RefObject<THREE.Group | null>;
}

export function DroneModel({ groupRef }: DroneModelProps) {
  const propRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((_, delta) => {
    const { armed, throttle } = useFlightStore.getState().input;
    const speed = armed ? 18 + throttle * 55 : 0;
    for (let i = 0; i < 4; i++) {
      const prop = propRefs.current[i];
      if (prop) {
        const dir = i === 0 || i === 3 ? 1 : -1;
        prop.rotation.y += delta * speed * dir;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Main carbon chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.06, 0.24]} />
        <meshStandardMaterial color="#181d26" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Top battery pack */}
      <mesh position={[0, 0.055, 0.01]} castShadow>
        <boxGeometry args={[0.1, 0.05, 0.14]} />
        <meshStandardMaterial color="#0f172a" metalness={0.3} roughness={0.5} />
      </mesh>

      {/* Front FPV camera pod */}
      <mesh position={[0, 0.01, -0.135]} castShadow>
        <boxGeometry args={[0.07, 0.05, 0.05]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.01, -0.162]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.01, 16]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.6} />
      </mesh>

      {/* Front orientation LED bar (cyan) */}
      <mesh position={[0, -0.01, -0.122]}>
        <boxGeometry args={[0.11, 0.012, 0.008]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Rear orientation LED bar (red) */}
      <mesh position={[0, 0.01, 0.122]}>
        <boxGeometry args={[0.11, 0.012, 0.008]} />
        <meshBasicMaterial color="#f43f5e" />
      </mesh>

      {/* 4 carbon arms, motors & spinning props */}
      {ARM_POSITIONS.map((pos, i) => (
        <group key={i}>
          <mesh
            position={[pos[0] * 0.5, 0, pos[2] * 0.5]}
            rotation={[0, ARM_ROTATIONS[i], 0]}
            castShadow
          >
            <boxGeometry args={[0.028, 0.016, 0.31]} />
            <meshStandardMaterial color="#1e2532" metalness={0.5} roughness={0.4} />
          </mesh>

          <mesh position={pos} castShadow>
            <cylinderGeometry args={[0.028, 0.03, 0.032, 16]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
          </mesh>

          <mesh
            ref={(el) => {
              propRefs.current[i] = el;
            }}
            position={[pos[0], pos[1] + 0.022, pos[2]]}
          >
            <boxGeometry args={[0.24, 0.004, 0.024]} />
            <meshStandardMaterial
              color={i < 2 ? "#38bdf8" : "#94a3b8"}
              metalness={0.3}
              roughness={0.4}
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
