const PYLONS: [number, number, number][] = [
  [-20, 4, -25],
  [20, 6, -25],
  [-35, 9, -60],
  [35, 11, -60],
  [0, 14, -90],
  [-45, 7, 25],
  [45, 8, 25],
];

export function TestField() {
  return (
    <group>
      <color attach="background" args={["#0b111a"]} />
      <fog attach="fog" args={["#0b111a", 65, 240]} />

      <hemisphereLight args={["#93c5fd", "#1e293b", 0.7]} />
      <directionalLight
        position={[40, 65, 35]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={180}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1200, 1200]} />
        <meshStandardMaterial color="#111824" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Reference grid */}
      <gridHelper args={[240, 60, "#1e3a5f", "#172233"]} position={[0, 0.01, 0]} />

      {/* Helipad / takeoff pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <circleGeometry args={[2.2, 32]} />
        <meshStandardMaterial color="#162030" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[1.95, 2.15, 32]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Reference distance/altitude pylons */}
      {PYLONS.map(([x, h, z], idx) => (
        <group key={idx} position={[x, h / 2, z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.4, h, 2.4]} />
            <meshStandardMaterial color="#1c2536" roughness={0.7} metalness={0.2} />
          </mesh>
          <mesh position={[0, h / 2 + 0.15, 0]}>
            <boxGeometry args={[2.5, 0.25, 2.5]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
