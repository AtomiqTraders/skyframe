import { create } from "zustand";
import type {
  CameraMode,
  ControlInput,
  DroneSpec,
  FlightMode,
  TelemetryFrame,
} from "@skyframe/shared";
import { WEATHER_PRESETS, type WeatherPreset } from "../world/worldData";
import { DRONE_PRESETS } from "../simulation/dronePresets";

export const DEFAULT_DRONE_SPEC: DroneSpec = DRONE_PRESETS[0];

export interface WindVector {
  x: number;
  y: number;
  z: number;
}

interface FlightState {
  droneSpec: DroneSpec;
  cameraMode: CameraMode;
  weatherPreset: WeatherPreset;
  wind: WindVector;
  input: ControlInput;
  telemetry: TelemetryFrame;
  resetCounter: number;

  setControlAxis: (axis: "throttle" | "yaw" | "pitch" | "roll", value: number) => void;
  setInputPatch: (patch: Partial<ControlInput>) => void;
  toggleArmed: () => void;
  setFlightMode: (mode: FlightMode) => void;
  toggleCameraMode: () => void;
  setWeatherPreset: (preset: WeatherPreset) => void;
  setWind: (wind: WindVector) => void;
  selectDronePreset: (id: string) => void;
  patchDroneSpec: (patch: Partial<DroneSpec>) => void;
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
  windSpeedMs: 1.3,
  armed: false,
  flightMode: "stabilize",
};

export const useFlightStore = create<FlightState>((set) => ({
  droneSpec: DEFAULT_DRONE_SPEC,
  cameraMode: "chase",
  weatherPreset: "clear",
  wind: { ...WEATHER_PRESETS.clear.baseWind },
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

  setWeatherPreset: (preset) =>
    set({
      weatherPreset: preset,
      wind: { ...WEATHER_PRESETS[preset].baseWind },
    }),

  setWind: (wind) => set({ wind }),

  selectDronePreset: (id) =>
    set((s) => {
      const found = DRONE_PRESETS.find((p) => p.id === id);
      if (!found) return s;
      return { droneSpec: { ...found } };
    }),

  patchDroneSpec: (patch) =>
    set((s) => ({
      droneSpec: { ...s.droneSpec, ...patch },
    })),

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
