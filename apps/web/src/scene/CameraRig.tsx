import { useMemo, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useFlightStore } from "../store/flightStore";
import { useSettingsStore } from "../store/settingsStore";

interface CameraRigProps {
  droneRef: RefObject<THREE.Group | null>;
}

export function CameraRig({ droneRef }: CameraRigProps) {
  const scratch = useMemo(
    () => ({
      desiredPos: new THREE.Vector3(),
      lookTarget: new THREE.Vector3(),
      smoothedLook: new THREE.Vector3(0, 0.4, -1.8),
      forward: new THREE.Vector3(0, 0, -1),
      smoothedForward: new THREE.Vector3(0, 0, -1),
      fpvOffset: new THREE.Vector3(),
      fpvTilt: new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        0.18
      ),
      fpvQuat: new THREE.Quaternion(),
      initialized: false,
    }),
    []
  );

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const fov = useSettingsStore.getState().fov;
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    const drone = droneRef.current;
    if (!drone) return;

    const mode = useFlightStore.getState().cameraMode;

    if (mode === "fpv") {
      scratch.fpvOffset.set(0, 0.04, -0.18).applyQuaternion(drone.quaternion);
      camera.position.copy(drone.position).add(scratch.fpvOffset);
      scratch.fpvQuat.copy(drone.quaternion).multiply(scratch.fpvTilt);
      camera.quaternion.copy(scratch.fpvQuat);
      return;
    }

    scratch.forward.set(0, 0, -1).applyQuaternion(drone.quaternion);
    scratch.forward.y = 0;
    if (scratch.forward.lengthSq() > 0.0001) {
      scratch.forward.normalize();
      const fwdAlpha = 1 - Math.exp(-dt * 6);
      scratch.smoothedForward.lerp(scratch.forward, fwdAlpha).normalize();
    }

    scratch.desiredPos
      .copy(drone.position)
      .addScaledVector(scratch.smoothedForward, -3.4);
    scratch.desiredPos.y = Math.max(0.45, drone.position.y + 1.35);

    scratch.lookTarget
      .copy(drone.position)
      .addScaledVector(scratch.smoothedForward, 1.8);
    scratch.lookTarget.y += 0.2;

    if (!scratch.initialized) {
      camera.position.copy(scratch.desiredPos);
      scratch.smoothedLook.copy(scratch.lookTarget);
      scratch.initialized = true;
    } else {
      const posAlpha = 1 - Math.exp(-dt * 8);
      const lookAlpha = 1 - Math.exp(-dt * 12);
      camera.position.lerp(scratch.desiredPos, posAlpha);
      scratch.smoothedLook.lerp(scratch.lookTarget, lookAlpha);
    }

    camera.lookAt(scratch.smoothedLook);
  });

  return null;
}
