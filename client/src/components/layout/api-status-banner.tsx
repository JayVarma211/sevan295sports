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
    <div className="relative z-40 border-b border-white/10 bg-ink text-white">
      <Container className="flex flex-col gap-2 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="leading-5 text-white/80">
            <span className="font-bold text-white">Live API unreachable.</span> Displaying preview tournament data
            until connection is restored.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void check()}
          disabled={checking}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/20 px-3 py-1 text-[11px] font-bold text-accent transition hover:border-accent sm:self-auto"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", checking && "animate-spin")} />
          Retry
        </button>
      </Container>
    </div>
  );
}
