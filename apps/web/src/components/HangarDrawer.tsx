import { X } from "lucide-react";
import { DRONE_PRESETS } from "../simulation/dronePresets";
import { useFlightStore } from "../store/flightStore";

interface HangarDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function HangarDrawer({ open, onClose }: HangarDrawerProps) {
  const droneSpec = useFlightStore((s) => s.droneSpec);
  const selectDronePreset = useFlightStore((s) => s.selectDronePreset);
  const patchDroneSpec = useFlightStore((s) => s.patchDroneSpec);

  if (!open) return null;

  const twr = droneSpec.maxThrustN / (droneSpec.massKg * 9.81);
  const estFlightMin = Math.round((droneSpec.batteryMah / 1000) * 4.8);

  return (
    <div className="fixed inset-y-0 right-0 z-30 flex w-full max-w-sm flex-col border-l border-slate-800 bg-[#0A0D12]/95 text-slate-100 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-sky-400 uppercase">
            AIRFRAME HANGAR
          </p>
          <h2 className="text-sm font-semibold text-white">{droneSpec.name}</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* Preset Selector */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
            Airframe Presets
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DRONE_PRESETS.map((p) => {
              const active = droneSpec.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => selectDronePreset(p.id)}
                  className={`rounded-lg border p-2.5 text-left transition ${
                    active
                      ? "border-sky-400/70 bg-sky-400/10"
                      : "border-slate-800 bg-[#11161F] hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      {p.name}
                    </span>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.accentColor }}
                    />
                  </div>
                  <p className="mt-1 text-[10px] leading-snug text-slate-400">
                    {p.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Computed Flight Metrics */}
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#11161F] p-3 font-mono text-xs">
          <div>
            <span className="text-[10px] text-slate-400">THRUST / WEIGHT</span>
            <p className="text-sm font-semibold text-sky-300">
              {twr.toFixed(2)} : 1
            </p>
          </div>
          <div>
            <span className="text-[10px] text-slate-400">EST. ENDURANCE</span>
            <p className="text-sm font-semibold text-emerald-400">
              ~{estFlightMin} min
            </p>
          </div>
        </div>

        {/* Live Physics Tuning Sliders */}
        <div className="space-y-3 font-mono text-xs">
          <p className="text-[10px] tracking-widest text-slate-400 uppercase">
            Live Flight Tuning
          </p>

          <label className="block">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">MASS</span>
              <span>{droneSpec.massKg.toFixed(2)} kg</span>
            </div>
            <input
              type="range"
              min={0.35}
              max={2.2}
              step={0.05}
              value={droneSpec.massKg}
              onChange={(e) => patchDroneSpec({ massKg: Number(e.target.value) })}
              className="mt-1 w-full accent-sky-400"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">MAX THRUST</span>
              <span>{droneSpec.maxThrustN.toFixed(0)} N</span>
            </div>
            <input
              type="range"
              min={12}
              max={48}
              step={1}
              value={droneSpec.maxThrustN}
              onChange={(e) =>
                patchDroneSpec({ maxThrustN: Number(e.target.value) })
              }
              className="mt-1 w-full accent-sky-400"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">MAX TILT (STAB)</span>
              <span>{droneSpec.maxTiltDeg}°</span>
            </div>
            <input
              type="range"
              min={20}
              max={75}
              step={5}
              value={droneSpec.maxTiltDeg}
              onChange={(e) =>
                patchDroneSpec({ maxTiltDeg: Number(e.target.value) })
              }
              className="mt-1 w-full accent-sky-400"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">RESPONSIVENESS</span>
              <span>{Math.round(droneSpec.responsiveness * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.0}
              step={0.05}
              value={droneSpec.responsiveness}
              onChange={(e) =>
                patchDroneSpec({ responsiveness: Number(e.target.value) })
              }
              className="mt-1 w-full accent-sky-400"
            />
          </label>

          <label className="block">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-400">BATTERY PACK</span>
              <span>{droneSpec.batteryMah} mAh</span>
            </div>
            <input
              type="range"
              min={850}
              max={5000}
              step={150}
              value={droneSpec.batteryMah}
              onChange={(e) =>
                patchDroneSpec({ batteryMah: Number(e.target.value) })
              }
              className="mt-1 w-full accent-sky-400"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
