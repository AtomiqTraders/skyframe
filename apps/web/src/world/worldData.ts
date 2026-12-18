export type WeatherPreset = "clear" | "overcast" | "windy" | "dusk" | "night";

export interface WeatherConfig {
  id: WeatherPreset;
  label: string;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  baseWind: { x: number; y: number; z: number };
  gustStrength: number;
  rain: boolean;
}

export const WEATHER_PRESETS: Record<WeatherPreset, WeatherConfig> = {
  clear: {
    id: "clear",
    label: "CLEAR",
    skyColor: "#1a2b44",
    fogColor: "#1d314d",
    fogNear: 90,
    fogFar: 360,
    sunPosition: [85, 110, 60],
    sunColor: "#fff4e0",
    sunIntensity: 2.1,
    hemiSky: "#93c5fd",
    hemiGround: "#1e293b",
    hemiIntensity: 0.75,
    baseWind: { x: 1.2, y: 0, z: -0.6 },
    gustStrength: 0.6,
    rain: false,
  },
  overcast: {
    id: "overcast",
    label: "OVERCAST",
    skyColor: "#1d2633",
    fogColor: "#222d3d",
    fogNear: 60,
    fogFar: 240,
    sunPosition: [40, 90, 30],
    sunColor: "#cbd5e1",
    sunIntensity: 1.1,
    hemiSky: "#94a3b8",
    hemiGround: "#18202c",
    hemiIntensity: 0.85,
    baseWind: { x: 3.0, y: 0, z: -1.8 },
    gustStrength: 1.4,
    rain: true,
  },
  windy: {
    id: "windy",
    label: "GALE",
    skyColor: "#152236",
    fogColor: "#1a2a40",
    fogNear: 75,
    fogFar: 290,
    sunPosition: [70, 85, -40],
    sunColor: "#e2e8f0",
    sunIntensity: 1.5,
    hemiSky: "#7dd3fc",
    hemiGround: "#17202e",
    hemiIntensity: 0.7,
    baseWind: { x: 6.5, y: 0.2, z: -4.2 },
    gustStrength: 3.4,
    rain: false,
  },
  dusk: {
    id: "dusk",
    label: "DUSK",
    skyColor: "#1b1d36",
    fogColor: "#28223d",
    fogNear: 75,
    fogFar: 300,
    sunPosition: [-120, 26, -80],
    sunColor: "#fb923c",
    sunIntensity: 1.65,
    hemiSky: "#f59e0b",
    hemiGround: "#111827",
    hemiIntensity: 0.5,
    baseWind: { x: 2.0, y: 0, z: 1.1 },
    gustStrength: 0.9,
    rain: false,
  },
  night: {
    id: "night",
    label: "NIGHT",
    skyColor: "#060911",
    fogColor: "#080d18",
    fogNear: 55,
    fogFar: 230,
    sunPosition: [-60, 95, 50],
    sunColor: "#60a5fa",
    sunIntensity: 0.45,
    hemiSky: "#1e3a8a",
    hemiGround: "#090d16",
    hemiIntensity: 0.35,
    baseWind: { x: 1.5, y: 0, z: -0.9 },
    gustStrength: 0.7,
    rain: false,
  },
};

export const TERRAIN_SIZE = 600;
export const TERRAIN_SEGMENTS = 80;

export function getTerrainHeight(x: number, z: number): number {
  const distFromPad = Math.hypot(x, z);
  const runwayMask =
    Math.abs(x - 16) < 12 && z > -75 && z < 45 ? 0 : 1;

  const flatBlend = Math.min(1, Math.max(0, (distFromPad - 26) / 34)) * runwayMask;
  const smooth = flatBlend * flatBlend * (3 - 2 * flatBlend);

  const rolling =
    Math.sin(x * 0.017) * Math.cos(z * 0.015) * 14 +
    Math.sin(x * 0.036 + z * 0.028) * 6.5 +
    Math.cos(x * 0.009 - z * 0.012) * 10;

  const ridgeBoost = Math.max(0, (-z - 75) * 0.14);
  const outerRim = Math.max(0, (distFromPad - 210) * 0.25);

  return Math.max(0, (rolling + 10 + ridgeBoost + outerRim) * smooth);
}

export interface WorldBox {
  id: string;
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  accent?: string;
  beacon?: boolean;
}

export interface GateSpec {
  id: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
}

export interface TurbineSpec {
  id: string;
  x: number;
  z: number;
  height: number;
}

export interface TreeSpec {
  x: number;
  y: number;
  z: number;
  scale: number;
}

function boxOnGround(
  id: string,
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: string,
  accent?: string,
  beacon?: boolean
): WorldBox {
  const groundY = getTerrainHeight(x, z);
  return {
    id,
    position: [x, groundY + h / 2, z],
    size: [w, h, d],
    color,
    accent,
    beacon,
  };
}

export const WORLD_BUILDINGS: WorldBox[] = [
  // Airfield Hangar
  boxOnGround("hangar-main", -18, -8, 16, 7.5, 22, "#1c2534", "#38bdf8"),
  // Control Tower Base + Cabin
  boxOnGround("atc-shaft", -14, 16, 5.5, 16, 5.5, "#1f2937"),
  {
    id: "atc-cabin",
    position: [-14, getTerrainHeight(-14, 16) + 17.6, 16],
    size: [8.2, 3.2, 8.2],
    color: "#0f172a",
    accent: "#38bdf8",
    beacon: true,
  },
  // Radar & Comms Outposts
  boxOnGround("outpost-north", -48, -88, 10, 14, 10, "#1e293b", "#38bdf8", true),
  boxOnGround("outpost-east", 74, -45, 12, 18, 12, "#1e293b", "#f43f5e", true),
  boxOnGround("outpost-west", -82, 42, 14, 12, 10, "#1c2432", "#38bdf8"),
  boxOnGround("comm-tower", 58, 62, 4, 28, 4, "#243042", "#f43f5e", true),
];

export const FLIGHT_GATES: GateSpec[] = [
  { id: "gate-1", position: [0, getTerrainHeight(0, -28), -28], rotationY: 0, width: 10, height: 8 },
  { id: "gate-2", position: [16, getTerrainHeight(16, -62), -62], rotationY: -0.25, width: 11, height: 9 },
  { id: "gate-3", position: [44, getTerrainHeight(44, -84), -84], rotationY: -0.7, width: 11, height: 9 },
  { id: "gate-4", position: [-28, getTerrainHeight(-28, -56), -56], rotationY: 0.45, width: 10, height: 8 },
];

export const WIND_TURBINES: TurbineSpec[] = [
  { id: "wt-1", x: -95, z: -115, height: 34 },
  { id: "wt-2", x: -55, z: -145, height: 36 },
  { id: "wt-3", x: 105, z: -110, height: 34 },
  { id: "wt-4", x: 135, z: 35, height: 32 },
];

export function getAllStaticColliders(): {
  position: [number, number, number];
  halfExtents: [number, number, number];
}[] {
  const list: {
    position: [number, number, number];
    halfExtents: [number, number, number];
  }[] = [];

  for (const b of WORLD_BUILDINGS) {
    list.push({
      position: b.position,
      halfExtents: [b.size[0] / 2, b.size[1] / 2, b.size[2] / 2],
    });
  }

  for (const t of WIND_TURBINES) {
    const gy = getTerrainHeight(t.x, t.z);
    list.push({
      position: [t.x, gy + t.height / 2, t.z],
      halfExtents: [1.1, t.height / 2, 1.1],
    });
  }

  // Gate pillars and lintels
  for (const g of FLIGHT_GATES) {
    const cos = Math.cos(g.rotationY);
    const sin = Math.sin(g.rotationY);
    const halfW = g.width / 2;
    const lx = g.position[0] - cos * halfW;
    const lz = g.position[2] + sin * halfW;
    const rx = g.position[0] + cos * halfW;
    const rz = g.position[2] - sin * halfW;

    list.push({
      position: [lx, g.position[1] + g.height / 2, lz],
      halfExtents: [0.55, g.height / 2, 0.55],
    });
    list.push({
      position: [rx, g.position[1] + g.height / 2, rz],
      halfExtents: [0.55, g.height / 2, 0.55],
    });
  }

  return list;
}

export const WORLD_TREES: TreeSpec[] = (() => {
  const trees: TreeSpec[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 220; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 38 + rand() * 210;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    // Keep runway and pad clear
    if (Math.abs(x - 16) < 16 && z > -80 && z < 50) continue;
    if (Math.hypot(x + 18, z + 8) < 22) continue;

    const y = getTerrainHeight(x, z);
    if (y > 38) continue;

    trees.push({
      x,
      y,
      z,
      scale: 0.8 + rand() * 1.15,
    });
  }
  return trees;
})();
