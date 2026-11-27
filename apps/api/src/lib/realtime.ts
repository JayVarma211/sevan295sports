import type { Bindings } from "../types";

export async function broadcastMatchUpdate(env: Bindings, matchId: string): Promise<void> {
  try {
    const id = env.MATCH_ROOM.idFromName(matchId);
    const room = env.MATCH_ROOM.get(id);
    await room.fetch("https://match-room/broadcast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "match-update", matchId }),
    });
  } catch {
    // Scoring must not fail if the realtime room is temporarily unavailable.
  }
}
