import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Check, Link2, Smartphone, Monitor, X, Unplug } from "lucide-react";
import { useSessionStore, generateRoomCode } from "../store/sessionStore";
import { relayClient } from "../network/relayClient";

interface LinkModalProps {
  open: boolean;
  onClose: () => void;
}

export function LinkModal({ open, onClose }: LinkModalProps) {
  const role = useSessionStore((s) => s.role);
  const roomCode = useSessionStore((s) => s.roomCode);
  const status = useSessionStore((s) => s.status);
  const latencyMs = useSessionStore((s) => s.latencyMs);

  const [joinCode, setJoinCode] = useState(roomCode);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const pairLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/?room=${encodeURIComponent(roomCode)}&role=controller`
      : "";

  useEffect(() => {
    setJoinCode(roomCode);
  }, [roomCode]);

  useEffect(() => {
    if (!open || !pairLink) return;
    QRCode.toDataURL(pairLink, {
      width: 220,
      margin: 1,
      color: { dark: "#0A0D12", light: "#F8FAFC" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [open, pairLink]);

  if (!open) return null;

  const startHost = () => {
    const code = roomCode || generateRoomCode();
    relayClient.connect(code, "simulator");
  };

  const joinAsController = () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    relayClient.connect(code, "controller");
    onClose();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pairLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#0D121B] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-sky-400" />
            <span className="font-mono text-xs font-semibold tracking-widest uppercase">
              Dual-Device Link
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          {/* Status Bar */}
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#121824] px-3 py-2 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === "linked"
                    ? "bg-emerald-400"
                    : status === "waiting"
                    ? "bg-amber-400"
                    : status === "connecting"
                    ? "bg-sky-400 animate-pulse"
                    : "bg-slate-600"
                }`}
              />
              <span className="uppercase">{status}</span>
              <span className="text-slate-500">({role})</span>
            </div>
            <div className="flex items-center gap-2">
              {latencyMs !== null && (
                <span className="text-sky-300">{latencyMs} ms</span>
              )}
              {status !== "offline" && (
                <button
                  onClick={() => relayClient.disconnect()}
                  className="flex items-center gap-1 rounded border border-rose-500/40 px-2 py-0.5 text-[10px] text-rose-300"
                >
                  <Unplug className="h-3 w-3" />
                  STOP
                </button>
              )}
            </div>
          </div>

          {/* Host Simulator Section */}
          <div className="rounded-lg border border-slate-800 bg-[#11161F] p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Monitor className="h-4 w-4 text-sky-400" />
                Host on This Screen (Simulator)
              </div>
              <span className="rounded bg-sky-400/10 px-2 py-0.5 font-mono text-xs text-sky-300">
                {roomCode}
              </span>
            </div>

            <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt="Pair QR"
                  className="h-32 w-32 rounded-lg border border-slate-700 bg-white p-1"
                />
              )}
              <div className="flex-1 space-y-2 text-xs text-slate-400">
                <p>
                  Scan on your phone to open the dedicated dual-stick controller
                  and pair automatically.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={startHost}
                    className="rounded-lg bg-sky-500 px-3 py-1.5 font-mono text-[11px] font-semibold text-slate-950 hover:bg-sky-400"
                  >
                    {status === "offline" ? "OPEN ROOM" : "RE-OPEN"}
                  </button>
                  <button
                    onClick={copyLink}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 font-mono text-[11px] text-slate-200"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        COPIED
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        LINK
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Join as Controller Section */}
          <div className="rounded-lg border border-slate-800 bg-[#11161F] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Smartphone className="h-4 w-4 text-emerald-400" />
              Use This Device as Controller
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="SKY-XXXX"
                className="flex-1 rounded-lg border border-slate-700 bg-[#0A0D12] px-3 py-1.5 font-mono text-xs text-white uppercase outline-none focus:border-sky-400"
              />
              <button
                onClick={joinAsController}
                className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-300"
              >
                CONNECT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
