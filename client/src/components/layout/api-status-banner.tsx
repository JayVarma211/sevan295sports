import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { Container } from "@/components/ui/container";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type ApiState = "checking" | "online" | "offline";

export function ApiStatusBanner() {
  const [state, setState] = useState<ApiState>("checking");
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      await api.health();
      const wasOffline = state === "offline";
      setState("online");
      if (wasOffline) window.location.reload();
    } catch {
      setState("offline");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    let active = true;
    api
      .health()
      .then(() => {
        if (active) setState("online");
      })
      .catch(() => {
        if (active) setState("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  if (state !== "offline") return null;

  return (
    <div className="relative z-40 border-b border-amber-300/25 bg-[linear-gradient(90deg,#2a1c05,#1d1608)] text-amber-100">
      <Container className="flex flex-col gap-2 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="break-words leading-5">
            <span className="font-bold">API server is offline.</span> Start it with{" "}
            <code className="whitespace-nowrap rounded bg-black/30 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">
              cd server &amp;&amp; npm run dev
            </code>
            , then retry.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void check()}
          disabled={checking}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-amber-300/30 px-3 py-1.5 text-[11px] font-bold text-amber-200 transition hover:bg-amber-300/10 disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", checking && "animate-spin")} />
          Retry connection
        </button>
      </Container>
    </div>
  );
}
