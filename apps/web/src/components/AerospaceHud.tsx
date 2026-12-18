import { useFlightStore } from "../store/flightStore";
import { useSettingsStore } from "../store/settingsStore";
import { useSessionStore } from "../store/sessionStore";

const CARDINALS: Record<number, string> = {
  0: "N",
  45: "NE",
  90: "E",
  135: "SE",
  180: "S",
  225: "SW",
  270: "W",
  315: "NW",
};

const PITCH_MARKS = [-30, -20, -10, 10, 20, 30];

export function AerospaceHud() {
  const showHud = useSettingsStore((s) => s.showHud);
  const showHorizon = useSettingsStore((s) => s.showHorizon);
  const units = useSettingsStore((s) => s.units);

  const telemetry = useFlightStore((s) => s.telemetry);
  const throttle = useFlightStore((s) => s.input.throttle);
  const linkStatus = useSessionStore((s) => s.status);
  const latencyMs = useSessionStore((s) => s.latencyMs);

  if (!showHud) return null;

  const isImperial = units === "imperial";
  const speedVal = isImperial ? telemetry.speedKmh * 0.621371 : telemetry.speedKmh;
  const speedUnit = isImperial ? "MPH" : "KM/H";
  const altVal = isImperial ? telemetry.altitudeM * 3.28084 : telemetry.altitudeM;
  const altUnit = isImperial ? "FT" : "M";
  const vsVal = isImperial ? telemetry.verticalSpeedMs * 3.28084 : telemetry.verticalSpeedMs;
  const vsUnit = isImperial ? "FT/S" : "M/S";

  const heading = ((telemetry.headingDeg % 360) + 360) % 360;
  const centerTick = Math.round(heading / 15) * 15;
  const compassTicks = Array.from({ length: 11 }, (_, i) => centerTick + (i - 5) * 15);

  const pitchPx = Math.max(-90, Math.min(90, telemetry.pitchDeg * 2.6));
  const rollDeg = telemetry.rollDeg;
  const batLow = telemetry.batteryPct < 25;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden font-mono select-none">
      {/* Top-Center Compass Tape */}
      <div className="absolute top-3 left-1/2 hidden -translate-x-1/2 flex-col items-center sm:flex">
        <div className="relative h-8 w-64 overflow-hidden rounded-lg border border-slate-800/80 bg-[#0A0D12]/70 backdrop-blur-sm">
          {compassTicks.map((deg) => {
            const norm = ((deg % 360) + 360) % 360;
            const offsetPx = (deg - heading) * 2.4;
            const label = CARDINALS[norm] ?? String(norm).padStart(3, "0");
            return (
              <div
                key={deg}
                style={{ transform: `translateX(${offsetPx}px)` }}
                className="absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center"
              >
                <div className="h-2 w-px bg-sky-400/60" />
                <span
                  className={`mt-0.5 text-[10px] ${
                    CARDINALS[norm] ? "font-bold text-sky-300" : "text-slate-400"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
          <div className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-sky-400/40" />
        </div>
        <div className="-mt-1 rounded border border-sky-400/50 bg-[#0A0D12]/90 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
          {String(Math.round(heading)).padStart(3, "0")}°
        </div>
      </div>

      {/* Center Artificial Horizon & Pitch Ladder */}
      {showHorizon && (
        <div className="absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 overflow-hidden opacity-80">
          <div
            style={{
              transform: `rotate(${-rollDeg}deg) translateY(${pitchPx}px)`,
            }}
            className="relative h-full w-full"
          >
            {/* Horizon Line */}
            <div className="absolute top-1/2 left-1/2 flex w-44 -translate-x-1/2 -translate-y-1/2 items-center justify-between">
              <div className="h-px w-14 bg-sky-400/75" />
              <div className="h-px w-14 bg-sky-400/75" />
            </div>

            {/* Pitch Rungs */}
            {PITCH_MARKS.map((deg) => (
              <div
                key={deg}
                style={{ transform: `translate(-50%, ${-deg * 2.6}px)` }}
                className="absolute top-1/2 left-1/2 flex items-center gap-2 text-[9px] text-sky-300/70"
              >
                <span>{deg > 0 ? `+${deg}` : deg}</span>
                <div
                  className={`h-px w-10 ${
                    deg > 0
                      ? "bg-sky-400/55"
                      : "border-t border-dashed border-sky-400/55"
                  }`}
                />
                <span>{deg > 0 ? `+${deg}` : deg}</span>
              </div>
            ))}
          </div>

          {/* Fixed Center Boresight */}
          <svg
            viewBox="0 0 64 24"
            className="absolute top-1/2 left-1/2 h-5 w-14 -translate-x-1/2 -translate-y-1/2"
          >
            <path
              d="M4 12 H22 L27 17 L32 12 L37 17 L42 12 H60"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Left Speed & Throttle Strip */}
      <div className="absolute top-1/2 left-3 hidden -translate-y-1/2 flex-col gap-2 sm:flex">
        <div className="w-24 rounded-lg border border-slate-800/80 bg-[#0A0D12]/75 px-2.5 py-2 backdrop-blur-sm">
          <p className="text-[9px] tracking-widest text-slate-400">SPD</p>
          <p className="text-lg leading-tight font-semibold text-white">
            {speedVal.toFixed(0)}
          </p>
          <p className="text-[9px] text-sky-400">{speedUnit}</p>
        </div>

        <div className="w-24 rounded-lg border border-slate-800/80 bg-[#0A0D12]/75 px-2.5 py-2 backdrop-blur-sm">
          <div className="flex justify-between text-[9px] text-slate-400">
            <span>THR</span>
            <span className="text-sky-300">{Math.round(throttle * 100)}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              style={{ width: `${Math.round(throttle * 100)}%` }}
              className="h-full bg-sky-400 transition-all duration-75"
            />
          </div>
        </div>
      </div>

      {/* Right Altitude & Vertical Speed Strip */}
      <div className="absolute top-1/2 right-3 hidden -translate-y-1/2 flex-col gap-2 sm:flex">
        <div className="w-24 rounded-lg border border-slate-800/80 bg-[#0A0D12]/75 px-2.5 py-2 text-right backdrop-blur-sm">
          <p className="text-[9px] tracking-widest text-slate-400">ALT AGL</p>
          <p className="text-lg leading-tight font-semibold text-white">
            {altVal.toFixed(1)}
          </p>
          <p className="text-[9px] text-sky-400">{altUnit}</p>
        </div>

        <div className="w-24 rounded-lg border border-slate-800/80 bg-[#0A0D12]/75 px-2.5 py-2 text-right backdrop-blur-sm">
          <p className="text-[9px] tracking-widest text-slate-400">V/S</p>
          <p
            className={`text-xs font-semibold ${
              vsVal > 0.2
                ? "text-emerald-400"
                : vsVal < -0.2
                ? "text-amber-300"
                : "text-slate-300"
            }`}
          >
            {vsVal >= 0 ? "+" : ""}
            {vsVal.toFixed(1)} {vsUnit}
          </p>
        </div>
      </div>

      {/* Low Battery Alert Banner */}
      {batLow && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 rounded-md border border-rose-500/60 bg-rose-950/80 px-3 py-1 text-[11px] font-semibold tracking-widest text-rose-300 uppercase">
          LOW BATTERY · {telemetry.batteryPct.toFixed(0)}% ({telemetry.voltageV.toFixed(1)}V)
        </div>
      )}

      {/* Bottom Status Pill (Battery Gauge + Wind + Link) */}
      <div className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 items-center gap-3 rounded-lg border border-slate-800/80 bg-[#0A0D12]/80 px-3 py-1.5 text-[10px] backdrop-blur-sm md:flex">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">BAT</span>
          <div className="h-2 w-12 overflow-hidden rounded-sm bg-slate-800">
            <div
              style={{ width: `${Math.max(0, Math.min(100, telemetry.batteryPct))}%` }}
              className={`h-full ${batLow ? "bg-rose-500" : "bg-emerald-400"}`}
            />
          </div>
          <span className={batLow ? "text-rose-400" : "text-emerald-400"}>
            {telemetry.batteryPct.toFixed(0)}%
          </span>
        </div>

        <span className="text-slate-700">|</span>

        <span className="text-slate-300">
          WIND <span className="text-sky-300">{telemetry.windSpeedMs.toFixed(1)} m/s</span>
        </span>

        <span className="text-slate-700">|</span>

        <span className="text-slate-300">
          PITCH <span className="text-white">{telemetry.pitchDeg.toFixed(0)}°</span> · ROLL{" "}
          <span className="text-white">{telemetry.rollDeg.toFixed(0)}°</span>
        </span>

        {linkStatus === "linked" && (
          <>
            <span className="text-slate-700">|</span>
            <span className="text-emerald-400">
              RC LINKED{latencyMs !== null ? ` (${latencyMs}ms)` : ""}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
