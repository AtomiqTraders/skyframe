import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DronePhysicsEngine } from "../simulation/DronePhysics";
import { useFlightStore } from "../store/flightStore";
import { DroneModel } from "./DroneModel";
import { WorldEnvironment } from "./WorldEnvironment";
import { CameraRig } from "./CameraRig";

export function FlightScene() {
  const droneRef = useRef<THREE.Group | null>(null);
  const engineRef = useRef<DronePhysicsEngine | null>(null);
  const hudTimerRef = useRef(0);

  const droneSpec = useFlightStore((s) => s.droneSpec);
  const resetCounter = useFlightStore((s) => s.resetCounter);

  useEffect(() => {
    let cancelled = false;
    let instance: DronePhysicsEngine | null = null;

    DronePhysicsEngine.create(useFlightStore.getState().droneSpec).then(
      (eng) => {
        if (cancelled) {
          eng.dispose();
          return;
        }
        instance = eng;
        engineRef.current = eng;
      }
    );

    return () => {
      cancelled = true;
      engineRef.current = null;
      if (instance) instance.dispose();
    };
  }, []);

  useEffect(() => {
    engineRef.current?.updateSpec(droneSpec);
  }, [droneSpec]);

  useEffect(() => {
    if (resetCounter > 0) {
      engineRef.current?.reset();
    }
  }, [resetCounter]);

  useFrame((_, delta) => {
    const engine = engineRef.current;
    if (!engine) return;

    const { input, wind, weatherPreset, setTelemetry } =
      useFlightStore.getState();
    const telemetry = engine.step(delta, input, wind, weatherPreset);
    const pose = engine.getPose();

    if (droneRef.current) {
      droneRef.current.position.copy(pose.position);
      droneRef.current.quaternion.copy(pose.quaternion);
    }

    hudTimerRef.current += delta;
    if (hudTimerRef.current >= 0.05) {
      hudTimerRef.current = 0;
      setTelemetry(telemetry);
    }
  });

  return (
    <>
      <WorldEnvironment />
      <DroneModel groupRef={droneRef} />
      <CameraRig droneRef={droneRef} />
    </>
  );
}
