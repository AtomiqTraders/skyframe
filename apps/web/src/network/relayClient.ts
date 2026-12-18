import type { ControlInput, DeviceRole, TelemetryFrame } from "@skyframe/shared";
import { useFlightStore } from "../store/flightStore";
import { useSessionStore } from "../store/sessionStore";

type RelayPacket =
  | { type: "presence"; simulator: boolean; controller: boolean }
  | { type: "pong"; t: number }
  | { type: "control"; payload: ControlInput }
  | { type: "telemetry"; payload: TelemetryFrame }
  | { type: "command"; action: "toggleCamera" | "reset" };

class RelayClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private streamTimer: number | null = null;
  private backoffMs = 1000;
  private manualClose = false;
  private activeRoom = "";
  private activeRole: DeviceRole = "simulator";

  connect(roomCode: string, role: DeviceRole): void {
    this.disconnect();
    const cleanRoom = roomCode.trim().toUpperCase();
    if (!cleanRoom) return;

    this.manualClose = false;
    this.activeRoom = cleanRoom;
    this.activeRole = role;
    this.backoffMs = 1000;

    const session = useSessionStore.getState();
    session.setRoomCode(cleanRoom);
    session.setRole(role);
    session.setStatus("connecting");

    this.openSocket();
  }

  disconnect(): void {
    this.manualClose = true;
    this.clearTimers();
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.close();
      this.ws = null;
    }
    useSessionStore.getState().resetSession();
  }

  sendCommand(action: "toggleCamera" | "reset"): void {
    this.sendRaw({ type: "command", action });
  }

  sendControlNow(): void {
    if (this.activeRole !== "controller") return;
    this.sendRaw({
      type: "control",
      payload: useFlightStore.getState().input,
    });
  }

  private openSocket(): void {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${window.location.host}/ws/${encodeURIComponent(
      this.activeRoom
    )}?role=${this.activeRole}`;

    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      this.backoffMs = 1000;
      useSessionStore.getState().setStatus("waiting");
      this.startLoops();
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(String(evt.data)) as RelayPacket;
        this.handleMessage(msg);
      } catch {
        // ignore malformed packet
      }
    };

    ws.onerror = () => {
      ws.close();
    };

    ws.onclose = () => {
      this.clearTimers();
      this.ws = null;
      if (this.manualClose) return;

      const session = useSessionStore.getState();
      session.setPeerConnected(false);
      session.setLatencyMs(null);
      session.setStatus("connecting");

      this.reconnectTimer = window.setTimeout(() => {
        this.openSocket();
      }, this.backoffMs);
      this.backoffMs = Math.min(this.backoffMs * 2, 6000);
    };
  }

  private handleMessage(msg: RelayPacket): void {
    const session = useSessionStore.getState();

    if (msg.type === "pong") {
      session.setLatencyMs(Math.max(1, Math.round(Date.now() - msg.t)));
      return;
    }

    if (msg.type === "presence") {
      const peerOnline =
        this.activeRole === "simulator" ? msg.controller : msg.simulator;
      session.setPeerConnected(peerOnline);
      session.setStatus(peerOnline ? "linked" : "waiting");
      return;
    }

    if (msg.type === "control" && this.activeRole === "simulator") {
      useFlightStore.getState().setInputPatch(msg.payload);
      return;
    }

    if (msg.type === "telemetry" && this.activeRole === "controller") {
      useFlightStore.getState().setTelemetry(msg.payload);
      return;
    }

    if (msg.type === "command" && this.activeRole === "simulator") {
      const flight = useFlightStore.getState();
      if (msg.action === "toggleCamera") flight.toggleCameraMode();
      if (msg.action === "reset") flight.requestReset();
    }
  }

  private startLoops(): void {
    this.clearTimers();

    this.pingTimer = window.setInterval(() => {
      this.sendRaw({ type: "ping", t: Date.now() });
    }, 2000);

    if (this.activeRole === "controller") {
      this.streamTimer = window.setInterval(() => {
        if (!useSessionStore.getState().peerConnected) return;
        this.sendRaw({
          type: "control",
          payload: useFlightStore.getState().input,
        });
      }, 33);
    } else {
      this.streamTimer = window.setInterval(() => {
        if (!useSessionStore.getState().peerConnected) return;
        this.sendRaw({
          type: "telemetry",
          payload: useFlightStore.getState().telemetry,
        });
      }, 80);
    }
  }

  private sendRaw(data: unknown): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  private clearTimers(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer !== null) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.streamTimer !== null) {
      clearInterval(this.streamTimer);
      this.streamTimer = null;
    }
  }
}

export const relayClient = new RelayClient();
