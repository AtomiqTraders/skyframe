import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useFlightStore } from "../store/flightStore";
import {
  FLIGHT_GATES,
  WEATHER_PRESETS,
  WIND_TURBINES,
  WORLD_BUILDINGS,
  WORLD_TREES,
  getTerrainHeight,
} from "../world/worldData";
import { buildTerrainMeshData } from "../world/terrainGeometry";

function RainField({ active }: { active: boolean }) {
  const ref = useRef<THREE.Points | null>(null);
  const count = 900;

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = Math.random() * 65;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 180;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (!active || !ref.current) return;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const wind = useFlightStore.getState().wind;

    for (let i = 0; i < count; i++) {
      arr[i * 3] += wind.x * delta * 0.8;
      arr[i * 3 + 1] -= 28 * delta;
      arr[i * 3 + 2] += wind.z * delta * 0.8;

      if (arr[i * 3 + 1] < 0) {
        arr[i * 3] = (Math.random() - 0.5) * 180;
        arr[i * 3 + 1] = 55 + Math.random() * 15;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 180;
      }
    }
    pos.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#93c5fd"
        size={0.22}
        transparent
        opacity={0.45}
        depthWrite={false}
      />
    </points>
  );
}

function InstancedTrees() {
  const trunkRef = useRef<THREE.InstancedMesh | null>(null);
  const foliageRef = useRef<THREE.InstancedMesh | null>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    WORLD_TREES.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 1.2 * t.scale, t.z);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.rotation.set(0, (i * 1.7) % (Math.PI * 2), 0);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 3.8 * t.scale, t.z);
      dummy.updateMatrix();
      foliageRef.current?.setMatrixAt(i, dummy.matrix);
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (foliageRef.current) foliageRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, WORLD_TREES.length]}
        castShadow
      >
        <cylinderGeometry args={[0.18, 0.28, 2.4, 6]} />
        <meshStandardMaterial color="#3b2f26" roughness={0.95} />
      </instancedMesh>
      <instancedMesh
        ref={foliageRef}
        args={[undefined, undefined, WORLD_TREES.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.45, 4.4, 7]} />
        <meshStandardMaterial color="#183029" roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

export function WorldEnvironment() {
  const weatherPreset = useFlightStore((s) => s.weatherPreset);
  const weather = WEATHER_PRESETS[weatherPreset];
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);

  const terrainGeometry = useMemo(() => {
    const { vertices, indices, colors } = buildTerrainMeshData();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => terrainGeometry.dispose();
  }, [terrainGeometry]);

  useFrame((_, delta) => {
    const wind = useFlightStore.getState().wind;
    const windSpd = Math.hypot(wind.x, wind.z);
    const spinRate = 0.45 + windSpd * 0.25;
    for (let i = 0; i < rotorRefs.current.length; i++) {
      const r = rotorRefs.current[i];
      if (r) r.rotation.z -= delta * spinRate;
    }
  });

  return (
    <group>
      <color attach="background" args={[weather.skyColor]} />
      <fog attach="fog" args={[weather.fogColor, weather.fogNear, weather.fogFar]} />

      <hemisphereLight
        args={[weather.hemiSky, weather.hemiGround, weather.hemiIntensity]}
      />
      <directionalLight
        position={weather.sunPosition}
        color={weather.sunColor}
        intensity={weather.sunIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={280}
        shadow-camera-left={-90}
        shadow-camera-right={90}
        shadow-camera-top={90}
        shadow-camera-bottom={-90}
      />

      {/* Procedural Terrain */}
      <mesh geometry={terrainGeometry} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.04} />
      </mesh>

      {/* Airfield Runway */}
      <group position={[16, 0.04, -15]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 115]} />
          <meshStandardMaterial color="#141a23" roughness={0.85} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh
            key={i}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.015, -50 + i * 9]}
          >
            <planeGeometry args={[0.45, 4.2]} />
            <meshBasicMaterial color="#94a3b8" />
          </mesh>
        ))}
      </group>

      {/* Helipad / Takeoff Pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <circleGeometry args={[3.2, 32]} />
        <meshStandardMaterial color="#17202e" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[2.85, 3.1, 32]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Buildings & ATC Tower */}
      {WORLD_BUILDINGS.map((b) => (
        <group key={b.id} position={b.position}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshStandardMaterial color={b.color} roughness={0.75} metalness={0.22} />
          </mesh>
          {b.accent && (
            <mesh position={[0, b.size[1] / 2 + 0.14, 0]}>
              <boxGeometry args={[b.size[0] + 0.1, 0.24, b.size[2] + 0.1]} />
              <meshBasicMaterial color={b.accent} />
            </mesh>
          )}
          {b.beacon && (
            <mesh position={[0, b.size[1] / 2 + 1.1, 0]}>
              <sphereGeometry args={[0.38, 12, 12]} />
              <meshBasicMaterial color="#f43f5e" />
            </mesh>
          )}
        </group>
      ))}

      {/* Flight Gates */}
      {FLIGHT_GATES.map((g) => (
        <group
          key={g.id}
          position={g.position}
          rotation={[0, g.rotationY, 0]}
        >
          <mesh position={[-g.width / 2, g.height / 2, 0]} castShadow>
            <boxGeometry args={[0.9, g.height, 0.9]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[g.width / 2, g.height / 2, 0]} castShadow>
            <boxGeometry args={[0.9, g.height, 0.9]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[0, g.height + 0.35, 0]} castShadow>
            <boxGeometry args={[g.width + 1.1, 0.7, 0.9]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}

      {/* Wind Turbines */}
      {WIND_TURBINES.map((t, idx) => {
        const gy = getTerrainHeight(t.x, t.z);
        return (
          <group key={t.id} position={[t.x, gy, t.z]}>
            <mesh position={[0, t.height / 2, 0]} castShadow>
              <cylinderGeometry args={[0.55, 1.1, t.height, 12]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.25} />
            </mesh>
            <mesh position={[0, t.height, 0.7]}>
              <boxGeometry args={[1.4, 1.4, 2.8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
            </mesh>
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
              position={[0, t.height, 2.2]}
            >
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, bi) => (
                <group key={bi} rotation={[0, 0, ang]}>
                  <mesh position={[0, 6.2, 0]}>
                    <boxGeometry args={[0.42, 12.4, 0.14]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.4} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        );
      })}

      <InstancedTrees />
      <RainField active={weather.rain} />
    </group>
  );
}
