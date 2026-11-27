import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type ProfileResponse } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const PROFILE_UPDATED_EVENT = "seven295:profile-updated";

export function ProfileCompletionBanner() {
  const { user, token } = useAuth();
  const location = useLocation();
  const [data, setData] = useState<ProfileResponse | null>(null);

  useEffect(() => {
    let active = true;
    if (!token || !user?.roles.includes("player") || location.pathname.startsWith("/admin")) {
      setData(null);
      return;
    }
    const load = () => {
      api
        .profile(token)
        .then((next) => {
          if (active) setData(next);
        })
        .catch(() => {
          if (active) setData(null);
        });
    };
    load();
    window.addEventListener(PROFILE_UPDATED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(PROFILE_UPDATED_EVENT, load);
    };
  }, [location.pathname, token, user?.roles]);

  if (!data?.status.isPlayer || data.status.completed) return null;

  return (
    <div className="border-b border-flame-300/30 bg-gradient-to-r from-flame-600 via-flame-500 to-amber-500 text-white">
      <Container className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15">
            <AlertCircle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold">Complete your profile to stay tournament-eligible</p>
            <p className="mt-0.5 text-xs text-white/80">
              Your player profile is incomplete. Complete all mandatory fields to be considered for team and tournament participation.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/profile"
          className={buttonStyles({ variant: "white", size: "sm", className: "shrink-0 justify-center px-4 text-flame-700" })}
        >
          Complete profile
        </Link>
      </Container>
    </div>
  );
}
