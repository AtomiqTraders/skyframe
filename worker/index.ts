import { DurableObject } from "cloudflare:workers";

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  RELAY_ROOM: DurableObjectNamespace;
}

export class RelayRoom extends DurableObject {
  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const url = new URL(request.url);
    const role = url.searchParams.get("role") === "controller" ? "controller" : "simulator";

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server, [role]);
    this.broadcastPresence();

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): void {
    const raw = typeof message === "string" ? message : new TextDecoder().decode(message);

    try {
      const parsed = JSON.parse(raw) as { type?: string; t?: number };
      if (parsed.type === "ping") {
        ws.send(JSON.stringify({ type: "pong", t: parsed.t ?? Date.now() }));
        return;
      }
    } catch {
      return;
    }

    for (const peer of this.ctx.getWebSockets()) {
      if (peer !== ws) {
        try {
          peer.send(raw);
        } catch {
          // ignore closed socket
        }
      }
    }
  }

  webSocketClose(ws: WebSocket): void {
    try {
      ws.close();
    } catch {
      // ignore
    }
    this.broadcastPresence();
  }

  webSocketError(ws: WebSocket): void {
    try {
      ws.close();
    } catch {
      // ignore
    }
    this.broadcastPresence();
  }

  private broadcastPresence(): void {
    const sockets = this.ctx.getWebSockets();
    let simulator = false;
    let controller = false;

    for (const s of sockets) {
      const tags = this.ctx.getTags(s);
      if (tags.includes("simulator")) simulator = true;
      if (tags.includes("controller")) controller = true;
    }

    const payload = JSON.stringify({ type: "presence", simulator, controller });
    for (const s of sockets) {
      try {
        s.send(payload);
      } catch {
        // ignore
      }
    }
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({ status: "ok", service: "skyframe-edge-relay" });
    }

    if (url.pathname.startsWith("/ws/")) {
      const roomCode = url.pathname.slice(4).trim().toUpperCase();
      if (!roomCode || roomCode.length > 24) {
        return new Response("Invalid room code", { status: 400 });
      }
      const id = env.RELAY_ROOM.idFromName(roomCode);
      const stub = env.RELAY_ROOM.get(id);
      return stub.fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
};
