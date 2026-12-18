import { create } from "zustand";
import type {
  CameraMode,
  ControlInput,
  DroneSpec,
  FlightMode,
  TelemetryFrame,
} from "@skyframe/shared";

export const DEFAULT_DRONE_SPEC: DroneSpec = {
  id: "sky-5-freestyle",
  name: "SKY-5 Freestyle",
  category: "freestyle",
  massKg: 0.72,
  maxThrustN: 26,
  dragCoeff: 0.24,
  maxTiltDeg: 45,
  responsiveness: 0.75,
  stabilization: 0.85,
  batteryMah: 1500,
};

export interface WindVector {
  x: number;
  y: number;
  z: number;
}

interface FlightState {
  droneSpec: DroneSpec;
  cameraMode: CameraMode;
  wind: WindVector;
  input: ControlInput;
  telemetry: TelemetryFrame;
  resetCounter: number;

  setControlAxis: (axis: "throttle" | "yaw" | "pitch" | "roll", value: number) => void;
  setInputPatch: (patch: Partial<ControlInput>) => void;
  toggleArmed: () => void;
  setFlightMode: (mode: FlightMode) => void;
  toggleCameraMode: () => void;
  setWind: (wind: WindVector) => void;
  setTelemetry: (frame: TelemetryFrame) => void;
  requestReset: () => void;
}

const INITIAL_TELEMETRY: TelemetryFrame = {
  timestamp: 0,
  altitudeM: 0,
  speedKmh: 0,
  verticalSpeedMs: 0,
  headingDeg: 0,
  pitchDeg: 0,
  rollDeg: 0,
  batteryPct: 100,
  voltageV: 16.8,
  windSpeedMs: 0,
  armed: false,
  flightMode: "stabilize",
};

export const useFlightStore = create<FlightState>((set) => ({
  droneSpec: DEFAULT_DRONE_SPEC,
  cameraMode: "chase",
  wind: { x: 1.2, y: 0, z: -0.6 },
  input: {
    throttle: 0,
    yaw: 0,
    pitch: 0,
    roll: 0,
    armed: false,
    flightMode: "stabilize",
  },
  telemetry: INITIAL_TELEMETRY,
  resetCounter: 0,

  setControlAxis: (axis, value) =>
    set((s) => ({
      input: {
        ...s.input,
        [axis]:
          axis === "throttle"
            ? Math.max(0, Math.min(1, value))
            : Math.max(-1, Math.min(1, value)),
      },
    })),

  setInputPatch: (patch) =>
    set((s) => ({
      input: { ...s.input, ...patch },
    })),

  toggleArmed: () =>
    set((s) => {
      const nextArmed = !s.input.armed;
      return {
        input: {
          ...s.input,
          armed: nextArmed,
          throttle: nextArmed ? Math.max(s.input.throttle, 0.08) : 0,
        },
      };
    }),

  setFlightMode: (mode) =>
    set((s) => ({
      input: { ...s.input, flightMode: mode },
    })),

  toggleCameraMode: () =>
    set((s) => ({
      cameraMode: s.cameraMode === "chase" ? "fpv" : "chase",
    })),

  setWind: (wind) => set({ wind }),

  setTelemetry: (frame) => set({ telemetry: frame }),

  requestReset: () =>
    set((s) => ({
      resetCounter: s.resetCounter + 1,
      input: {
        ...s.input,
        throttle: 0,
        yaw: 0,
        pitch: 0,
        roll: 0,
        armed: false,
      },
    })),
}));
