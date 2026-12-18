import { useEffect } from "react";
import { useFlightStore } from "../store/flightStore";

export function useFlightInput() {
  useEffect(() => {
    const pressed = new Set<string>();
    let kbPitchActive = false;
    let kbRollActive = false;
    let kbYawActive = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (
        e.code === "Space" ||
        e.code === "ArrowUp" ||
        e.code === "ArrowDown" ||
        e.code === "ArrowLeft" ||
        e.code === "ArrowRight"
      ) {
        e.preventDefault();
      }

      const store = useFlightStore.getState();
      if (e.code === "Space") {
        store.toggleArmed();
        return;
      }
      if (e.code === "KeyC") {
        store.toggleCameraMode();
        return;
      }
      if (e.code === "KeyM") {
        store.setFlightMode(
          store.input.flightMode === "stabilize" ? "acro" : "stabilize"
        );
        return;
      }
      if (e.code === "KeyR") {
        store.requestReset();
        return;
      }
      pressed.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressed.delete(e.code);
    };

    const onBlur = () => {
      pressed.clear();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const store = useFlightStore.getState();
      const { input } = store;

      const thrDelta =
        (pressed.has("KeyW") ? 1 : 0) - (pressed.has("KeyS") ? 1 : 0);
      if (thrDelta !== 0) {
        store.setControlAxis("throttle", input.throttle + thrDelta * dt * 0.75);
      }

      const yaw = (pressed.has("KeyD") ? 1 : 0) - (pressed.has("KeyA") ? 1 : 0);
      if (yaw !== 0 || kbYawActive) {
        store.setControlAxis("yaw", yaw);
        kbYawActive = yaw !== 0;
      }

      const pitch =
        (pressed.has("ArrowUp") ? 1 : 0) - (pressed.has("ArrowDown") ? 1 : 0);
      if (pitch !== 0 || kbPitchActive) {
        store.setControlAxis("pitch", pitch);
        kbPitchActive = pitch !== 0;
      }

      const roll =
        (pressed.has("ArrowRight") ? 1 : 0) -
        (pressed.has("ArrowLeft") ? 1 : 0);
      if (roll !== 0 || kbRollActive) {
        store.setControlAxis("roll", roll);
        kbRollActive = roll !== 0;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
}
