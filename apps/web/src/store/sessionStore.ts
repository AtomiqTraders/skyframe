import { create } from "zustand";
import type { DeviceRole } from "@skyframe/shared";

export type LinkStatus = "offline" | "connecting" | "waiting" | "linked";

export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "SKY-";
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

interface SessionState {
  role: DeviceRole;
  roomCode: string;
  status: LinkStatus;
  peerConnected: boolean;
  latencyMs: number | null;

  setRole: (role: DeviceRole) => void;
  setRoomCode: (code: string) => void;
  setStatus: (status: LinkStatus) => void;
  setPeerConnected: (connected: boolean) => void;
  setLatencyMs: (ms: number | null) => void;
  resetSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  role: "simulator",
  roomCode: generateRoomCode(),
  status: "offline",
  peerConnected: false,
  latencyMs: null,

  setRole: (role) => set({ role }),
  setRoomCode: (code) => set({ roomCode: code.trim().toUpperCase() }),
  setStatus: (status) => set({ status }),
  setPeerConnected: (peerConnected) => set({ peerConnected }),
  setLatencyMs: (latencyMs) => set({ latencyMs }),
  resetSession: () =>
    set({
      status: "offline",
      peerConnected: false,
      latencyMs: null,
    }),
}));
