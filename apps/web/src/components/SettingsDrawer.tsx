import { RotateCcw, X } from "lucide-react";
import { useSettingsStore } from "../store/settingsStore";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const showHud = useSettingsStore((s) => s.showHud);
  const showHorizon = useSettingsStore((s) => s.showHorizon);
  const showTouchControls = useSettingsStore((s) => s.showTouchControls);
  const units = useSettingsStore((s) => s.units);
  const fov = useSettingsStore((s) => s.fov);
  const shadows = useSettingsStore((s) => s.shadows);
  const setSetting = useSettingsStore((s) => s.setSetting);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  if (!open) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-30 flex w-full max-w-xs flex-col border-l border-slate-800 bg-[#0A0D12]/95 text-slate-100 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-sky-400 uppercase">
            SIMULATOR CONFIG
          </p>
          <h2 className="text-sm font-semibold text-white">Display & HUD</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 font-mono text-xs">
        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#11161F] px-3 py-2.5">
          <span className="text-slate-200">AEROSPACE HUD</span>
          <input
            type="checkbox"
            checked={showHud}
            onChange={(e) => setSetting("showHud", e.target.checked)}
            className="h-4 w-4 accent-sky-400"
          />
        </label>

        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#11161F] px-3 py-2.5">
          <span className="text-slate-200">ARTIFICIAL HORIZON</span>
          <input
            type="checkbox"
            checked={showHorizon}
            onChange={(e) => setSetting("showHorizon", e.target.checked)}
            className="h-4 w-4 accent-sky-400"
          />
        </label>

        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#11161F] px-3 py-2.5">
          <span className="text-slate-200">ON-SCREEN STICKS</span>
          <input
            type="checkbox"
            checked={showTouchControls}
            onChange={(e) => setSetting("showTouchControls", e.target.checked)}
            className="h-4 w-4 accent-sky-400"
          />
        </label>

        <label className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#11161F] px-3 py-2.5">
          <span className="text-slate-200">DYNAMIC SHADOWS</span>
          <input
            type="checkbox"
            checked={shadows}
            onChange={(e) => setSetting("shadows", e.target.checked)}
            className="h-4 w-4 accent-sky-400"
          />
        </label>

        <div className="rounded-lg border border-slate-800 bg-[#11161F] p-3">
          <p className="text-[10px] tracking-widest text-slate-400 uppercase">
            TELEMETRY UNITS
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["metric", "imperial"] as const).map((u) => (
              <button
                key={u}
                onClick={() => setSetting("units", u)}
                className={`rounded-md border py-1.5 text-[11px] uppercase ${
                  units === u
                    ? "border-sky-400/70 bg-sky-400/15 text-sky-300"
                    : "border-slate-700 bg-[#0A0D12] text-slate-400"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#11161F] p-3">
          <div className="flex justify-between text-[11px]">
            <span className="text-slate-400">CAMERA FOV</span>
            <span className="text-sky-300">{fov}°</span>
          </div>
          <input
            type="range"
            min={50}
            max={105}
            step={1}
            value={fov}
            onChange={(e) => setSetting("fov", Number(e.target.value))}
            className="mt-2 w-full accent-sky-400"
          />
        </div>

        <button
          onClick={resetSettings}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#11161F] py-2 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          RESET DEFAULTS
        </button>
      </div>
    </div>
  );
}
