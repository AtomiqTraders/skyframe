import type { DroneSpec } from "@skyframe/shared";

export interface DronePreset extends DroneSpec {
  accentColor: string;
  armScale: number;
  description: string;
}

export const DRONE_PRESETS: DronePreset[] = [
  {
    id: "sky-5-freestyle",
    name: "SKY-5 Freestyle",
    category: "freestyle" as DroneSpec["category"],
    massKg: 0.72,
    maxThrustN: 26,
    dragCoeff: 0.24,
    maxTiltDeg: 45,
    responsiveness: 0.75,
    stabilization: 0.85,
    batteryMah: 1500,
    accentColor: "#38bdf8",
    armScale: 1.0,
    description: "Balanced 5-inch quad for agile free-flight.",
  },
  {
    id: "sky-race-x",
    name: "SKY-Race X",
    category: "racing" as DroneSpec["category"],
    massKg: 0.56,
    maxThrustN: 34,
    dragCoeff: 0.18,
    maxTiltDeg: 65,
    responsiveness: 0.98,
    stabilization: 0.65,
    batteryMah: 1100,
    accentColor: "#f43f5e",
    armScale: 0.9,
    description: "High-TWR ultralight racer with sharp pitch/roll rates.",
  },
  {
    id: "sky-cine-3",
    name: "SKY-Cine 3",
    category: "cinematic" as DroneSpec["category"],
    massKg: 0.62,
    maxThrustN: 17,
    dragCoeff: 0.34,
    maxTiltDeg: 30,
    responsiveness: 0.42,
    stabilization: 1.0,
    batteryMah: 2200,
    accentColor: "#10b981",
    armScale: 0.82,
    description: "Damped cinematic rig tuned for smooth tracking shots.",
  },
  {
    id: "sky-lr-7",
    name: "SKY-LR7 Cruiser",
    category: "freestyle" as DroneSpec["category"],
    massKg: 1.15,
    maxThrustN: 32,
    dragCoeff: 0.21,
    maxTiltDeg: 38,
    responsiveness: 0.58,
    stabilization: 0.92,
    batteryMah: 4000,
    accentColor: "#f59e0b",
    armScale: 1.28,
    description: "7-inch long-range airframe with high wind stability.",
  },
];
