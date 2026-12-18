export type DeviceRole = "simulator" | "controller";
export type FlightMode = "stabilize" | "acro";
export type CameraMode = "chase" | "fpv";

export interface ControlInput {
  throttle: number; // 0 to 1
  yaw: number;      // -1 to 1
  pitch: number;    // -1 to 1
  roll: number;     // -1 to 1
  armed: boolean;
  flightMode: FlightMode;
}

export interface TelemetryFrame {
  timestamp: number;
  altitudeM: number;
  speedKmh: number;
  verticalSpeedMs: number;
  headingDeg: number;
  pitchDeg: number;
  rollDeg: number;
  batteryPct: number;
  voltageV: number;
  windSpeedMs: number;
  armed: boolean;
  flightMode: FlightMode;
}

export interface DroneSpec {
  id: string;
  name: string;
  category: "fpv" | "racing" | "cinematic" | "freestyle" | "compact" | "heavy" | "custom";
  massKg: number;
  maxThrustN: number;
  dragCoeff: number;
  maxTiltDeg: number;
  responsiveness: number;
  stabilization: number;
  batteryMah: number;
}
