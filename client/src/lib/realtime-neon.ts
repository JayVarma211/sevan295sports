import { useCallback, useEffect, useRef } from "react";
import {
  createRealtimeClient,
  type MaterializedLiveQuerySubscription,
  type SealedLiveQuery,
} from "@neon/realtime/client";

import { api } from "@/lib/api";

const realtimeUrl = import.meta.env.VITE_NEON_REALTIME_URL;

export const neonRealtimeClient = realtimeUrl
  ? createRealtimeClient({
      url: realtimeUrl,
      logLevel: import.meta.env.DEV ? "warn" : "error",
    })
  : null;

const RENEW_EARLY_MS = 10_000;
const RETRY_MS = 3_000;

function useNeonSubscription<Row>(
  enabled: boolean,
  fetchSealed: () => Promise<SealedLiveQuery<Row>>,
  onUpdate: () => void,
) {
  const callback = useRef(onUpdate);

  useEffect(() => {
    callback.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!enabled || !neonRealtimeClient) return;

    let stopped = false;
    let subscription: MaterializedLiveQuerySubscription<Row> | null = null;
    let timer: number | undefined;

    const scheduleRenew = (sealed: SealedLiveQuery<Row>) => {
      if (timer) window.clearTimeout(timer);
      const delay = Math.max(0, sealed.expiresAt - Date.now() - RENEW_EARLY_MS);
      timer = window.setTimeout(renew, delay);
    };

    const renew = async () => {
      if (stopped || !subscription) return;
      try {
        const next = await fetchSealed();
        if (stopped || !subscription) return;
        await subscription.renew(next);
        scheduleRenew(next);
      } catch {
        if (!stopped) timer = window.setTimeout(renew, RETRY_MS);
      }
    };

    const connect = async () => {
      try {
        const sealed = await fetchSealed();
        if (stopped) return;

        subscription = neonRealtimeClient.subscribe(sealed);
        subscription.onUpdate(() => {
          if (!stopped) callback.current();
        });
        scheduleRenew(sealed);
      } catch {
        if (!stopped) timer = window.setTimeout(connect, RETRY_MS);
      }
    };

    void connect();

    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
      subscription?.unsubscribe();
    };
  }, [enabled, fetchSealed]);
}

export function useNeonMatchRealtime(matchId: string | null | undefined, onUpdate: () => void, enabled = true) {
  const fetchSealed = useCallback(() => api.sealMatchRealtime(matchId ?? ""), [matchId]);
  useNeonSubscription(Boolean(matchId) && enabled, fetchSealed, onUpdate);
}

export function useNeonLiveMatchesRealtime(onUpdate: () => void, enabled = true) {
  const fetchSealed = useCallback(() => api.sealLiveMatchesRealtime(), []);
  useNeonSubscription(enabled, fetchSealed, onUpdate);
}

export function useNeonStandingsRealtime(
  tournamentId: string | null | undefined,
  onUpdate: () => void,
  enabled = true,
) {
  const fetchSealed = useCallback(() => api.sealStandingsRealtime(tournamentId ?? ""), [tournamentId]);
  useNeonSubscription(Boolean(tournamentId) && enabled, fetchSealed, onUpdate);
}

export function useNeonSmokeRealtime(onUpdate: () => void, enabled = true) {
  const fetchSealed = useCallback(() => api.sealSmokeRealtime(), []);
  useNeonSubscription(enabled, fetchSealed, onUpdate);
}
