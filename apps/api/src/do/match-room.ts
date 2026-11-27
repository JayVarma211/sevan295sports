import type { Bindings } from "../types";

type MatchMessage = {
  type: "match-update" | "connected" | "ping";
  matchId?: string;
};

export class MatchRoom implements DurableObject {
  private sessions = new Set<WebSocket>();

  constructor(
    private readonly state: DurableObjectState,
    private readonly env: Bindings,
  ) {
    void this.state;
    void this.env;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith("/broadcast")) {
      const payload = (await request.json()) as MatchMessage;
      this.broadcast({ ...payload, type: "match-update" });
      return new Response(null, { status: 204 });
    }

    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket upgrade", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair) as WebSocket[];
    server.accept();
    this.sessions.add(server);

    server.addEventListener("close", () => this.sessions.delete(server));
    server.addEventListener("error", () => this.sessions.delete(server));
    server.addEventListener("message", (event) => {
      if (typeof event.data === "string" && event.data === "ping") {
        server.send(JSON.stringify({ type: "pong" }));
      }
    });

    server.send(JSON.stringify({ type: "connected" } satisfies MatchMessage));
    return new Response(null, { status: 101, webSocket: client });
  }

  private broadcast(message: MatchMessage) {
    const payload = JSON.stringify(message);
    for (const session of [...this.sessions]) {
      if (session.readyState !== 1) {
        this.sessions.delete(session);
        continue;
      }
      try {
        session.send(payload);
      } catch {
        this.sessions.delete(session);
      }
    }
  }
}
