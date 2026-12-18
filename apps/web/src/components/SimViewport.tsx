import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Camera,
  Cloud,
  Link2,
  Power,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { FlightScene } from "../scene/FlightScene";
import { useFlightInput } from "../input/useFlightInput";
import { useFlightStore } from "../store/flightStore";
import { useSessionStore } from "../store/sessionStore";
import { WEATHER_PRESETS, type WeatherPreset } from "../world/worldData";
import { TouchControls } from "./TouchControls";
import { HangarDrawer } from "./HangarDrawer";
import { LinkModal } from "./LinkModal";

const WEATHER_ORDER: WeatherPreset[] = [
  "clear",
  "overcast",
  "windy",
  "dusk",
  "night",
];

export function SimViewport() {
  useFlightInput();
  const [hangarOpen, setHangarOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);

  const telemetry = useFlightStore((s) => s.telemetry);
  const cameraMode = useFlightStore((s) => s.cameraMode);
  const weatherPreset = useFlightStore((s) => s.weatherPreset);
  const droneName = useFlightStore((s) => s.droneSpec.name);
  const toggleArmed = useFlightStore((s) => s.toggleArmed);
  const setFlightMode = useFlightStore((s) => s.setFlightMode);
  const toggleCameraMode = useFlightStore((s) => s.toggleCameraMode);
  const setWeatherPreset = useFlightStore((s) => s.setWeatherPreset);
  const requestReset = useFlightStore((s) => s.requestReset);

  const linkStatus = useSessionStore((s) => s.status);
  const latencyMs = useSessionStore((s) => s.latencyMs);

  const cycleWeather = () => {
    const idx = WEATHER_ORDER.indexOf(weatherPreset);
    setWeatherPreset(WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length]);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0A0D12] select-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 65, near: 0.1, far: 600, position: [0, 1.5, 3.4] }}
      >
        <FlightScene />
      </Canvas>

      {/* Top-Left Brand + Live Telemetry */}
      <div className="pointer-events-none fixed top-3 left-3 z-20 flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-slate-800/90 bg-[#0A0D12]/80 px-3 py-1.5 backdrop-blur-sm">
          <span className="inline-block h-2.5 w-2.5 rotate-45 bg-sky-400" />
          <span className="text-xs font-semibold tracking-[0.22em] text-white">
            SKYFRAME
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            {droneName}
          </span>
        </div>

        <div className="w-44 rounded-lg border border-slate-800/90 bg-[#0A0D12]/80 p-2.5 font-mono text-xs backdrop-blur-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">ALT</span>
            <span className="text-white">{telemetry.altitudeM.toFixed(1)} m</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-400">SPD</span>
            <span className="text-white">{telemetry.speedKmh.toFixed(0)} km/h</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-400">BAT</span>
            <span
              className={
                telemetry.batteryPct < 25 ? "text-rose-400" : "text-emerald-400"
              }
            >
              {telemetry.batteryPct.toFixed(0)}% ({telemetry.voltageV.toFixed(1)}V)
            </span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-400">HDG</span>
            <span className="text-sky-300">
              {String(Math.round(telemetry.headingDeg)).padStart(3, "0")}°
            </span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-400">WIND</span>
            <span className="text-slate-200">
              {telemetry.windSpeedMs.toFixed(1)} m/s
            </span>
          </div>
        </div>
      </div>

      {/* Top-Right Flight Controls */}
      <div className="fixed top-3 right-3 z-20 flex flex-wrap items-center justify-end gap-1.5 font-mono text-[11px]">
        <button
          onClick={toggleArmed}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-semibold transition ${
            telemetry.armed
              ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
              : "border-rose-500/40 bg-[#0A0D12]/85 text-rose-300"
          }`}
        >
          <Power className="h-3.5 w-3.5" />
          {telemetry.armed ? "ARMED" : "DISARMED"}
        </button>

        <button
          onClick={() =>
            setFlightMode(
              telemetry.flightMode === "stabilize" ? "acro" : "stabilize"
            )
          }
          className="rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2.5 py-1.5 text-sky-300 uppercase"
        >
          {telemetry.flightMode}
        </button>

        <button
          onClick={toggleCameraMode}
          className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2.5 py-1.5 text-slate-200 uppercase"
        >
          <Camera className="h-3.5 w-3.5 text-sky-400" />
          {cameraMode}
        </button>

        <button
          onClick={cycleWeather}
          className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2.5 py-1.5 text-slate-200 uppercase"
        >
          <Cloud className="h-3.5 w-3.5 text-sky-400" />
          {WEATHER_PRESETS[weatherPreset].label}
        </button>

        <button
          onClick={() => setHangarOpen(true)}
          className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2.5 py-1.5 text-slate-200 uppercase"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" />
          HANGAR
        </button>

        <button
          onClick={() => setLinkOpen(true)}
          className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 uppercase ${
            linkStatus === "linked"
              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
              : "border-slate-700/90 bg-[#0A0D12]/85 text-slate-200"
          }`}
        >
          <Link2 className="h-3.5 w-3.5 text-sky-400" />
          {linkStatus === "linked" && latencyMs !== null
            ? `${latencyMs}ms`
            : "LINK"}
        </button>

        <button
          onClick={requestReset}
          className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2.5 py-1.5 text-slate-300"
          title="Reset drone (R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Desktop Keyboard Hint */}
      <div className="pointer-events-none fixed bottom-3 left-1/2 z-20 hidden -translate-x-1/2 rounded-lg border border-slate-800/80 bg-[#0A0D12]/75 px-3 py-1 font-mono text-[10px] text-slate-400 md:block">
        SPACE: Arm · W/S: Thr · A/D: Yaw · Arrows: Pitch/Roll · C: Cam · M: Mode · R: Reset
      </div>

      <TouchControls />
      <HangarDrawer open={hangarOpen} onClose={() => setHangarOpen(false)} />
      <LinkModal open={linkOpen} onClose={() => setLinkOpen(false)} />
    </div>
  );
}
