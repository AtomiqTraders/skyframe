import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Camera,
  Cloud,
  Link2,
  Power,
  RotateCcw,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import { FlightScene } from "../scene/FlightScene";
import { useFlightInput } from "../input/useFlightInput";
import { useFlightStore } from "../store/flightStore";
import { useSessionStore } from "../store/sessionStore";
import { useSettingsStore } from "../store/settingsStore";
import { WEATHER_PRESETS, type WeatherPreset } from "../world/worldData";
import { TouchControls } from "./TouchControls";
import { HangarDrawer } from "./HangarDrawer";
import { LinkModal } from "./LinkModal";
import { AerospaceHud } from "./AerospaceHud";
import { SettingsDrawer } from "./SettingsDrawer";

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
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  const showTouchControls = useSettingsStore((s) => s.showTouchControls);
  const shadows = useSettingsStore((s) => s.shadows);
  const units = useSettingsStore((s) => s.units);

  const isImperial = units === "imperial";
  const altDisplay = isImperial
    ? `${(telemetry.altitudeM * 3.28084).toFixed(0)} ft`
    : `${telemetry.altitudeM.toFixed(1)} m`;
  const spdDisplay = isImperial
    ? `${(telemetry.speedKmh * 0.621371).toFixed(0)} mph`
    : `${telemetry.speedKmh.toFixed(0)} km/h`;

  const cycleWeather = () => {
    const idx = WEATHER_ORDER.indexOf(weatherPreset);
    setWeatherPreset(WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length]);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0A0D12] select-none">
      <Canvas
        shadows={shadows}
        dpr={[1, 2]}
        camera={{ fov: 65, near: 0.1, far: 600, position: [0, 1.5, 3.4] }}
      >
        <FlightScene />
      </Canvas>

      <AerospaceHud />

      {/* Top-Left Brand + Compact Mobile Telemetry */}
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

        <div className="w-40 rounded-lg border border-slate-800/90 bg-[#0A0D12]/80 p-2 font-mono text-[11px] backdrop-blur-sm sm:hidden">
          <div className="flex justify-between">
            <span className="text-slate-400">ALT</span>
            <span className="text-white">{altDisplay}</span>
          </div>
          <div className="mt-0.5 flex justify-between">
            <span className="text-slate-400">SPD</span>
            <span className="text-white">{spdDisplay}</span>
          </div>
          <div className="mt-0.5 flex justify-between">
            <span className="text-slate-400">BAT</span>
            <span
              className={
                telemetry.batteryPct < 25 ? "text-rose-400" : "text-emerald-400"
              }
            >
              {telemetry.batteryPct.toFixed(0)}%
            </span>
          </div>
          <div className="mt-0.5 flex justify-between">
            <span className="text-slate-400">HDG</span>
            <span className="text-sky-300">
              {String(Math.round(telemetry.headingDeg)).padStart(3, "0")}°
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
          onClick={() => {
            setSettingsOpen(false);
            setHangarOpen(true);
          }}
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
          onClick={() => {
            setHangarOpen(false);
            setSettingsOpen(true);
          }}
          className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2 py-1.5 text-slate-300"
          title="HUD & Display Settings"
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={requestReset}
          className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-[#0A0D12]/85 px-2 py-1.5 text-slate-300"
          title="Reset drone (R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Desktop Keyboard Hint */}
      <div className="pointer-events-none fixed bottom-2.5 left-1/2 z-20 hidden -translate-x-1/2 rounded-lg border border-slate-800/80 bg-[#0A0D12]/75 px-3 py-1 font-mono text-[10px] text-slate-400 md:block">
        SPACE: Arm · W/S: Thr · A/D: Yaw · Arrows: Pitch/Roll · C: Cam · M: Mode · R: Reset
      </div>

      {showTouchControls && <TouchControls />}
      <HangarDrawer open={hangarOpen} onClose={() => setHangarOpen(false)} />
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <LinkModal open={linkOpen} onClose={() => setLinkOpen(false)} />
    </div>
  );
}
