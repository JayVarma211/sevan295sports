import { AlertCircle, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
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
    <div className="border-b border-ink/15 bg-accent text-ink">
      <Container className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-accent">
            <AlertCircle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold">Complete your profile to stay tournament-eligible</p>
            <p className="mt-0.5 text-xs text-ink/80">
              Your player profile is incomplete. Fill out all mandatory fields to unlock squad selection and ID verification.
            </p>
          </div>
        </div>
        <Link to="/dashboard/profile" className={buttonStyles({ size: "sm", className: "shrink-0 justify-center px-4" })}>
          Complete profile
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Container>
    </div>
  );
}
