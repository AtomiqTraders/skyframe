import { lazy, Suspense, useEffect } from "react";
import { useSessionStore } from "./store/sessionStore";
import { relayClient } from "./network/relayClient";

const SimViewport = lazy(() =>
  import("./components/SimViewport").then((m) => ({ default: m.SimViewport }))
);
const ControllerViewport = lazy(() =>
  import("./components/ControllerViewport").then((m) => ({
    default: m.ControllerViewport,
  }))
);

function BootScreen({ label }: { label: string }) {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0A0D12] font-mono text-slate-300">
      <div className="flex items-center gap-2.5">
        <span className="inline-block h-3 w-3 rotate-45 animate-pulse bg-sky-400" />
        <span className="text-sm font-semibold tracking-[0.25em] text-white">
          SKYFRAME
        </span>
      </div>
      <p className="mt-3 text-[11px] tracking-widest text-slate-500 uppercase">
        {label}
      </p>
    </div>
  );
}

export default function App() {
  const role = useSessionStore((s) => s.role);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room");
    const urlRole = params.get("role");
    if (room) {
      const targetRole = urlRole === "controller" ? "controller" : "simulator";
      relayClient.connect(room, targetRole);
    }
    return () => {
      relayClient.disconnect();
    };
  }, []);

  return (
    <Suspense
      fallback={
        <BootScreen
          label={
            role === "controller"
              ? "INITIALIZING RC LINK..."
              : "LOADING 3D PHYSICS ENGINE..."
          }
        />
      }
    >
      {role === "controller" ? <ControllerViewport /> : <SimViewport />}
    </Suspense>
  );
}
