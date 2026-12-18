import type { DeviceRole } from "@skyframe/shared";

const DEFAULT_ROLE: DeviceRole = "simulator";

export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0A0D12] px-6 text-slate-100">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#11161F] p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-3 w-3 rotate-45 bg-sky-400" />
            <span className="text-sm font-semibold tracking-[0.22em] text-white">
              SKYFRAME
            </span>
          </div>
          <span className="rounded border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 font-mono text-[11px] uppercase text-sky-300">
            Phase 1 Ready
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
          Fly. Explore. <span className="text-sky-400">Simulate.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Workspace initialized. Core 3D renderer, Rapier physics, and
          dual-device relay are queued next.
        </p>

        <div className="mt-5 border-t border-slate-800 pt-4 font-mono text-xs text-slate-400">
          Default role contract: <span className="text-sky-300">{DEFAULT_ROLE}</span>
        </div>
      </div>
    </main>
  );
}
