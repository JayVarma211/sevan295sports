import { useEffect, useRef } from "react";

import { API_BASE } from "@/lib/api";

type RealtimeMessage = {
  type?: string;
  matchId?: string;
};

function socketUrl(matchId: string) {
  const origin = API_BASE || (typeof window !== "undefined" ? window.location.origin : "");
  const base = origin.replace(/^http/, "ws");
  return `${base}/api/realtime/matches/${encodeURIComponent(matchId)}`;
}

export function useMatchRealtime(
  matchId: string | null | undefined,
  onUpdate: () => void,
  enabled = true,
) {
  const callback = useRef(onUpdate);

  useEffect(() => {
    callback.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!enabled || !matchId) return;

    let stopped = false;
    let socket: WebSocket | null = null;
    let retryTimer: number | undefined;
    let attempt = 0;

    const connect = () => {
      if (stopped) return;
      try {
        socket = new WebSocket(socketUrl(matchId));
      } catch {
        retryTimer = window.setTimeout(connect, 3000);
        return;
      }

      socket.onopen = () => {
        attempt = 0;
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(String(event.data)) as RealtimeMessage;
          if (message.type === "match-update") callback.current();
        } catch {
          // Ignore malformed or heartbeat messages.
        }
      };
      socket.onerror = () => socket?.close();
      socket.onclose = () => {
        if (stopped) return;
        const delay = Math.min(1000 * 2 ** attempt, 10000);
        attempt += 1;
        retryTimer = window.setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      stopped = true;
      if (retryTimer) window.clearTimeout(retryTimer);
      socket?.close();
    };
  }, [enabled, matchId]);
}

export function useMatchesRealtime(
  matchIds: string[],
  onUpdate: () => void,
  enabled = true,
) {
  const callback = useRef(onUpdate);
  const idsKey = [...new Set(matchIds)].sort().join("|");

  useEffect(() => {
    callback.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!enabled || !idsKey) return;

    let stopped = false;
    const sockets: WebSocket[] = [];
    const retryTimers = new Set<number>();
    const ids = idsKey.split("|").filter(Boolean);

    const connect = (id: string, attempt = 0) => {
      if (stopped) return;
      let socket: WebSocket;
      try {
        socket = new WebSocket(socketUrl(id));
      } catch {
        const timer = window.setTimeout(() => connect(id, attempt + 1), 3000);
        retryTimers.add(timer);
        return;
      }
      sockets.push(socket);
      let retries = attempt;

      socket.onopen = () => {
        retries = 0;
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(String(event.data)) as RealtimeMessage;
          if (message.type === "match-update") callback.current();
        } catch {
          // Ignore malformed or heartbeat messages.
        }
      };
      socket.onerror = () => socket.close();
      socket.onclose = () => {
        if (stopped) return;
        const delay = Math.min(1000 * 2 ** retries, 10000);
        retries += 1;
        const timer = window.setTimeout(() => connect(id, retries), delay);
        retryTimers.add(timer);
      };
    };

    ids.forEach((id) => connect(id));

    return () => {
      stopped = true;
      for (const timer of retryTimers) window.clearTimeout(timer);
      for (const socket of sockets) socket.close();
    };
  }, [enabled, idsKey]);
}