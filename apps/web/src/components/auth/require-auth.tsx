import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { CricketLoader } from "@/components/animations/cricket-loader";
import { useAuth } from "@/lib/auth";

function AuthLoading() {
  return (
    <div className="grid min-h-[60vh] place-items-center bg-[#f3f6fc]">
      <CricketLoader label="Checking your session…" />
    </div>
  );
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === "loading") return <AuthLoading />;
  if (!user) {
    return <Navigate to="/login" state={{ from: `${location.pathname}${location.search}` }} replace />;
  }

  return <>{children}</>;
}

export function RequireStaff({ children }: { children: ReactNode }) {
  const { status, user, isStaff } = useAuth();
  const location = useLocation();

  if (status === "loading") return <AuthLoading />;
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: `${location.pathname}${location.search}` }} replace />;
  }
  if (!isStaff) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
