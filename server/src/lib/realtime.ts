import type { WebSocket } from "ws";

import type { Bindings } from "../types.js";

const rooms = new Map<string, Set<WebSocket>>();

export function registerMatchSocket(matchId: string, socket: WebSocket) {
  let room = rooms.get(matchId);
  if (!room) {
    room = new Set();
    rooms.set(matchId, room);
  }
  room.add(socket);

  const cleanup = () => {
    const current = rooms.get(matchId);
    current?.delete(socket);
    if (current && current.size === 0) rooms.delete(matchId);
  };

  socket.on("close", cleanup);
  socket.on("error", cleanup);
  socket.on("message", (data) => {
    if (String(data) === "ping") socket.send(JSON.stringify({ type: "pong" }));
  });
}

export async function broadcastMatchUpdate(_env: Bindings | undefined, matchId: string): Promise<void> {
  const room = rooms.get(matchId);
  if (!room) return;

  const payload = JSON.stringify({ type: "match-update", matchId });
  for (const socket of [...room]) {
    if (socket.readyState !== 1) {
      room.delete(socket);
      continue;
    }
    try {
      socket.send(payload);
    } catch {
      room.delete(socket);
    }
  }
}
