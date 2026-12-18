import { useRef, type PointerEvent } from "react";
import { useFlightStore } from "../store/flightStore";

interface StickPadProps {
  label: string;
  xValue: number;
  yValue: number;
  stickyY?: boolean;
  onChange: (x: number, y: number) => void;
}

function StickPad({ label, xValue, yValue, stickyY, onChange }: StickPadProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const latestYRef = useRef(yValue);
  latestYRef.current = yValue;

  const updateFromEvent = (e: PointerEvent<HTMLDivElement>) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const radius = rect.width / 2 - 20;

    let nx = (e.clientX - cx) / radius;
    let ny = (cy - e.clientY) / radius;

    if (stickyY) {
      nx = Math.max(-1, Math.min(1, nx));
      ny = Math.max(-1, Math.min(1, ny));
    } else {
      const mag = Math.hypot(nx, ny);
      if (mag > 1) {
        nx /= mag;
        ny /= mag;
      }
    }

    onChange(nx, ny);
  };

  const handleDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    updateFromEvent(e);
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    updateFromEvent(e);
  };

  const handleUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    onChange(0, stickyY ? latestYRef.current : 0);
  };

  const knobX = xValue * 36;
  const knobY = -yValue * 36;

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      <div
        ref={padRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        className="relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-slate-700/80 bg-[#0A0D12]/70 backdrop-blur-sm sm:h-32 sm:w-32"
      >
        <div className="pointer-events-none h-px w-full bg-slate-800/80" />
        <div className="pointer-events-none absolute h-full w-px bg-slate-800/80" />
        <div
          style={{ transform: `translate(${knobX}px, ${knobY}px)` }}
          className="pointer-events-none absolute h-11 w-11 rounded-full border border-sky-400/70 bg-[#141B26] shadow-[0_0_16px_rgba(56,189,248,0.3)]"
        />
      </div>
      <span className="font-mono text-[10px] tracking-widest text-slate-400 uppercase">
        {label}
      </span>
    </div>
  );
}

export function TouchControls() {
  const input = useFlightStore((s) => s.input);
  const setControlAxis = useFlightStore((s) => s.setControlAxis);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex items-end justify-between px-5 sm:px-8">
      <div className="pointer-events-auto">
        <StickPad
          label={`THR ${Math.round(input.throttle * 100)}% / YAW`}
          xValue={input.yaw}
          yValue={input.throttle * 2 - 1}
          stickyY
          onChange={(x, y) => {
            setControlAxis("yaw", x);
            setControlAxis("throttle", (y + 1) / 2);
          }}
        />
      </div>

      <div className="pointer-events-auto">
        <StickPad
          label="PITCH / ROLL"
          xValue={input.roll}
          yValue={input.pitch}
          onChange={(x, y) => {
            setControlAxis("roll", x);
            setControlAxis("pitch", y);
          }}
        />
      </div>
    </div>
  );
}
