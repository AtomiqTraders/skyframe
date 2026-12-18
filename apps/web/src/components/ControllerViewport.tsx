import { Camera, Monitor, Power, RotateCcw, Wifi } from "lucide-react";
import { useFlightStore } from "../store/flightStore";
import { useSessionStore } from "../store/sessionStore";
import { relayClient } from "../network/relayClient";
import { TouchControls } from "./TouchControls";

export function ControllerViewport() {
  const telemetry = useFlightStore((s) => s.telemetry);
  const input = useFlightStore((s) => s.input);
  const toggleArmed = useFlightStore((s) => s.toggleArmed);
  const setFlightMode = useFlightStore((s) => s.setFlightMode);

  const roomCode = useSessionStore((s) => s.roomCode);
  const status = useSessionStore((s) => s.status);
  const latencyMs = useSessionStore((s) => s.latencyMs);
  const setRole = useSessionStore((s) => s.setRole);

  const handleArm = () => {
    toggleArmed();
    relayClient.sendControlNow();
  };

  const handleMode = () => {
    setFlightMode(input.flightMode === "stabilize" ? "acro" : "stabilize");
    relayClient.sendControlNow();
  };

  const exitController = () => {
    relayClient.disconnect();
    setRole("simulator");
  };

  return (
    <div className="relative flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#080B10] px-4 py-3 text-slate-100 select-none">
      {/* Top Link Header */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0F1520] px-3 py-2 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rotate-45 bg-sky-400" />
          <span className="font-semibold tracking-[0.2em]">SKYFRAME RC</span>
          <span className="rounded bg-sky-400/10 px-1.5 py-0.5 text-[10px] text-sky-300">
            {roomCode}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`flex items-center gap-1 rounded px-2 py-0.5 text-[10px] uppercase ${
              status === "linked"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500/20 text-amber-300"
            }`}
          >
            <Wifi className="h-3 w-3" />
            {status}
            {latencyMs !== null ? ` · ${latencyMs}ms` : ""}
          </span>

          <button
            onClick={exitController}
            className="flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-[10px] text-slate-300"
          >
            <Monitor className="h-3 w-3" />
            SIM
          </button>
        </div>
      </div>

      {/* Center Live Telemetry & Quick Switches */}
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
        <div className="grid grid-cols-5 gap-2 rounded-xl border border-slate-800 bg-[#0F1520]/90 p-3 text-center font-mono">
          <div>
            <p className="text-[10px] text-slate-400">ALT</p>
            <p className="text-sm font-semibold text-white">
              {telemetry.altitudeM.toFixed(1)}m
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">SPD</p>
            <p className="text-sm font-semibold text-white">
              {telemetry.speedKmh.toFixed(0)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">BAT</p>
            <p
              className={`text-sm font-semibold ${
                telemetry.batteryPct < 25 ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {telemetry.batteryPct.toFixed(0)}%
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">HDG</p>
            <p className="text-sm font-semibold text-sky-300">
              {String(Math.round(telemetry.headingDeg)).padStart(3, "0")}°
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400">WIND</p>
            <p className="text-sm font-semibold text-slate-200">
              {telemetry.windSpeedMs.toFixed(1)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 font-mono text-xs">
          <button
            onClick={handleArm}
            className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 font-semibold ${
              input.armed
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
                : "border-rose-500/50 bg-rose-500/10 text-rose-300"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {input.armed ? "ARMED" : "DISARMED"}
          </button>

          <button
            onClick={handleMode}
            className="rounded-lg border border-slate-700 bg-[#111824] py-2.5 text-sky-300 uppercase"
          >
            {input.flightMode}
          </button>

          <button
            onClick={() => relayClient.sendCommand("toggleCamera")}
            className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#111824] py-2.5 text-slate-200"
          >
            <Camera className="h-3.5 w-3.5 text-sky-400" />
            CAM
          </button>

          <button
            onClick={() => relayClient.sendCommand("reset")}
            className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#111824] py-2.5 text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            RESET
          </button>
        </div>
      </div>

      {/* Bottom spacer for fixed TouchControls */}
      <div className="h-40" />
      <TouchControls />
    </div>
  );
}
